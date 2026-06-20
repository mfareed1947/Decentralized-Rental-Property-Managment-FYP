# Phase 3: Smart Contracts — Research

**Researched:** 2026-06-20
**Domain:** Solidity smart contracts — Hardhat 3 / OpenZeppelin v5 / ethers.js v6
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01** Payment token: ERC-20 USDT only (no ETH). Uses `SafeERC20` from OpenZeppelin.
- **D-02** Local testing: deploy `MockUSDT.sol` (MockERC20) alongside the main contract.
- **D-03** Hardhat at repo root — `contracts/`, `test/`, `scripts/`, `hardhat.config.js` all at root level.
- **D-04** Install `@nomicfoundation/hardhat-toolbox-mocha-ethers`. Pin Solidity to `0.8.24`.
- **D-05** OpenZeppelin v5 (`@openzeppelin/contracts`) — `ReentrancyGuard`, `Ownable`, `SafeERC20`.
- **D-06** One `RentalAgreement.sol` instance per lease (not a shared registry).
- **D-07** MongoDB `propertyId` stored as `bytes32` (off-chain reference).
- **D-08** States: `CREATED → ACTIVE → TERMINATED`.
- **D-09** Deposit = 2× monthly rent. Hardcoded in constructor.
- **D-10** Constructor params: `address _usdtToken`, `address _landlord`, `address _tenant`, `bytes32 _propertyId`, `uint256 _rentAmount`, `uint256 _leaseDurationMonths`.
- **D-11** Functions: `sign()`, `payRent()`, `terminate()`, `isRentOverdue()` view, `getLeaseInfo()` view.
- **D-12** Events: `LeaseActivated`, `RentPaid`, `LeaseTerminated`, `DepositReleased`.
- **D-13** Extend `ReentrancyGuard` — all token-transfer functions use `nonReentrant`.
- **D-14** Never use `tx.origin`. Use `msg.sender` checks.
- **D-15** Whitelist: only tenant calls `sign()` / `payRent()`; landlord OR lease-end triggers `terminate()`.
- **D-16** Use `SafeERC20.safeTransfer` / `safeTransferFrom` — never raw `.transfer()`.
- **D-17** Use Hardhat `loadFixture` pattern. Deploy MockUSDT + RentalAgreement in fixture.
- **D-18** Use `networkHelpers.time.increase(days(30))` to simulate monthly intervals.
- **D-19** Test file: `test/RentalAgreement.test.js`. Full coverage: happy path, access control, state guards, events, overdue detection, deposit math.
- **D-20** Target >90% coverage (`npx hardhat test --coverage`).
- **D-21** `scripts/deploy.js` deploys MockUSDT + RentalAgreement to local node, logs addresses.
- **D-22** After deploy, copy ABI to `src/abi/RentalAgreement.json`.
- No ETH fallback — `receive()` and `fallback()` should revert.
- `payRent()` sends rent directly from tenant to landlord (not escrowed).
- `isRentOverdue()` uses `block.timestamp > lastPaymentTime + 30 days`.
- MockUSDT mints 1,000,000 tokens to deployer in constructor.

### Claude's Discretion

None specified — all architectural decisions are locked.

### Deferred Ideas (OUT OF SCOPE)

- Chainlink Automation for automatic rent payments
- NFT lease certificate (ERC-721)
- Multi-token support (ETH + USDT)
- On-chain property registry
- Dispute resolution in contract
- SIWE (Sign-In with Ethereum)

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CONTRACT-01 | RentalAgreement.sol manages terms, tenant, landlord, start/end dates, monthly rent | D-10/D-11 constructor + getLeaseInfo() pattern; OZ v5 import paths verified |
| CONTRACT-02 | Contract enforces payment schedule — rent due monthly, auto-tracks overdue | `isRentOverdue()` using `block.timestamp`; `time.increase(30 days)` in tests |
| CONTRACT-03 | Security deposit locked in escrow on contract creation, released on lease end | `sign()` calls `safeTransferFrom` for deposit; `terminate()` calls `safeTransfer` to release |
| CONTRACT-04 | Guest can sign rental agreement by calling contract via MetaMask | `sign()` function with tenant-only access; ERC-20 approval flow documented below |
| CONTRACT-05 | Contract emits events for all state changes (signed, paid, terminated) | All 4 events verified against D-12; Hardhat chai `.emit().withArgs()` pattern confirmed |

</phase_requirements>

---

## Summary

Phase 3 builds the on-chain layer: `RentalAgreement.sol` (the main contract), `MockUSDT.sol` (local test token), a Hardhat test suite, and deployment scripts. All five CONTRACT requirements are scoped to this phase with no frontend work.

The tech stack is Hardhat 3 (latest: 3.9.0) with the `@nomicfoundation/hardhat-toolbox-mocha-ethers` plugin, OpenZeppelin Contracts v5.6.1, and Solidity 0.8.24. The root `package.json` already has `"type": "module"` — Hardhat 3 requires ESM and this is already satisfied. No separate `hardhat init` interactive wizard is needed; all config can be hand-authored.

Three critical API differences vs. the Hardhat 2 / ethers v5 era apply here: (1) OZ v5 `Ownable` requires `Ownable(initialOwner)` in the constructor — not the old zero-arg form; (2) `contract.target` replaces `contract.address` in ethers v6; (3) `networkHelpers.time.increase(N)` in Hardhat 3 already mines a block — no separate `evm_mine` call is needed.

