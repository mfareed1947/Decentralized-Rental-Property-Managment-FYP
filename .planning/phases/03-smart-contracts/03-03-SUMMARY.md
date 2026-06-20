---
phase: 03-smart-contracts
plan: 03
subsystem: smart-contracts
tags: [solidity, hardhat, mocha, chai, testing, coverage, ethers-v6, erc20, loadFixture]

# Dependency graph
requires:
  - phase: 03-02
    provides: RentalAgreement.sol with complete interface, MockUSDT.sol, Hardhat 3 toolchain
provides:
  - test/RentalAgreement.test.js — 34-test Mocha/Chai suite, all passing, 97.87% line coverage
  - Verified CONTRACT-01..05 requirements via automated tests
  - Phase gate passed: >90% coverage on Statements, Branches, Functions, Lines
affects:
  - 03-04 (deploy scripts — test suite proves contract is correct before ABI is finalized)
  - 04 (frontend wiring — tests confirm exact function signatures and event shapes)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "loadFixture via networkHelpers.loadFixture(deployFixture) — one snapshot per test group"
    - "anyValue import from @nomicfoundation/hardhat-ethers-chai-matchers/withArgs (not hardhat-chai-matchers)"
    - ".to.revert(ethers) for generic reverts (Hardhat 3 — replaces deprecated .to.be.reverted)"
    - ".to.be.revertedWithCustomError(contract, 'ErrorName') for named custom errors"
    - "networkHelpers.time.increase(N) — auto-mines block, no separate evm_mine needed"
    - "contract.target not contract.address (ethers v6 — .address returns undefined)"
    - "ethers.parseUnits('4500', 18) for 18-decimal token amounts"
    - "ethers.encodeBytes32String('mongo-id-abc123') for bytes32 propertyId"
    - "BigInt literals (2n, 1n, 0n) for uint256 comparisons in ethers v6"

key-files:
  created:
    - test/RentalAgreement.test.js
  modified: []

key-decisions:
  - "anyValue imported from @nomicfoundation/hardhat-ethers-chai-matchers/withArgs (plan cited wrong package @nomicfoundation/hardhat-chai-matchers — corrected via auto-fix)"
  - "ETH rejection test uses .to.revert(ethers) not .to.be.reverted (Hardhat 3 deprecation)"
  - "anyone-can-terminate-after-expiry test uses direct await + state assertion instead of .to.not.be.reverted (avoid deprecated matcher)"
  - "All 4 events verified with .withArgs() — anyValue used for block.timestamp fields to avoid brittle time assertions"
  - "Helper functions signLease() and payOneMonth() avoid repeating approve+action pattern across 15+ tests"

requirements-completed:
  - CONTRACT-01
  - CONTRACT-02
  - CONTRACT-03
  - CONTRACT-04
  - CONTRACT-05

# Metrics
duration: 4min
completed: 2026-06-20
---

# Phase 3 Plan 03: RentalAgreement Test Suite Summary

**34-test Mocha/Chai suite for RentalAgreement.sol with 97.87% line coverage — all tests green, all five CONTRACT requirements covered, Hardhat 3 ESM patterns throughout**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-06-20T12:08:00Z
- **Completed:** 2026-06-20T12:12:00Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments
- Wrote `test/RentalAgreement.test.js` — 34 Mocha/Chai tests, all passing (0 failures)
- `npx hardhat test test/RentalAgreement.test.js` exits 0
- `npx hardhat test --coverage` reports 97.87% line / 97.62% statement coverage on RentalAgreement.sol
- Coverage gate >90% satisfied for Statements, Branches, Functions, Lines
- All six required describe blocks present: Deployment, sign(), payRent(), isRentOverdue(), terminate(), ETH rejection
- All 4 events tested with `.to.emit().withArgs()`: LeaseActivated, RentPaid, DepositReleased, LeaseTerminated
- 5 custom error assertions: NotTenant (x2), InvalidState (x3), NotAuthorized (x2)
- Time manipulation via `networkHelpers.time.increase(31 * 24 * 60 * 60)` confirms overdue logic
- Deposit math verified: contract holds exactly 2×rent after sign(), zero after terminate()

## Task Commits

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Write full test suite (RED → GREEN → verify coverage) | c70e04f | test/RentalAgreement.test.js |

## Files Created/Modified
- `test/RentalAgreement.test.js` — Full 34-test suite: deployFixture, signLease helper, payOneMonth helper, all 6 describe blocks

## Decisions Made
- `anyValue` imported from `@nomicfoundation/hardhat-ethers-chai-matchers/withArgs` (plan cited the wrong package name — auto-corrected)
- ETH rejection test uses `.to.revert(ethers)` instead of `.to.be.reverted` (Hardhat 3 deprecation)
- "anyone can terminate after expiry" test uses direct `await rental.connect(other).terminate()` plus state assertion instead of `.to.not.be.reverted` (avoid deprecated matcher entirely)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Wrong anyValue import package path**
- **Found during:** Task 1 — first test run (28 passing, 6 failing)
- **Issue:** Plan specified `import("@nomicfoundation/hardhat-chai-matchers/withArgs")` — this package does not exist in node_modules. The correct package is `@nomicfoundation/hardhat-ethers-chai-matchers/withArgs`
- **Fix:** Changed all 4 dynamic `anyValue` imports to use the correct package `@nomicfoundation/hardhat-ethers-chai-matchers/withArgs`
- **Files modified:** test/RentalAgreement.test.js
- **Verification:** Tests importing anyValue now resolve correctly and withArgs assertions pass

**2. [Rule 1 - Bug] Deprecated `.to.be.reverted` matcher**
- **Found during:** Task 1 — first test run (ETH rejection and anyone-can-terminate tests failing)
- **Issue:** `.to.be.reverted` throws `AssertionError: The .reverted matcher has been deprecated. Use .revert(ethers) instead.` in Hardhat 3. Also `.to.not.be.reverted` has the same issue
- **Fix:** Changed ETH rejection to `.to.revert(ethers)`; changed "anyone can terminate" to direct `await` + state assertion (avoids deprecated negative matcher entirely)
- **Files modified:** test/RentalAgreement.test.js
- **Verification:** All 34 tests pass after fix

---

**Total deviations:** 2 auto-fixed (both are import/API path corrections — no behavior changes to test logic)
**Impact on plan:** Zero — all test behaviors and assertions are as specified. Only the package name and deprecated API were corrected.

## Issues Encountered
None beyond the two auto-fixed deviations above. Contract compiled on first attempt and all test logic worked correctly after import path fixes.

## User Setup Required
None. Tests run against the local Hardhat network.

## Next Phase Readiness
- `test/RentalAgreement.test.js` ready and all 34 tests green
- Coverage >90% confirms CONTRACT-01..05 are fully tested
- Contract interface is verified stable — Phase 04 (deploy scripts) can proceed
- `artifacts/contracts/RentalAgreement.sol/RentalAgreement.json` ABI is confirmed correct by passing tests

## Known Stubs
None — test suite is complete with all behaviors verified.

## Threat Flags
No new network endpoints, auth paths, or schema changes introduced. Test file only — no production surface added.

## Self-Check: PASSED
- `test/RentalAgreement.test.js` exists: FOUND
- Commit c70e04f exists: FOUND (git log confirms)
- 34 tests passing: VERIFIED (npx hardhat test output above)
- Coverage >90%: VERIFIED (97.87% line, 97.62% statement)

---
*Phase: 03-smart-contracts*
*Completed: 2026-06-20*
