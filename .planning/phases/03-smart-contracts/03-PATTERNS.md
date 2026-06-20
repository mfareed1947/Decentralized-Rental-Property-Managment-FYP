# Phase 3: Smart Contracts - Pattern Map

**Mapped:** 2026-06-20
**Files analyzed:** 7
**Analogs found:** 4 / 7 (3 are new domain — no Solidity exists in codebase)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `hardhat.config.js` | config | — | `server/index.js` (ESM import/export default) | partial — same ESM module pattern, different runtime |
| `package.json` (root) | config | — | `server/package.json` (devDependencies block) | partial — same JSON structure, different tools |
| `contracts/RentalAgreement.sol` | contract | event-driven + CRUD | none | no analog — new domain |
| `contracts/MockUSDT.sol` | contract | — | none | no analog — new domain |
| `test/RentalAgreement.test.js` | test | event-driven | `server/controllers/propertyController.js` (async/await + try/catch discipline) | partial — same async error discipline, different test framework |
| `scripts/deploy.js` | script | — | `server/scripts/seedAdmin.js` (async main + process.exit) | role-match — same standalone script pattern |
| `src/abi/RentalAgreement.json` | abi | — | none | no analog — generated artifact |

---

## Pattern Assignments

### `hardhat.config.js` (config)

**Analog:** `server/index.js` — ESM `import` at top, single default export at bottom.

**ESM import pattern** (`server/index.js` lines 1-12):
```javascript
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
// ... named imports from local paths with .js extension
```

**Key rule for `hardhat.config.js`:** The root `package.json` already has `"type": "module"` (confirmed line 4). Hardhat 3 requires ESM. Use `import`/`export default`, never `require`/`module.exports`. No `.js` extension needed for npm package imports.

**Exact config pattern to use** (from RESEARCH.md Pattern 1):
```javascript
// hardhat.config.js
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

**Critical:** Do NOT run `npx hardhat --init` — it may overwrite the existing root `package.json` scripts. Hand-author this file directly.

---

### `package.json` (root) — devDependency additions (config)

**Analog:** `server/package.json` lines 23-26 — devDependencies block pattern.

**Existing devDependencies block** (`package.json` lines 27-36):
```json
"devDependencies": {
  "@eslint/js": "^9.39.1",
  "@types/react": "^19.2.2",
  "@types/react-dom": "^19.2.2",
  "@vitejs/plugin-react": "^5.1.0",
  "eslint": "^9.39.1",
  "eslint-plugin-react-hooks": "^7.0.1",
  "eslint-plugin-react-refresh": "^0.4.24",
  "globals": "^16.5.0",
  "vite": "^7.2.2"
}
```

**Pattern for Hardhat additions:** Add to `devDependencies` (not `dependencies`) using `npm install --save-dev`. Add OZ to `dependencies` (production contracts) using `npm install`.

**Commands that produce the correct package.json state:**
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox-mocha-ethers
npm install @openzeppelin/contracts
```

**Versions to pin** (from RESEARCH.md Standard Stack):
- `hardhat`: 3.9.0
- `@nomicfoundation/hardhat-toolbox-mocha-ethers`: 3.0.7
- `@openzeppelin/contracts`: 5.6.1

**Hardhat scripts to add** to root `package.json` `scripts` block:
```json
"hardhat:compile": "hardhat compile",
"hardhat:test": "hardhat test",
"hardhat:coverage": "hardhat test --coverage",
"hardhat:node": "hardhat node",
"hardhat:deploy": "hardhat run scripts/deploy.js --network localhost"
```

---

### `contracts/RentalAgreement.sol` (contract, event-driven)

**Analog:** No existing Solidity in codebase. Use RESEARCH.md patterns exclusively.

**File header pattern** (CLAUDE.md + RESEARCH.md Pattern 2/12):
```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
```