**Primary recommendation:** Hand-author `hardhat.config.js` (ESM format using `import`/`export default`), install the toolbox with a single `npm install --save-dev` command, and write contracts + tests from scratch against verified OZ v5 import paths.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Lease term enforcement | Smart Contract (on-chain) | — | Immutable, tamper-proof terms are the core value |
| Deposit escrow | Smart Contract (on-chain) | — | Funds must be held trustlessly |
| Payment schedule tracking | Smart Contract (on-chain) | — | `lastPaymentTime` stored on-chain for auditability |
| Overdue detection | Smart Contract (view fn) | Frontend (read) | `isRentOverdue()` is a view — client reads it |
| ERC-20 approval | Browser / Client (MetaMask) | — | Tenant must call `approve()` on USDT contract before `sign()` |
| Contract deployment | Scripts (Hardhat) | — | `scripts/deploy.js` runs against local or Sepolia node |
| Test coverage reporting | Hardhat (CLI) | — | `npx hardhat test --coverage` built into Hardhat 3 |
| ABI distribution | Scripts → `src/abi/` | — | Artifact copy step after compile; consumed by Phase 4 frontend |

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| hardhat | 3.9.0 | Compile, test, deploy Solidity | Current stable; required for Hardhat 3 ESM-only design |
| @nomicfoundation/hardhat-toolbox-mocha-ethers | 3.0.7 | Bundles ethers, Chai matchers, coverage, Mocha, network helpers | Single install for all test needs; locked by D-04 |
| @openzeppelin/contracts | 5.6.1 | ReentrancyGuard, SafeERC20, Ownable, ERC20 | Industry standard; OZ v5 is current major; locked by D-05 |
| ethers | 6.16.0 | Already in root package.json; used in test/scripts via toolbox | Already installed as frontend dep; toolbox wraps it |
| solidity | 0.8.24 | Contract language | Locked by D-04; within 0.8.x LTS, supports custom errors and immutable |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| mocha | 11.x (peer dep) | JS test runner | Installed transitively via toolbox; no direct install needed |
| chai | 5.x (peer dep) | Assertion library | Installed transitively; provides `.emit().withArgs()` |
| @nomicfoundation/hardhat-network-helpers | 3.0.10 | `time.increase`, `loadFixture`, `mine` | Installed transitively via toolbox |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| hardhat-toolbox-mocha-ethers | hardhat-toolbox-viem | Viem uses typed-data approach; ethers v6 already in project — mocha-ethers is consistent |
| @openzeppelin/contracts v5 | v4 | v4 is EOL; v5 has breaking changes (Ownable constructor, custom errors) — plan for v5 from start |
| Custom MockERC20 | OpenZeppelin ERC20 base | OZ ERC20 as base is simpler and audited; use it directly |

**Installation (at repo root):**
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox-mocha-ethers
npm install @openzeppelin/contracts
```

**Version verification:**
```
hardhat: 3.9.0 (verified via npm view)
@nomicfoundation/hardhat-toolbox-mocha-ethers: 3.0.7 (verified via npm view)
@openzeppelin/contracts: 5.6.1 (verified via npm view)
```
[VERIFIED: npm registry — 2026-06-20]

---

## Architecture Patterns

### System Architecture Diagram

```
Tenant browser (MetaMask)
       │
       │ 1. tenant calls: USDT.approve(RentalAgreement, depositAmount)
       ▼
USDT Contract (ERC-20)
       │
       │ 2. tenant calls: RentalAgreement.sign()
       ▼
RentalAgreement.sol   ◄──────────────────────────────────────────────────┐
  [CREATED]                                                               │
       │                                                                   │
       │ sign() validates: msg.sender == _tenant                          │
       │        safeTransferFrom(tenant, address(this), deposit)          │
       │        state → ACTIVE                                            │
       │        emit LeaseActivated(...)                                  │
       ▼                                                                   │
  [ACTIVE]                                                                │
       │                                                                   │
       │◄──── payRent()                                                   │
       │      validates: msg.sender == _tenant, state == ACTIVE           │
       │      safeTransferFrom(tenant, landlord, rentAmount)              │
       │      records lastPaymentTime                                     │
       │      emit RentPaid(...)                                          │
       │                                                                   │
       │◄──── isRentOverdue() [view]                                      │
       │      returns: block.timestamp > lastPaymentTime + 30 days        │
       │                                                                   │
       │◄──── terminate()                                                 │
       │      validates: (msg.sender == landlord) OR lease expired        │
       │      safeTransfer(tenant, depositAmount)                         │
       │      state → TERMINATED                                          │
       │      emit DepositReleased(...)                                   │
       │      emit LeaseTerminated(...)                                   │
       ▼
  [TERMINATED]
       │
       │ getLeaseInfo() [view] — readable at any state
       ▼
  Returns: landlord, tenant, propertyId, rentAmount,
           depositAmount, leaseDurationMonths,
           startTime, endTime, lastPaymentTime,
           paymentCount, state
```

### Recommended Project Structure

```
(repo root)
├── hardhat.config.js          # ESM config: defineConfig + toolbox plugin
├── contracts/
│   ├── RentalAgreement.sol    # Main contract
│   └── MockUSDT.sol           # Test-only ERC20 mock
├── test/
│   └── RentalAgreement.test.js # Mocha/Chai test suite
├── scripts/
│   └── deploy.js              # Deploys MockUSDT + RentalAgreement
├── artifacts/                 # Auto-generated by npx hardhat compile
│   └── contracts/
│       └── RentalAgreement.sol/
│           └── RentalAgreement.json   # Contains abi[] array
└── src/
    └── abi/
        └── RentalAgreement.json       # Copied from artifacts (Phase 4 uses this)
```

### Pattern 1: Hardhat 3 Config File (ESM)

**What:** ESM `hardhat.config.js` using `defineConfig` — required by Hardhat 3.
**When to use:** Always. Hardhat 3 rejects CommonJS config.

```javascript
// hardhat.config.js
// Source: https://hardhat.org/docs/plugins/hardhat-toolbox-mocha-ethers.md
import { defineConfig } from "hardhat/config";
import hardhatToolboxMochaEthers from "@nomicfoundation/hardhat-toolbox-mocha-ethers";

