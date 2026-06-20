// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title RentalAgreement
/// @notice Enforces a fixed-term rental lease with USDT deposit escrow and monthly rent payments.
/// @dev One instance per lease. Deploy via scripts/deploy.js. Tenant must approve USDT
///      allowance >= depositAmount before calling sign(), and >= rentAmount before each payRent().
///      No ETH accepted — USDT only. Do not deploy on mainnet without audit.
contract RentalAgreement is ReentrancyGuard {
    using SafeERC20 for IERC20;

    /// @notice Lease lifecycle states.
    enum State { CREATED, ACTIVE, TERMINATED }

    // ── Immutable lease parameters (constructor-set, gas-efficient) ──────────
    IERC20 private immutable _usdtToken;
    address private immutable _landlord;
    address private immutable _tenant;
    bytes32 private immutable _propertyId;
    uint256 private immutable _rentAmount;
    uint256 private immutable _depositAmount;
    uint256 private immutable _leaseDurationMonths;

    // ── Mutable state ─────────────────────────────────────────────────────────
    State private _state;
    uint256 private _startTime;
    uint256 private _endTime;
    uint256 private _lastPaymentTime;
    uint256 private _paymentCount;

    // ── Custom errors (gas-efficient vs require strings) ──────────────────────
    /// @dev Reverts when caller is not the tenant address stored in this contract.
    error NotTenant(address caller);
    /// @dev Reverts when caller is neither the landlord nor is the lease expired.
    error NotAuthorized(address caller);
    /// @dev Reverts when the current contract state does not match what the function requires.
    error InvalidState(State current, State required);
    /// @dev Reverts when terminate() is called by a non-landlord before the lease end time.
    error LeaseNotExpired(uint256 endTime, uint256 currentTime);

    // ── Events ────────────────────────────────────────────────────────────────
    /// @notice Emitted when the tenant signs the agreement and the deposit is locked.
    event LeaseActivated(address indexed tenant, uint256 depositAmount, uint256 startTime);
    /// @notice Emitted on each successful monthly rent payment.
    event RentPaid(address indexed tenant, uint256 amount, uint256 timestamp, uint256 paymentNumber);
    /// @notice Emitted when the lease is terminated and the deposit is released.
    event LeaseTerminated(address indexed initiator, uint256 depositReturned, uint256 endTime);
    /// @notice Emitted alongside LeaseTerminated when deposit funds are returned to tenant.
    event DepositReleased(address indexed recipient, uint256 amount);

    // ── Constructor ───────────────────────────────────────────────────────────

    /// @notice Creates a new rental agreement in CREATED state.
    /// @dev Deposit is set to 2x rentAmountWei and stored immutably.
    /// @param usdtToken Address of the ERC-20 USDT token contract.
    /// @param landlordAddr The landlord's wallet address.
    /// @param tenantAddr The tenant's wallet address.
    /// @param propertyId MongoDB property ObjectId encoded as bytes32.
    /// @param rentAmountWei Monthly rent in USDT (18 decimals).
    /// @param leaseDurationMonths Duration of the lease in calendar months.
    constructor(
        address usdtToken,
        address landlordAddr,
        address tenantAddr,
        bytes32 propertyId,
        uint256 rentAmountWei,
        uint256 leaseDurationMonths
    ) {
        _usdtToken = IERC20(usdtToken);
        _landlord = landlordAddr;
        _tenant = tenantAddr;
        _propertyId = propertyId;
        _rentAmount = rentAmountWei;
        _depositAmount = rentAmountWei * 2;
        _leaseDurationMonths = leaseDurationMonths;
        _state = State.CREATED;
    }

    // ── State-transition functions ─────────────────────────────────────────────

    /// @notice Tenant signs the lease and locks the security deposit (2x monthly rent).
    /// @dev Caller must be _tenant. State must be CREATED. Requires prior USDT approval
    ///      of at least depositAmount. Transfers deposit from tenant to this contract.
    ///      Sets startTime and endTime. Transitions state to ACTIVE.
    function sign() external nonReentrant {
        if (msg.sender != _tenant) revert NotTenant(msg.sender);
        if (_state != State.CREATED) revert InvalidState(_state, State.CREATED);

        _state = State.ACTIVE;
        _startTime = block.timestamp;
        _endTime = block.timestamp + (_leaseDurationMonths * 30 days);
        _lastPaymentTime = block.timestamp;

        _usdtToken.safeTransferFrom(msg.sender, address(this), _depositAmount);

        emit LeaseActivated(msg.sender, _depositAmount, block.timestamp);
    }

    /// @notice Pays one month of rent. Transfers directly from tenant to landlord.
    /// @dev Caller must be _tenant. State must be ACTIVE. Requires prior USDT approval
    ///      of at least rentAmount. Rent is NOT escrowed — sent directly to landlord.
    ///      Resets the overdue timer and increments paymentCount.
    function payRent() external nonReentrant {
        if (msg.sender != _tenant) revert NotTenant(msg.sender);
        if (_state != State.ACTIVE) revert InvalidState(_state, State.ACTIVE);

        _lastPaymentTime = block.timestamp;
        _paymentCount++;

        _usdtToken.safeTransferFrom(msg.sender, _landlord, _rentAmount);

        emit RentPaid(msg.sender, _rentAmount, block.timestamp, _paymentCount);
    }

    /// @notice Terminates the lease and releases the full deposit back to the tenant.
    /// @dev Callable by landlord at any time while ACTIVE, or by anyone once the lease
    ///      end time has passed. Sets state to TERMINATED. Emits DepositReleased then
    ///      LeaseTerminated. Deposit is transferred to _tenant (not msg.sender).
    function terminate() external nonReentrant {
        if (_state != State.ACTIVE) revert InvalidState(_state, State.ACTIVE);

        bool isLandlord = msg.sender == _landlord;
        bool isExpired = block.timestamp >= _endTime;
        if (!isLandlord && !isExpired) revert NotAuthorized(msg.sender);

        _state = State.TERMINATED;

        _usdtToken.safeTransfer(_tenant, _depositAmount);

        emit DepositReleased(_tenant, _depositAmount);
        emit LeaseTerminated(msg.sender, _depositAmount, block.timestamp);
    }

    // ── View functions ─────────────────────────────────────────────────────────

    /// @notice Returns true if rent is overdue (more than 30 days since last payment or sign).
    /// @dev Returns false when state is not ACTIVE. block.timestamp use is acceptable here
    ///      because overdue detection is informational — no funds are locked on this value.
    /// @return overdue True if more than 30 days have elapsed since the last payment.
    function isRentOverdue() external view returns (bool overdue) {
        if (_state != State.ACTIVE) return false;
        return block.timestamp > _lastPaymentTime + 30 days;
    }

    /// @notice Returns all key lease fields as a tuple.
    /// @return landlord The landlord address.
    /// @return tenant The tenant address.
    /// @return propertyId The MongoDB property ID as bytes32.
    /// @return rentAmount Monthly rent in USDT wei.
    /// @return depositAmount Security deposit locked in this contract (2x rentAmount).
    /// @return leaseDurationMonths Number of months in the lease term.
    /// @return startTime Unix timestamp when sign() was called.
    /// @return endTime Unix timestamp when lease expires.
    /// @return lastPaymentTime Unix timestamp of last payRent() call or sign() call.
    /// @return paymentCount Number of rent payments made.
    /// @return state Current lease state (0=CREATED, 1=ACTIVE, 2=TERMINATED).
    function getLeaseInfo() external view returns (
        address landlord,
        address tenant,
        bytes32 propertyId,
        uint256 rentAmount,
        uint256 depositAmount,
        uint256 leaseDurationMonths,
        uint256 startTime,
        uint256 endTime,
        uint256 lastPaymentTime,
        uint256 paymentCount,
        State state
    ) {
        return (
            _landlord,
            _tenant,
            _propertyId,
            _rentAmount,
            _depositAmount,
            _leaseDurationMonths,
            _startTime,
            _endTime,
            _lastPaymentTime,
            _paymentCount,
            _state
        );
    }

    // ── ETH rejection ─────────────────────────────────────────────────────────

    /// @dev Rejects accidental ETH sends. This contract is USDT-only.
    receive() external payable { revert(); }

    /// @dev Rejects all unknown function calls with ETH.
    fallback() external payable { revert(); }
}