**Private variable naming pattern** (CLAUDE.md mandate + RESEARCH.md Pattern 13):
```solidity
// CLAUDE.md: underscores for private/internal, immutable for constructor-set values
IERC20 private immutable _usdtToken;
address private immutable _landlord;
address private immutable _tenant;
bytes32 private immutable _propertyId;
uint256 private immutable _rentAmount;
uint256 private immutable _depositAmount;
uint256 private immutable _leaseDurationMonths;

// Mutable state vars (also underscored, not immutable):
State private _state;
uint256 private _startTime;
uint256 private _endTime;
uint256 private _lastPaymentTime;
uint256 private _paymentCount;
```

**Custom error pattern** (CLAUDE.md mandate + RESEARCH.md Pattern 11):
```solidity
// CLAUDE.md: custom errors for gas efficiency — never require("string")
error NotTenant(address caller);
error NotAuthorized(address caller);
error InvalidState(State current, State required);
error LeaseNotExpired(uint256 endTime, uint256 currentTime);

// Usage:
if (msg.sender != _tenant) revert NotTenant(msg.sender);
if (_state != State.ACTIVE) revert InvalidState(_state, State.ACTIVE);
```

**Natspec format** (CLAUDE.md mandate + RESEARCH.md Pattern 12 — applies to every public/external function):
```solidity
/// @notice Signs the rental agreement and locks the security deposit.
/// @dev Caller must be the tenant. USDT allowance >= 2×rentAmount required before calling.
/// @dev Transfers 2×rentAmount from tenant to this contract. Sets state to ACTIVE.
/// @dev Emits LeaseActivated event.
function sign() external nonReentrant {
```

**SafeERC20 usage pattern** (RESEARCH.md Pattern 4 — all token movements):
```solidity
using SafeERC20 for IERC20;

// Pull deposit INTO contract (sign):
_usdtToken.safeTransferFrom(msg.sender, address(this), _depositAmount);

// Push rent FROM tenant TO landlord directly (payRent — no escrow):
_usdtToken.safeTransferFrom(msg.sender, _landlord, _rentAmount);

// Push deposit BACK to tenant (terminate):
_usdtToken.safeTransfer(_tenant, _depositAmount);
```

**State machine guard pattern** (D-08 + RESEARCH.md):
```solidity
enum State { CREATED, ACTIVE, TERMINATED }

// In sign():
if (_state != State.CREATED) revert InvalidState(_state, State.CREATED);
_state = State.ACTIVE;

// In payRent():
if (_state != State.ACTIVE) revert InvalidState(_state, State.ACTIVE);

// In terminate():
if (_state != State.ACTIVE) revert InvalidState(_state, State.ACTIVE);
bool isLandlord = msg.sender == _landlord;
bool isExpired = block.timestamp >= _endTime;
if (!isLandlord && !isExpired) revert NotAuthorized(msg.sender);
_state = State.TERMINATED;
```

**ETH rejection pattern** (D-specifics + RESEARCH.md Anti-Patterns):
```solidity
// Rejects accidental ETH sends — contract is USDT-only
receive() external payable { revert(); }
fallback() external payable { revert(); }
```

**Event definitions** (D-12 — all four required events):
```solidity
event LeaseActivated(address indexed tenant, uint256 depositAmount, uint256 startTime);
event RentPaid(address indexed tenant, uint256 amount, uint256 timestamp, uint256 paymentNumber);
event LeaseTerminated(address indexed initiator, uint256 depositReturned, uint256 endTime);
event DepositReleased(address indexed recipient, uint256 amount);
```

**Function ordering** (CLAUDE.md: constructor → public → internal → private):
1. constructor
2. `sign()` external nonReentrant
3. `payRent()` external nonReentrant
4. `terminate()` external nonReentrant
5. `isRentOverdue()` external view
6. `getLeaseInfo()` external view
7. `receive()` + `fallback()`