export default defineConfig({
  plugins: [hardhatToolboxMochaEthers],
  solidity: {
    version: "0.8.24",
  },
  networks: {
    sepolia: {
      type: "http",
      chainType: "l1",
      url: process.env.SEPOLIA_RPC_URL ?? "",
      accounts: process.env.SEPOLIA_PRIVATE_KEY
        ? [process.env.SEPOLIA_PRIVATE_KEY]
        : [],
    },
  },
});
```

[CITED: https://hardhat.org/docs/plugins/hardhat-toolbox-mocha-ethers.md]
[CITED: https://hardhat.org/docs/reference/configuration.md]

### Pattern 2: OZ v5 Import Paths (VERIFIED)

**What:** All import paths for the three OZ libraries used in `RentalAgreement.sol`.
**When to use:** At the top of every Solidity file that uses these modules.

```solidity
// Source: https://docs.openzeppelin.com/contracts/5.x/api/utils
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

// Source: https://docs.openzeppelin.com/contracts/5.x/api/access
import "@openzeppelin/contracts/access/Ownable.sol";

// Source: https://docs.openzeppelin.com/contracts/5.x/api/token/ERC20
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

// Source: https://docs.openzeppelin.com/contracts/5.x/erc20
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
```

[VERIFIED: Context7 /websites/openzeppelin_contracts_5_x]

### Pattern 3: OZ v5 Ownable Constructor (BREAKING CHANGE from v4)

**What:** OZ v5 `Ownable` requires an explicit `initialOwner` argument. The zero-arg form is GONE.
**When to use:** Whenever inheriting from `Ownable` in OZ v5.

```solidity
// Source: https://docs.openzeppelin.com/contracts/5.x/api/access
// OZ v4 (WRONG in v5):
contract MyContract is Ownable {
    constructor() {} // ERROR: Ownable has no zero-arg constructor in v5

// OZ v5 (CORRECT):
contract MyContract is Ownable {
    constructor(address initialOwner) Ownable(initialOwner) {}
}

// For RentalAgreement, since no single "owner" governs it (landlord/tenant roles
// are custom), do NOT inherit Ownable. Use custom msg.sender checks instead.
// Only include Ownable if you want an admin override — then pass msg.sender or
// a dedicated admin address:
//   constructor(...) Ownable(msg.sender) { ... }
```

[CITED: https://docs.openzeppelin.com/contracts/5.x/api/access]
[VERIFIED: Context7 /websites/openzeppelin_contracts_5_x]

### Pattern 4: SafeERC20 Usage (OZ v5)

**What:** The `using SafeERC20 for IERC20` pattern enables calling `.safeTransfer()` and `.safeTransferFrom()` on IERC20 instances.
**When to use:** All ERC-20 token movements inside `RentalAgreement.sol`.

```solidity
// Source: https://docs.openzeppelin.com/contracts/5.x/api/token/ERC20
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract RentalAgreement is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 private immutable _usdtToken;

    // Pull deposit from tenant into contract:
    _usdtToken.safeTransferFrom(msg.sender, address(this), _depositAmount);

    // Push deposit back to tenant on termination:
    _usdtToken.safeTransfer(_tenant, _depositAmount);

    // Push rent directly from tenant to landlord (no escrow):
    _usdtToken.safeTransferFrom(msg.sender, _landlord, _rentAmount);
}
```

[VERIFIED: Context7 /websites/openzeppelin_contracts_5_x]

### Pattern 5: ERC-20 Approval Flow (Required Before sign())

**What:** Tenant must call `USDT.approve(rentalAgreementAddress, depositAmount)` before calling `sign()`. Without this, `safeTransferFrom` reverts with `ERC20InsufficientAllowance`.
**When to use:** Document for frontend (Phase 4). In tests, do it in fixture setup.

```
Sequence for sign():
  1. Tenant: USDT.approve(rentalAgreementAddress, 2 * rentAmount)
  2. Tenant: RentalAgreement.sign()
     └── contract calls: USDT.safeTransferFrom(tenant, address(this), deposit)

Sequence for each payRent():
  1. Tenant: USDT.approve(rentalAgreementAddress, rentAmount)
  2. Tenant: RentalAgreement.payRent()
     └── contract calls: USDT.safeTransferFrom(tenant, landlord, rentAmount)
```

In Hardhat tests, the fixture mints USDT to the tenant account, then the test calls `mockUsdt.connect(tenant).approve(rentalAgreement.target, amount)` before `sign()`.

[VERIFIED: Context7 /websites/openzeppelin_contracts_5_x — ERC20 approve/allowance API]

### Pattern 6: loadFixture + time.increase in Hardhat 3

**What:** `loadFixture` snapshots chain state; `networkHelpers.time.increase(N)` advances time AND mines a block automatically.
**When to use:** Test setup and time-dependent tests.

```javascript
// Source: https://hardhat.org/docs/plugins/hardhat-network-helpers.md
// Source: https://hardhat.org/docs/guides/testing/using-ethers.md
import { network } from "hardhat";
import { expect } from "chai";

const { ethers, networkHelpers } = await network.create();

async function deployFixture() {
  const [deployer, landlord, tenant] = await ethers.getSigners();

  const mockUsdt = await ethers.deployContract("MockUSDT");
  await mockUsdt.waitForDeployment();

  // Transfer some USDT to the tenant for testing
  await mockUsdt.transfer(tenant.address, ethers.parseUnits("100000", 18));

  const rentAmount = ethers.parseUnits("4500", 18);
  const propertyId = ethers.encodeBytes32String("mongo-id-abc123");

  const rental = await ethers.deployContract("RentalAgreement", [
    mockUsdt.target,      // NOTE: .target not .address (ethers v6)
    landlord.address,
    tenant.address,
    propertyId,
    rentAmount,
    12n,                  // leaseDurationMonths
  ]);
  await rental.waitForDeployment();

  return { mockUsdt, rental, deployer, landlord, tenant, rentAmount, propertyId };
}

