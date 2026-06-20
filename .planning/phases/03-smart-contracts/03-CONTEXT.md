# Phase 3: Smart Contracts - Context

**Gathered:** 2026-06-20
**Status:** Ready for planning
**Mode:** --auto (all decisions auto-selected)

<domain>
## Phase Boundary

Write `RentalAgreement.sol` — a Solidity 0.8.x contract enforcing lease terms, USDT deposit escrow, monthly rent payment schedule, and events for every state change. Set up Hardhat from scratch at the repo root. Write a Chai test suite covering all public functions, state transitions, events, and access control. No frontend changes in this phase.

</domain>

<decisions>
## Implementation Decisions

### Payment Currency
- **D-01:** Contract accepts **ERC-20 USDT** (not ETH) for both deposit and rent payments. Consistent with the PKR→USDT calculator already in PropertyDetail and all mockdata showing USDT amounts. Uses `SafeERC20` from OpenZeppelin for all token transfers.
- **D-02:** For local Hardhat testing, deploy a **MockERC20** token (`MockUSDT.sol`) alongside the main contract — no external dependency on Sepolia USDT until Phase 7.

### Hardhat Setup
- **D-03:** Initialize Hardhat **at the repo root** — `contracts/`, `test/`, `scripts/`, `hardhat.config.js` all at root level. This matches the structure already documented in CLAUDE.md.
- **D-04:** Install `@nomicfoundation/hardhat-toolbox` (includes ethers v6, Chai, coverage, gas reporter). Pin Solidity to `0.8.24` in `hardhat.config.js`.
- **D-05:** Use **OpenZeppelin v5** (`@openzeppelin/contracts`) — provides `ReentrancyGuard`, `Ownable`, `SafeERC20`.

### Contract Architecture
- **D-06:** **One `RentalAgreement.sol` instance per lease** — each rental agreement is a freshly deployed contract with its own state, not a mapping inside a shared registry. Cleaner event isolation. The deployment script creates a new instance per lease.
- **D-07:** Contract stores the MongoDB **propertyId as `bytes32`** (off-chain reference) — links on-chain contract to the off-chain property record without storing all property data on-chain.

### Contract State Machine
- **D-08:** Three states: `CREATED → ACTIVE → TERMINATED`. CREATED = deployed but not yet signed. ACTIVE = tenant has signed and deposit is locked. TERMINATED = lease ended, deposit released.
- **D-09:** Deposit amount = **2× monthly rent** — hardcoded in constructor, matches existing mockdata (rent: 4500 PKR → deposit: 9000 PKR).

### RentalAgreement.sol Interface
- **D-10:** Constructor params: `address _usdtToken`, `address _landlord`, `address _tenant`, `bytes32 _propertyId`, `uint256 _rentAmount`, `uint256 _leaseDurationMonths`.
- **D-11:** Public functions:
  - `sign()` — tenant calls; transfers deposit (2×rent) to contract; sets state to ACTIVE; emits `LeaseActivated`
  - `payRent()` — tenant calls monthly; transfers `rentAmount` from tenant to landlord directly; records payment timestamp; emits `RentPaid`
  - `terminate()` — either party can call after lease end, or landlord can terminate early; releases deposit to tenant; sets state TERMINATED; emits `LeaseTerminated`
  - `isRentOverdue()` — view function; returns true if >30 days since last payment and lease is ACTIVE
  - `getLeaseInfo()` — view function; returns all key lease fields
- **D-12:** Events: `LeaseActivated(address tenant, uint256 depositAmount, uint256 startTime)`, `RentPaid(address tenant, uint256 amount, uint256 timestamp, uint256 paymentNumber)`, `LeaseTerminated(address initiator, uint256 depositReturned, uint256 endTime)`, `DepositReleased(address recipient, uint256 amount)`.

### Security
- **D-13:** Extend `ReentrancyGuard` — all token-transfer functions use `nonReentrant`.
- **D-14:** Never use `tx.origin` for auth. Use `msg.sender` checks against stored landlord/tenant addresses.
- **D-15:** Whitelist: only tenant can call `sign()` and `payRent()`. Only landlord OR lease-end condition allows `terminate()`.
- **D-16:** Use `SafeERC20.safeTransfer` / `safeTransferFrom` — never raw `.transfer()`.