**Do NOT inherit `Ownable`** — landlord/tenant roles use custom `msg.sender` checks. Only inherit `ReentrancyGuard`. (RESEARCH.md Pattern 3 / Pitfall 1)

---

### `contracts/MockUSDT.sol` (contract)

**Analog:** No existing Solidity. Use RESEARCH.md Pattern 9 verbatim.

**Complete pattern** (RESEARCH.md Pattern 9):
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

**Note:** `decimals()` defaults to 18 in OZ ERC20. USDT real-world uses 6, but for test parity with the frontend (which uses `ethers.parseUnits("4500", 18)` in RESEARCH.md Pattern 6 fixture), keep 18 decimals in MockUSDT.

---

### `test/RentalAgreement.test.js` (test, event-driven)

**Analog:** `server/controllers/propertyController.js` — async/await discipline and try/catch structure. But the test framework is entirely different (Mocha + Chai + Hardhat, not Express). Apply the async discipline, not the Express patterns.

**ESM + Hardhat 3 import pattern** (RESEARCH.md Pattern 6 — mandatory, not optional):
```javascript
// All test files must use ESM imports — root package.json has "type": "module"
import { network } from "hardhat";
import { expect } from "chai";

const { ethers, networkHelpers } = await network.create();
```

**loadFixture pattern** (RESEARCH.md Pattern 6 — copy this structure exactly):
```javascript
async function deployFixture() {
  const [deployer, landlord, tenant] = await ethers.getSigners();

  const mockUsdt = await ethers.deployContract("MockUSDT");
  await mockUsdt.waitForDeployment();

  // Transfer USDT to tenant for testing
  await mockUsdt.transfer(tenant.address, ethers.parseUnits("100000", 18));

  const rentAmount = ethers.parseUnits("4500", 18);
  const propertyId = ethers.encodeBytes32String("mongo-id-abc123");

  const rental = await ethers.deployContract("RentalAgreement", [
    mockUsdt.target,       // .target not .address (ethers v6 — RESEARCH.md Pitfall 2)
    landlord.address,
    tenant.address,
    propertyId,
    rentAmount,
    12n,                   // leaseDurationMonths as BigInt
  ]);
  await rental.waitForDeployment();

  return { mockUsdt, rental, deployer, landlord, tenant, rentAmount, propertyId };
}
```

**Time advancement pattern** (RESEARCH.md Pattern 6 — D-18):
```javascript
// Advance 31 days — time.increase mines block automatically in Hardhat 3
// No separate evm_mine call needed
await networkHelpers.time.increase(31 * 24 * 60 * 60);
```

**Event assertion pattern** (RESEARCH.md Pattern 8):
```javascript
// Event with args:
await expect(rental.connect(tenant).sign())
  .to.emit(rental, "LeaseActivated")
  .withArgs(tenant.address, deposit, anyValue);

// Custom error assertion:
await expect(rental.connect(landlord).sign())
  .to.be.revertedWithCustomError(rental, "NotTenant");

// Generic revert (Hardhat 3 syntax — NOT .to.be.reverted):
await expect(rental.connect(landlord).payRent()).to.revert(ethers);
```

**ERC-20 approve-before-call pattern** (RESEARCH.md Pitfall 3 — required in test setup):
```javascript
// Always approve before calling sign() or payRent() — safeTransferFrom requires prior approval
const deposit = rentAmount * 2n;
await mockUsdt.connect(tenant).approve(rental.target, deposit);
await rental.connect(tenant).sign();

// For each payRent() call:
await mockUsdt.connect(tenant).approve(rental.target, rentAmount);
await rental.connect(tenant).payRent();
```