describe("RentalAgreement", function () {
  it("marks rent overdue after 30 days", async function () {
    const { rental, mockUsdt, tenant, rentAmount } = await networkHelpers.loadFixture(deployFixture);

    // Approve + sign
    const deposit = rentAmount * 2n;
    await mockUsdt.connect(tenant).approve(rental.target, deposit);
    await rental.connect(tenant).sign();

    // Advance 31 days — time.increase mines the block automatically
    await networkHelpers.time.increase(31 * 24 * 60 * 60);

    expect(await rental.isRentOverdue()).to.equal(true);
  });
});
```

[VERIFIED: Context7 /websites/hardhat — hardhat-network-helpers docs]
[CITED: https://hardhat.org/docs/plugins/hardhat-network-helpers.md]

**Key: `time.increase(seconds)` in Hardhat 3 mines a new block automatically. No separate `evm_mine` call is required.**
[VERIFIED: https://hardhat.org/docs/plugins/hardhat-network-helpers.md — "Mines a new block whose timestamp is `amountInSeconds` after the latest block's timestamp."]

### Pattern 7: ethers v6 `.target` vs `.address`

**What:** In ethers v6, the deployed contract address is accessed via `contract.target`, not `contract.address`. Using `.address` returns `undefined`.
**When to use:** Everywhere a contract address is needed in test/scripts.

```javascript
// WRONG (ethers v5 / old hardhat):
const contractAddress = rental.address;

// CORRECT (ethers v6 / Hardhat 3):
const contractAddress = rental.target;
// Or: await rental.getAddress()  (also works, returns a Promise<string>)
```

[VERIFIED: WebSearch cross-referenced with Hardhat 3 deploy script docs]
[CITED: https://hardhat.org/docs/guides/deployment/using-scripts.md — uses `await counter.getAddress()`]

### Pattern 8: Chai Matchers for Events and Custom Errors (Hardhat 3)

**What:** Hardhat 3 / hardhat-ethers-chai-matchers syntax for event assertions and custom error assertions.
**When to use:** All event and revert tests in `RentalAgreement.test.js`.

```javascript
// Event assertion:
// Source: https://hardhat.org/docs/plugins/hardhat-ethers-chai-matchers.md
await expect(rental.connect(tenant).sign())
  .to.emit(rental, "LeaseActivated")
  .withArgs(tenant.address, deposit, anyValue);  // anyValue from chai-matchers

// Custom error assertion:
await expect(rental.connect(landlord).sign())
  .to.be.revertedWithCustomError(rental, "NotTenant");

// Generic revert (Hardhat 3 syntax change):
// v2: .to.be.reverted
// v3: .to.revert(ethers)
await expect(rental.connect(landlord).payRent()).to.revert(ethers);
```

[VERIFIED: Context7 /websites/hardhat — hardhat-ethers-chai-matchers docs]

### Pattern 9: MockUSDT.sol — Minimal Test Token

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title MockUSDT — ERC-20 test token for local Hardhat testing
/// @dev Mints 1,000,000 tokens to deployer. Never deploy on mainnet.
contract MockUSDT is ERC20 {
    constructor() ERC20("Mock USDT", "USDT") {
        _mint(msg.sender, 1_000_000 * 10 ** decimals());
    }
}
```