### Test Suite
- **D-17:** Use Hardhat's **`loadFixture`** pattern for test setup — deploy MockUSDT + RentalAgreement in a fixture, reuse across tests.
- **D-18:** Use `@nomicfoundation/hardhat-network-helpers` `time.increase(days(30))` to simulate monthly payment intervals.
- **D-19:** Test file: `test/RentalAgreement.test.js`. Cover: happy path (sign → payRent × N → terminate), access control (wrong caller reverts), state guards (can't payRent before sign), event emission (all 4 events), overdue detection, deposit math.
- **D-20:** Target **>90% coverage** (`npx hardhat coverage`).

### Deployment Scripts
- **D-21:** `scripts/deploy.js` — deploys MockUSDT + RentalAgreement to local Hardhat node, logs addresses.
- **D-22:** After deploy, copy ABI to `src/abi/RentalAgreement.json` for Phase 4 frontend integration.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Context
- `.planning/PROJECT.md` — roles, core value, key decisions
- `.planning/REQUIREMENTS.md` — CONTRACT-01 through CONTRACT-05 acceptance criteria
- `.planning/ROADMAP.md` — Phase 3 success criteria (5 items)
- `.planning/STATE.md` — prior phase decisions
- `CLAUDE.md` — smart contract coding standards (MANDATORY — natspec, access control, error patterns)

### Phase 2 Patterns (for continuity)
- `.planning/phases/02-property-api/02-CONTEXT.md` — currency decisions (USDT), property data shape

### Codebase
- `src/context/WalletContext.jsx` — how JWT auth + wallet address are stored (Phase 4 will need to know)
- `server/models/Property.js` — property schema (propertyId linkage reference)

### External
- No external specs — all contract decisions captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/utils/api.js` — NOT used in Phase 3 (no frontend work). Referenced for Phase 4 context only.
- `src/context/WalletContext.jsx` — exposes `account` (wallet address) and `token` (JWT). Phase 4 will use `account` as the `_tenant` address when deploying a RentalAgreement.

### Established Patterns
- CLAUDE.md smart contract standards are mandatory: `_underscored` private vars, `immutable` for constructor-set addresses, natspec on all public functions, `custom errors` for gas efficiency, ReentrancyGuard, no `tx.origin`.
- Test pattern: Hardhat + Chai + ethers.js v6 (already installed as frontend dep — but Hardhat has its own ethers wrapper via toolbox).

### Integration Points
- Phase 4 will read `src/abi/RentalAgreement.json` (produced by this phase's compilation) and create a contract utility at `src/utils/RentalAgreementContract.js`.
- Contract addresses will be stored in `deployments/` folder and sourced as env vars (`VITE_CONTRACT_ADDRESS`) in Phase 4.

</code_context>

<specifics>
## Specific Ideas

- The contract handles **USDT only** — no ETH fallback. `receive()` and `fallback()` should revert to prevent accidental ETH sends.
- `payRent()` transfers rent **directly from tenant to landlord** (not via escrow) — only the deposit stays escrowed in the contract.
- `isRentOverdue()` checks `block.timestamp > lastPaymentTime + 30 days` — acceptable use of `block.timestamp` here since this is informational (not security-critical).
- MockUSDT should mint 1,000,000 tokens to the deployer in the constructor for easy test setup.

</specifics>

<deferred>
## Deferred Ideas

- Automatic rent payment via Chainlink Automation — Phase 7+ (too complex, out of scope)
- NFT lease certificate (ERC-721) — Phase 7+ 
- Multi-token support (ETH + USDT) — Phase 7+
- On-chain property registry — all property data stays in MongoDB (D-07 confirmed)
- Dispute resolution in smart contract — Phase 6 (manual admin resolution for v1)
- SIWE (Sign-In with Ethereum) for wallet linking — already deferred from Phase 1

</deferred>

---

*Phase: 3-smart-contracts*
*Context gathered: 2026-06-20 via --auto mode*