**Test structure** (D-19 — test groups to cover):
```javascript
describe("RentalAgreement", function () {
  describe("Deployment", function () { /* getLeaseInfo() returns constructor params */ });
  describe("sign()", function () {
    /* happy path: locks deposit, emits LeaseActivated, sets ACTIVE */
    /* access control: non-tenant reverts NotTenant */
    /* state guard: double-sign reverts InvalidState */
  });
  describe("payRent()", function () {
    /* happy path: transfers rent to landlord, emits RentPaid, increments paymentCount */
    /* access control: non-tenant reverts */
    /* state guard: before sign() reverts */
  });
  describe("terminate()", function () {
    /* landlord can terminate early */
    /* anyone can terminate after lease expiry */
    /* emits DepositReleased + LeaseTerminated */
    /* releases deposit to tenant */
    /* non-landlord before expiry reverts NotAuthorized */
  });
  describe("isRentOverdue()", function () {
    /* returns false immediately after sign */
    /* returns true after 31 days */
    /* returns false after payRent resets timer */
    /* returns false when state != ACTIVE */
  });
  describe("ETH rejection", function () {
    /* sending ETH reverts */
  });
});
```

**`bytes32` encoding** (RESEARCH.md Pitfall 7):
```javascript
// Always encode MongoDB ObjectId strings this way in tests:
const propertyId = ethers.encodeBytes32String("mongo-id-abc123");
// NOT: "mongo-id-abc123" directly — that's a plain string, not bytes32
```

---

### `scripts/deploy.js` (script)

**Analog:** `server/scripts/seedAdmin.js` — async main function pattern with `.catch()` error handler and `process.exit`.

**Server script pattern** (`server/scripts/seedAdmin.js` lines 6-28):
```javascript
const seed = async () => {
  await connectDB();
  // ... do work
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
```

**Hardhat 3 deploy script pattern** (RESEARCH.md Pattern 10 — replaces server pattern for this file):
```javascript
// scripts/deploy.js — ESM (required by "type": "module" in root package.json)
import { network } from "hardhat";
import { writeFileSync, readFileSync } from "fs";
import { resolve } from "path";

const { ethers } = await network.create();

async function main() {
  const mockUsdt = await ethers.deployContract("MockUSDT");
  await mockUsdt.waitForDeployment();
  console.log("MockUSDT deployed:", mockUsdt.target);

  // Use deployer[0] as placeholder landlord/tenant for local testing
  const [deployer, landlord, tenant] = await ethers.getSigners();
  const rentAmount = ethers.parseUnits("4500", 18);
  const propertyId = ethers.encodeBytes32String("demo-property-001");

  const rental = await ethers.deployContract("RentalAgreement", [
    mockUsdt.target,       // .target not .address
    landlord.address,
    tenant.address,
    propertyId,
    rentAmount,
    12n,
  ]);
  await rental.waitForDeployment();
  console.log("RentalAgreement deployed:", rental.target);

  // Copy ABI to src/abi/ for Phase 4 frontend integration
  const artifactPath = resolve("artifacts/contracts/RentalAgreement.sol/RentalAgreement.json");
  const artifact = JSON.parse(readFileSync(artifactPath, "utf-8"));
  writeFileSync(resolve("src/abi/RentalAgreement.json"), JSON.stringify(artifact.abi, null, 2));
  console.log("ABI copied to src/abi/RentalAgreement.json");
}

main().catch(err => {
  console.error("Deploy failed:", err.message);
  process.exit(1);
});
```

**Key difference from server analog:** Hardhat 3 scripts use `network.create()` at module top level, not a DB connection. The `process.exit(1)` on error pattern is identical.

---

### `src/abi/RentalAgreement.json` (abi — generated)

**Analog:** None — this is a compiler-generated artifact copied from `artifacts/`.

**How it is produced:**
1. `npx hardhat compile` → writes `artifacts/contracts/RentalAgreement.sol/RentalAgreement.json`
2. `scripts/deploy.js` reads `artifact.abi` and writes `src/abi/RentalAgreement.json`

**Shape of output** (RESEARCH.md Pattern 10):
```json
[
  {
    "type": "constructor",
    "inputs": [...],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "sign",
    "inputs": [],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  ...
]
```