[CITED: https://docs.openzeppelin.com/contracts/5.x/erc20]

### Pattern 10: ABI Extraction After Compilation

**What:** `npx hardhat compile` writes artifacts to `artifacts/contracts/<File>.sol/<ContractName>.json`. The `abi` field inside is what Phase 4 needs in `src/abi/`.
**When to use:** In `scripts/deploy.js` or as a manual post-compile step.

```javascript
// scripts/deploy.js (ESM, Hardhat 3)
import { network } from "hardhat";
import { writeFileSync, readFileSync } from "fs";
import { resolve } from "path";

const { ethers } = await network.create();

const mockUsdt = await ethers.deployContract("MockUSDT");
await mockUsdt.waitForDeployment();
console.log("MockUSDT:", mockUsdt.target);

const rental = await ethers.deployContract("RentalAgreement", [
  mockUsdt.target,
  landlordAddress,
  tenantAddress,
  propertyId,
  rentAmount,
  leaseDurationMonths,
]);
await rental.waitForDeployment();
console.log("RentalAgreement:", rental.target);

// Copy ABI to src/abi/
const artifactPath = resolve("artifacts/contracts/RentalAgreement.sol/RentalAgreement.json");
const artifact = JSON.parse(readFileSync(artifactPath, "utf-8"));
writeFileSync(resolve("src/abi/RentalAgreement.json"), JSON.stringify(artifact.abi, null, 2));
console.log("ABI copied to src/abi/RentalAgreement.json");
```

[VERIFIED: Context7 /websites/hardhat — artifacts reference, deploy scripts docs]

### Pattern 11: Custom Errors vs. require() Strings

**What:** Solidity 0.8.4+ supports custom errors. They are cheaper than `require(condition, "string")` at revert time because they don't store strings in bytecode.
**When to use:** All access control checks and state machine guards in `RentalAgreement.sol`.

```solidity
// CLAUDE.md mandates custom errors for gas efficiency:
error NotTenant(address caller);
error NotAuthorized(address caller);
error InvalidState(uint8 current, uint8 required);
error LeaseNotExpired(uint256 endTime, uint256 currentTime);
error InsufficientAllowance(uint256 required, uint256 actual);

// Usage:
if (msg.sender != _tenant) revert NotTenant(msg.sender);
if (_state != State.ACTIVE) revert InvalidState(uint8(_state), uint8(State.ACTIVE));
```

[CITED: https://docs.openzeppelin.com/contracts/5.x/api/interfaces — IERC20Errors shows OZ v5 custom error pattern]
[ASSUMED: Gas savings estimate for custom errors vs string reverts — approximately 50-200 gas cheaper per revert; exact savings not verified in this session]

### Pattern 12: CLAUDE.md Natspec Format

**What:** All public/external functions require natspec. CLAUDE.md mandates it.
**When to use:** Every public/external function and all events.

```solidity
/// @notice Signs the rental agreement and locks the security deposit.
/// @dev Caller must be the tenant. USDT allowance >= 2×rentAmount required before calling.
/// @dev Transfers 2×rentAmount from tenant to this contract. Sets state to ACTIVE.
/// @dev Emits LeaseActivated event.
function sign() external nonReentrant {
```

[CITED: CLAUDE.md — "Include natspec for all public functions"]

### Pattern 13: Private Variable Naming (CLAUDE.md Standard)

```solidity
// CLAUDE.md: use underscores for internal/private variables
address private immutable _landlord;
address private immutable _tenant;
bytes32 private immutable _propertyId;
uint256 private immutable _rentAmount;
uint256 private immutable _depositAmount;
uint256 private immutable _leaseDurationMonths;

// Mutable state:
State private _state;
uint256 private _startTime;
uint256 private _lastPaymentTime;
uint256 private _paymentCount;

// CLAUDE.md: use immutable for constructor-set values
IERC20 private immutable _usdtToken;
```

[CITED: CLAUDE.md — "Use underscores for internal/private variables", "Use immutable for constructor-set values"]

### Anti-Patterns to Avoid

- **Raw `.transfer()` on ERC20:** `token.transfer(to, amount)` — fails silently on non-standard tokens. Use `SafeERC20.safeTransfer` always.
- **`tx.origin` for auth:** Explicitly forbidden in CLAUDE.md and D-14. Use `msg.sender`.
- **`Ownable()` zero-arg form (OZ v4 style):** Compile error in OZ v5. Must pass `initialOwner`.
- **`contract.address` in ethers v6:** Returns `undefined`. Use `contract.target` or `await contract.getAddress()`.
- **Separate `evm_mine` after `time.increase`:** Not needed in Hardhat 3 — `time.increase` mines automatically.
- **No `receive()` fallback:** Add `receive() external payable { revert(); }` to prevent accidental ETH sends to the contract.
- **`block.timestamp` for security-critical logic:** Acceptable for `isRentOverdue()` (informational only). Never use for unlock conditions with economic consequences. CLAUDE.md warns against it for critical logic.
- **Nested `nonReentrant` calls:** Two `external nonReentrant` functions cannot call each other directly. Make the shared logic `private` with no modifier.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Safe ERC-20 transfers | Custom transfer wrapper | `SafeERC20` from OZ | Handles tokens that return no value, non-standard reverts |
| Reentrancy protection | Lock flag pattern | `ReentrancyGuard` from OZ | Audited, handles nested calls, gas-optimized |
| Test token | Custom ERC20 from scratch | Extend OZ `ERC20` | Zero boilerplate; audited base |
| Time manipulation in tests | `sleep()` or timestamps in fixtures | `networkHelpers.time.increase()` | Deterministic, fast, no real wait |
| Test state snapshots | Manual redeploy in each test | `loadFixture` | Snapshots chain; each test gets clean state cheaply |
| ABI parsing | Regex on Solidity source | Hardhat's `artifacts/` JSON | Compiler-generated, always accurate |

**Key insight:** OZ Contracts v5 eliminates entire attack surface categories. Do not reimplement access control, token safety, or reentrancy guards — these have edge cases that take years of auditing to discover.

---

## Common Pitfalls

### Pitfall 1: OZ v5 `Ownable` Constructor Change

**What goes wrong:** `contract RentalAgreement is Ownable { constructor() { ... } }` — compile error: "No arguments passed to base constructor Ownable". The zero-arg constructor no longer exists in OZ v5.

**Why it happens:** OZ v4 automatically set owner to `msg.sender`. OZ v5 requires explicit `initialOwner` to make intent clear and prevent proxy deployment issues.

**How to avoid:** Either pass `Ownable(msg.sender)` if you want the deployer as owner, or — better for `RentalAgreement` — **do not inherit Ownable at all** since landlord/tenant roles are custom-managed with `msg.sender` checks. Only `ReentrancyGuard` is needed.

**Warning signs:** Compile error mentioning "No arguments passed to base constructor" or "wrong number of arguments".

[VERIFIED: Context7 /websites/openzeppelin_contracts_5_x — Ownable constructor API]

### Pitfall 2: `contract.address` Returns `undefined` (ethers v6)

**What goes wrong:** `rental.address` is `undefined` in ethers v6. Passing it as constructor arg to another contract deploys to `address(0)` effectively.

**Why it happens:** ethers v6 renamed the property to `target` to align with the EIP-6 contract typing.

**How to avoid:** Always use `rental.target` (string, synchronous) or `await rental.getAddress()` (Promise<string>). In test fixtures, use `rental.target` when passing the deployed address as a constructor argument.

**Warning signs:** Tests passing `rental.address` as `_usdtToken` parameter; contract silently deploying with zero address for token.

[VERIFIED: Hardhat 3 deploy script docs use `await counter.getAddress()`]

### Pitfall 3: Missing `approve()` Before `sign()` / `payRent()`

**What goes wrong:** `sign()` reverts with `ERC20InsufficientAllowance` even though tenant has USDT balance. Frontend shows a confusing error.

**Why it happens:** `safeTransferFrom` requires the contract to have prior approval. Approval is a separate transaction.

**How to avoid:** Two-step flow is mandatory — tenant calls `USDT.approve(rentalAgreement.target, amount)` first, then calls `sign()` / `payRent()`. In tests, always do this in fixture or test setup before the function under test.

**Warning signs:** Test reverts on `sign()` even though USDT balance was minted to tenant.

[VERIFIED: Context7 /websites/openzeppelin_contracts_5_x — ERC20 approve/allowance]

### Pitfall 4: Hardhat 3 `"type": "module"` + CommonJS test files

**What goes wrong:** Test files using `const { loadFixture } = require(...)` fail because the project is ESM.

**Why it happens:** Hardhat 3 is ESM-only. CommonJS `require()` doesn't work in `.js` files when `"type": "module"` is set.

**How to avoid:** Write all test/script files using ESM `import` syntax. Root `package.json` already has `"type": "module"` — this means all `.js` files are treated as ESM. Use `import { ... } from "..."` everywhere.

**Warning signs:** `ReferenceError: require is not defined in ES module scope`.

[VERIFIED: Hardhat 3 docs — "HHE13: Only ESM projects are supported"]

### Pitfall 5: `reverted` vs `revert(ethers)` Chai Matchers

**What goes wrong:** `expect(...).to.be.reverted` triggers a deprecation error in Hardhat 3: `HHE70024: The .reverted matcher was deprecated`.

**Why it happens:** Hardhat 3 requires the `ethers` instance to be passed so it knows which network connection to use.

**How to avoid:** Use `.to.revert(ethers)` for generic reverts. For custom errors, use `.to.be.revertedWithCustomError(contract, "ErrorName")` (this one still works unchanged).

[VERIFIED: Context7 /websites/hardhat — hardhat-ethers-chai-matchers migration docs]

### Pitfall 6: `nonReentrant` on Multiple Public Functions Calling Each Other

**What goes wrong:** `terminate()` internally calling another `nonReentrant` function reverts with `ReentrancyGuardReentrantCall()`.

**Why it happens:** OZ v5 `ReentrancyGuard` uses a mutex — a second `nonReentrant` call in the same call stack trips the guard.

**How to avoid:** Extract shared internal logic into a `private` function without the `nonReentrant` modifier. The public `external nonReentrant` entry point calls the private function.

[VERIFIED: Context7 /websites/openzeppelin_contracts_5_x — ReentrancyGuard docs]

### Pitfall 7: `bytes32` propertyId Encoding in Tests

**What goes wrong:** Passing a MongoDB ObjectId string directly as `bytes32` in ethers v6 fails because strings must be padded.

**Why it happens:** `bytes32` in Solidity is a fixed 32-byte value. JS strings need to be encoded.

**How to avoid:** Use `ethers.encodeBytes32String("mongo-id-here")` (ethers v6) in tests and scripts. In the frontend (Phase 4), use the same function from ethers.js.

[ASSUMED: `ethers.encodeBytes32String` is the ethers v6 replacement for `ethers.utils.formatBytes32String` from v5 — verify in Phase 4 frontend wiring]

---

## Code Examples

### Full RentalAgreement.sol Skeleton

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title RentalAgreement
/// @notice Enforces a fixed-term rental lease with USDT deposit escrow and monthly rent payments.
/// @dev One instance per lease. Deployed by landlord or platform admin. Tenant must call
///      USDT.approve(address(this), depositAmount) before calling sign().
contract RentalAgreement is ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum State { CREATED, ACTIVE, TERMINATED }

    // Immutable lease parameters (set once in constructor)
    IERC20 private immutable _usdtToken;
    address private immutable _landlord;
    address private immutable _tenant;
    bytes32 private immutable _propertyId;
    uint256 private immutable _rentAmount;
    uint256 private immutable _depositAmount;    // = 2 × _rentAmount
    uint256 private immutable _leaseDurationMonths;

    // Mutable state
    State private _state;
    uint256 private _startTime;
    uint256 private _endTime;
    uint256 private _lastPaymentTime;
    uint256 private _paymentCount;

    // Custom errors
    error NotTenant(address caller);
    error NotAuthorized(address caller);
    error InvalidState(State current, State required);
    error LeaseNotExpired(uint256 endTime, uint256 currentTime);

    // Events (D-12)
    event LeaseActivated(address indexed tenant, uint256 depositAmount, uint256 startTime);
    event RentPaid(address indexed tenant, uint256 amount, uint256 timestamp, uint256 paymentNumber);
    event LeaseTerminated(address indexed initiator, uint256 depositReturned, uint256 endTime);
    event DepositReleased(address indexed recipient, uint256 amount);

    /// @notice Creates a new rental agreement in CREATED state.
    /// @param usdtToken Address of the USDT ERC-20 token contract.
    /// @param landlordAddr The landlord's wallet address.
    /// @param tenantAddr The tenant's wallet address.
    /// @param propertyId MongoDB property ID encoded as bytes32.
    /// @param rentAmountWei Monthly rent in USDT (18 decimals).
    /// @param leaseDurationMonths Number of months for the lease.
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

    /// @notice Tenant signs the lease and locks the security deposit.
    /// @dev Requires USDT.approve(address(this), depositAmount) before calling.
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

    /// @notice Pays one month's rent. Transfers directly from tenant to landlord.
    /// @dev Requires USDT.approve(address(this), rentAmount) before each call.
    function payRent() external nonReentrant {
        if (msg.sender != _tenant) revert NotTenant(msg.sender);
        if (_state != State.ACTIVE) revert InvalidState(_state, State.ACTIVE);

        _lastPaymentTime = block.timestamp;
        _paymentCount++;

        _usdtToken.safeTransferFrom(msg.sender, _landlord, _rentAmount);

        emit RentPaid(msg.sender, _rentAmount, block.timestamp, _paymentCount);
    }

    /// @notice Terminates the lease and releases the deposit to the tenant.
    /// @dev Callable by landlord at any time, or by anyone after lease expiry.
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

    /// @notice Returns true if rent is overdue (>30 days since last payment or sign).
    /// @dev Informational only. block.timestamp use is acceptable for non-critical logic.
    function isRentOverdue() external view returns (bool) {
        if (_state != State.ACTIVE) return false;
        return block.timestamp > _lastPaymentTime + 30 days;
    }

    /// @notice Returns all key lease fields.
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
            _landlord, _tenant, _propertyId, _rentAmount, _depositAmount,
            _leaseDurationMonths, _startTime, _endTime, _lastPaymentTime,
            _paymentCount, _state
        );
    }

    /// @dev Rejects accidental ETH sends.
    receive() external payable { revert(); }
    fallback() external payable { revert(); }
}
```

[CITED: CLAUDE.md — natspec, naming, custom errors, ReentrancyGuard, no tx.origin]
[CITED: https://docs.openzeppelin.com/contracts/5.x/]

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `Ownable()` zero-arg (OZ v4) | `Ownable(initialOwner)` explicit arg (OZ v5) | OZ v5.0 (2023) | Breaking — contracts won't compile against v5 with old pattern |
| `contract.address` (ethers v5) | `contract.target` or `getAddress()` (ethers v6) | ethers v6.0 (2023) | Breaking — `.address` returns `undefined` in v6 |
| `require("hardhat-toolbox")` (HH2) | `import`/`defineConfig` ESM (HH3) | Hardhat v3.0 (2024-2025) | Breaking — CJS config rejected by HH3 |
| `loadFixture` from `hardhat-network-helpers` direct import (HH2) | `networkHelpers.loadFixture` from `network.create()` (HH3) | Hardhat v3.0 | Breaking — direct import path removed in HH3 |
| `time.increase()` returns before block mined (HH2) | `time.increase()` mines block automatically (HH3) | Hardhat v3.0 | Behavior change — no separate `evm_mine` needed |
| `.to.be.reverted` (HH2 chai) | `.to.revert(ethers)` (HH3 chai) | Hardhat v3.0 | Deprecation — old syntax logs HHE70024 |
| `npx hardhat` interactive init | `npx hardhat --init` flag-based | Hardhat v3.0 | Minor UX change |
| `solidity-coverage` plugin | Built-in `npx hardhat test --coverage` | Hardhat v3.0 | Plugin no longer needed |

**Deprecated/outdated:**
- `@nomiclabs/hardhat-ethers`: Replaced by `@nomicfoundation/hardhat-ethers`. Do not install.
- `@nomiclabs/hardhat-waffle`: Replaced by `@nomicfoundation/hardhat-ethers-chai-matchers`. Do not install.
- `hardhat-gas-reporter` as standalone: Included in toolbox. Check if still separate install needed with HH3 toolbox.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `ethers.encodeBytes32String()` is the ethers v6 replacement for `ethers.utils.formatBytes32String()` from v5 | Pitfall 7 / Code Examples | Test would fail to encode propertyId; easy fix — wrong function name |
| A2 | Gas savings for custom errors vs require strings is ~50-200 gas per revert | Pattern 11 | No functional risk; only affects the stated optimization rationale |
| A3 | `hardhat-gas-reporter` is included in `hardhat-toolbox-mocha-ethers` v3 (no separate install) | Standard Stack — Supporting | If wrong, gas reporter output won't appear; non-blocking |

---

## Open Questions

1. **`hardhat.config.js` vs `hardhat.config.ts`**
   - What we know: Hardhat 3 supports both; docs show `.ts` in tutorial but `.js` (ESM) works.
   - What's unclear: Whether to use TypeScript config or plain JS.
   - Recommendation: Use `.js` (ESM) — no TypeScript build step needed, simpler for this project. If later phases need types, migrate.

2. **Hardhat 3 `--init` behavior with existing `package.json`**
   - What we know: Hardhat 3 requires `"type": "module"`. Root `package.json` already has it.
   - What's unclear: Whether `npx hardhat --init` can be run non-interactively or will overwrite existing config.
   - Recommendation: Do NOT run `npx hardhat --init`. Hand-author `hardhat.config.js` directly — avoids potential conflicts with the existing `package.json` (which has `"type": "module"` and frontend scripts that Hardhat init would not know to preserve).

3. **Tenant's `approve()` in Phase 4 frontend**
   - What we know: `safeTransferFrom` needs prior approval; Phase 4 handles frontend wiring.
   - What's unclear: Whether Phase 4 should use a single `approve(MAX_UINT256)` or per-transaction exact amounts.
   - Recommendation: Defer to Phase 4. For now, test suite uses exact-amount approve.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Hardhat runtime | Yes | v22.12.0 | — |
| npm | Package install | Yes | 11.4.2 | — |
| hardhat | Compile/test/deploy | No (not installed) | — | Install: `npm install --save-dev hardhat` |
| @openzeppelin/contracts | Contract imports | No (not installed) | — | Install: `npm install @openzeppelin/contracts` |
| @nomicfoundation/hardhat-toolbox-mocha-ethers | Test suite | No (not installed) | — | Install: `npm install --save-dev @nomicfoundation/hardhat-toolbox-mocha-ethers` |

**Missing dependencies with no fallback:**
- Hardhat and OZ contracts must be installed before any contracts can compile or tests can run. This is Wave 0 work.

**Missing dependencies with fallback:**
- None — all required tools have clear install paths.

**Note:** `ethers` (v6.16.0) is already installed in the root `package.json` as a frontend dependency. The toolbox brings its own ethers wrapper for Hardhat context — no version conflict expected.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Mocha 11.x + Chai 5.x (via `@nomicfoundation/hardhat-toolbox-mocha-ethers`) |
| Config file | `hardhat.config.js` — `test.mocha` section |
| Quick run command | `npx hardhat test test/RentalAgreement.test.js` |
| Full suite command | `npx hardhat test` |
| Coverage command | `npx hardhat test --coverage` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CONTRACT-01 | `getLeaseInfo()` returns correct constructor params | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-01 | State machine: CREATED → ACTIVE → TERMINATED | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-02 | `isRentOverdue()` returns false before 30 days | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-02 | `isRentOverdue()` returns true after 31 days | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-02 | `payRent()` resets overdue timer | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-03 | `sign()` locks deposit in contract balance | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-03 | `terminate()` returns deposit to tenant | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-04 | Non-tenant calling `sign()` reverts with `NotTenant` | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-04 | Tenant calling `sign()` twice reverts with `InvalidState` | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-05 | `sign()` emits `LeaseActivated` with correct args | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-05 | `payRent()` emits `RentPaid` with correct args | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |
| CONTRACT-05 | `terminate()` emits `LeaseTerminated` + `DepositReleased` | unit | `npx hardhat test test/RentalAgreement.test.js` | Wave 0 |

### Sampling Rate

- **Per task commit:** `npx hardhat compile` (confirm no compile errors)
- **Per wave merge:** `npx hardhat test test/RentalAgreement.test.js`
- **Phase gate:** `npx hardhat test --coverage` — must be >90% before `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `contracts/RentalAgreement.sol` — main contract
- [ ] `contracts/MockUSDT.sol` — test token
- [ ] `test/RentalAgreement.test.js` — full test suite
- [ ] `scripts/deploy.js` — deployment script
- [ ] `hardhat.config.js` — ESM config with toolbox
- [ ] Install: `npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox-mocha-ethers && npm install @openzeppelin/contracts`

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | `msg.sender` checks against stored `_landlord`/`_tenant` addresses |
| V3 Session Management | no | No sessions — stateless contract calls |
| V4 Access Control | yes | Custom `NotTenant`/`NotAuthorized` errors; explicit whitelist per function |
| V5 Input Validation | yes | Constructor validates implicit (bytes32 propertyId is fixed-size; no string injection) |
| V6 Cryptography | no | No hashing or signing in contract logic; USDT handles its own crypto |

### Known Threat Patterns for {Solidity + ERC-20}

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Reentrancy via callback | Elevation of Privilege | `ReentrancyGuard` (nonReentrant modifier) |
| Unauthorized function calls | Spoofing | `msg.sender == _tenant` / `msg.sender == _landlord` checks |
| Silent ERC-20 transfer failure | Tampering | `SafeERC20.safeTransferFrom` — reverts if token returns false |
| Accidental ETH sent to contract | Denial of Service | `receive()` reverts; `fallback()` reverts |
| tx.origin auth bypass | Spoofing | Explicitly forbidden (CLAUDE.md D-14); only `msg.sender` used |
| Integer overflow in deposit calc | Tampering | Solidity 0.8.x built-in overflow protection |
| Front-running on sign() | Elevation of Privilege | Tenant address is fixed in constructor — only the correct tenant can call sign() |

---

## Sources

### Primary (HIGH confidence)

- Context7 `/websites/openzeppelin_contracts_5_x` — SafeERC20, ReentrancyGuard, Ownable import paths and APIs
- Context7 `/websites/hardhat` — loadFixture, time.increase, hardhat.config.js, chai matchers, deploy scripts, artifacts
- [https://docs.openzeppelin.com/contracts/5.x/api/token/ERC20](https://docs.openzeppelin.com/contracts/5.x/api/token/ERC20) — SafeERC20 safeTransferFrom API
- [https://docs.openzeppelin.com/contracts/5.x/api/access](https://docs.openzeppelin.com/contracts/5.x/api/access) — Ownable v5 constructor pattern
- [https://docs.openzeppelin.com/contracts/5.x/api/utils](https://docs.openzeppelin.com/contracts/5.x/api/utils) — ReentrancyGuard import and usage
- [https://hardhat.org/docs/plugins/hardhat-network-helpers.md](https://hardhat.org/docs/plugins/hardhat-network-helpers.md) — time.increase mines block automatically
- [https://hardhat.org/docs/plugins/hardhat-toolbox-mocha-ethers.md](https://hardhat.org/docs/plugins/hardhat-toolbox-mocha-ethers.md) — toolbox install and config
- [https://hardhat.org/docs/plugins/hardhat-ethers-chai-matchers.md](https://hardhat.org/docs/plugins/hardhat-ethers-chai-matchers.md) — chai matcher API
- [https://hardhat.org/docs/guides/deployment/using-scripts.md](https://hardhat.org/docs/guides/deployment/using-scripts.md) — deploy script pattern; getAddress()
- npm registry (2026-06-20): hardhat@3.9.0, @nomicfoundation/hardhat-toolbox-mocha-ethers@3.0.7, @openzeppelin/contracts@5.6.1

### Secondary (MEDIUM confidence)

- WebSearch (multiple sources): `contract.target` vs `contract.address` in ethers v6 — confirmed by Hardhat deploy script docs using `getAddress()`
- [https://forum.openzeppelin.com/t/issue-with-ownable-initialowner/38626](https://forum.openzeppelin.com/t/issue-with-ownable-initialowner/38626) — OZ v5 Ownable breaking change community confirmation
- [https://hardhat.org/docs/reference/errors.md](https://hardhat.org/docs/reference/errors.md) — HHE13 (ESM required) and HHE70024 (.reverted deprecated) error codes

### Tertiary (LOW confidence)

- [https://jamesbachini.com/openzeppelin-v5/](https://jamesbachini.com/openzeppelin-v5/) — OZ v5 common errors (single blog source, used only to confirm community-known pitfalls)

---

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH — all versions verified against npm registry on 2026-06-20
- OZ v5 import paths: HIGH — verified via Context7 official OZ docs
- Hardhat 3 config patterns: HIGH — verified via Context7 official Hardhat docs
- time.increase behavior: HIGH — verified via official Hardhat 3 plugin docs (mines block automatically)
- ethers v6 `.target`: HIGH — confirmed by official deploy script docs + community sources
- OZ v5 Ownable constructor: HIGH — verified via Context7 + official docs
- Custom error gas savings: LOW — stated as principle, exact numbers not benchmarked this session

**Research date:** 2026-06-20
**Valid until:** 2026-07-20 (30 days — Hardhat 3 and OZ v5 are stable; toolbox versions may patch)