**Phase 4 consumption point:** `src/utils/RentalAgreementContract.js` will import this file and instantiate via `new ethers.Contract(address, abi, signer)`.

---

## Shared Patterns

### ESM Module Convention
**Source:** `server/index.js` lines 1-12 and root `package.json` line 4 (`"type": "module"`)
**Apply to:** `hardhat.config.js`, `scripts/deploy.js`, `test/RentalAgreement.test.js`

All `.js` files at repo root are ESM because `"type": "module"` is set in root `package.json`. Use `import`/`export` everywhere. Never use `require()` or `module.exports` — will throw `ReferenceError: require is not defined in ES module scope` (RESEARCH.md Pitfall 4).

### Async Error Handling
**Source:** `server/scripts/seedAdmin.js` lines 25-28
```javascript
seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
```
**Apply to:** `scripts/deploy.js` — same pattern: top-level async function, `.catch()` for unhandled errors, `process.exit(1)` on failure.

### Try/Catch Discipline
**Source:** `server/controllers/propertyController.js` — every handler wraps in `try { ... } catch (err) { next(err); }`
**Apply to:** `test/RentalAgreement.test.js` — Mocha automatically catches thrown errors in `it()` blocks, but async test functions should `await` all contract calls so Mocha can catch rejections. Do not swallow errors in tests.

### Private Variable Naming
**Source:** CLAUDE.md coding standards (mandatory across entire project)
**Apply to:** `contracts/RentalAgreement.sol` — all state variables prefixed with `_`. No exceptions.
```solidity
// All state vars — prefix with _
address private immutable _landlord;
State private _state;
uint256 private _paymentCount;
```

### No tx.origin
**Source:** CLAUDE.md — "Never use `tx.origin` for authorization"
**Apply to:** `contracts/RentalAgreement.sol` — all access checks use `msg.sender` only.
```solidity
// CORRECT:
if (msg.sender != _tenant) revert NotTenant(msg.sender);
// NEVER:
if (tx.origin != _tenant) ...
```

---

## No Analog Found

Files with no close codebase match (use RESEARCH.md patterns as the sole reference):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `contracts/RentalAgreement.sol` | contract | event-driven | No Solidity contracts exist in codebase — new domain |
| `contracts/MockUSDT.sol` | contract | — | No Solidity contracts exist in codebase — new domain |
| `src/abi/RentalAgreement.json` | abi | — | Compiler-generated artifact; no hand-authored analog |

---

## Critical Anti-Patterns (Do Not Repeat)

These are breakages confirmed in RESEARCH.md that look like they would work but do not:

| Anti-Pattern | Where It Would Appear | Correct Replacement |
|---|---|---|
| `contract.address` | `scripts/deploy.js`, `test/` fixture | `contract.target` (ethers v6) |
| `require("hardhat")` | `hardhat.config.js` | `import { defineConfig } from "hardhat/config"` |
| `Ownable()` zero-arg | `RentalAgreement.sol` | Do not inherit Ownable at all (use custom msg.sender) |
| `.to.be.reverted` | test assertions | `.to.revert(ethers)` (Hardhat 3) |
| `evm_mine` after `time.increase` | tests | Not needed — Hardhat 3 mines automatically |
| `token.transfer(to, amount)` | contract | `_usdtToken.safeTransfer(to, amount)` via SafeERC20 |
| `tx.origin` auth check | contract | `msg.sender` check only |
| `require(condition, "string")` | contract | `if (!condition) revert CustomError()` |

---

## Metadata

**Analog search scope:** `server/` (index.js, package.json, controllers/, scripts/, models/), `src/context/`, root `package.json`
**Files scanned:** 7
**Pattern extraction date:** 2026-06-20
**Primary pattern source for contracts/tests:** RESEARCH.md (no existing Solidity in codebase)
**Primary pattern source for config/scripts:** `server/index.js` (ESM) + `server/scripts/seedAdmin.js` (script pattern)
