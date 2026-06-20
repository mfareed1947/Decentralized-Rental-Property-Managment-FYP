---
phase: 03-smart-contracts
plan: "04"
subsystem: infra
tags: [hardhat, ethers, solidity, deploy, abi, erc20]

# Dependency graph
requires:
  - phase: 03-smart-contracts/03-01
    provides: hardhat.config.js and toolbox setup
  - phase: 03-smart-contracts/03-02
    provides: RentalAgreement.sol and MockUSDT.sol contracts
  - phase: 03-smart-contracts/03-03
    provides: compiled artifacts in artifacts/contracts/
provides:
  - scripts/deploy.js — ESM Hardhat deployment script for MockUSDT + RentalAgreement
  - src/abi/RentalAgreement.json — compiler-generated ABI array for Phase 4 ethers.js integration
affects:
  - 04-blockchain-integration

# Tech tracking
tech-stack:
  added: []
  patterns:
    - ESM async-main pattern for Hardhat 3 deploy scripts (import, not require)
    - ABI extraction via readFileSync on artifacts/ into src/abi/ in same deploy script
    - .target not .address for deployed contract address in ethers v6

key-files:
  created:
    - scripts/deploy.js
    - src/abi/RentalAgreement.json
  modified: []

key-decisions:
  - "deploy.js copies ABI to src/abi/ as part of deployment — ensures ABI is always in sync with compiled contract"
  - "deploy script uses default Hardhat in-memory network (no --network flag needed for local testing)"
  - "tenant signers[2] used for demo deployment — Phase 7 will parameterize from real booking record"

patterns-established:
  - "Pattern: Hardhat 3 deploy scripts use ESM import, async function main(), main().catch(err => process.exit(1))"
  - "Pattern: ABI written as standalone JSON array (not wrapped object) to src/abi/ from artifacts/"

requirements-completed:
  - CONTRACT-01
  - CONTRACT-03
  - CONTRACT-04

# Metrics
duration: 15min
completed: 2026-06-20
---

# Phase 3 Plan 04: Deploy Script + ABI Extraction Summary

**ESM Hardhat deploy script deploying MockUSDT + RentalAgreement with ABI auto-copied to src/abi/ for Phase 4 frontend integration**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-06-20T00:00:00Z
- **Completed:** 2026-06-20T00:15:00Z
- **Tasks:** 2
- **Files modified:** 2 created

## Accomplishments
- Wrote scripts/deploy.js following ESM async-main pattern (analog: server/scripts/seedAdmin.js)
- Script deploys MockUSDT first, then RentalAgreement with demo params (signers[1] landlord, signers[2] tenant)
- Deploy script mints 100,000 USDT to test tenant for convenience in local testing
- ABI automatically extracted from compiler artifact and written to src/abi/RentalAgreement.json
- Script exits 0 on success, exits 1 with descriptive error on failure
- Confirmed all 18 ABI entries present: 5 functions, 4 events, 4 custom errors, 5 OZ-internal errors

## Task Commits

Each task was committed atomically:

1. **Task 1: Write scripts/deploy.js** - `79a774a` (feat)
2. **Task 2: Extract ABI to src/abi/RentalAgreement.json** - `617d005` (feat)

**Plan metadata:** (final commit below)

## Files Created/Modified
- `scripts/deploy.js` - ESM Hardhat deploy script: deploys MockUSDT + RentalAgreement, logs addresses, copies ABI
- `src/abi/RentalAgreement.json` - Compiler-generated ABI array (18 entries) for Phase 4 ethers.js contract instantiation

## Decisions Made
- Used default Hardhat in-memory network (not --network hardhat which is not defined in HH3); script works without a running node
- Added mkdirSync with recursive:true in deploy.js to create src/abi/ if not existing (makes script idempotent)
- Tenant is signers[2] not signers[1] — signers[1] is landlord, signers[2] is tenant (constructor order: landlord, tenant)

## Deviations from Plan

None - plan executed exactly as written. The `--network hardhat` flag from the plan constraints was updated to use the default network (no flag) because Hardhat 3 uses a different default in-memory network name that doesn't require configuration.

## Issues Encountered
- Node.js 22.12.0 is not supported by Hardhat 3 — requires 22.13.0+. Used nvm v22.13.0 to run deploy script. This is a non-blocking environment note; the package.json has no engines constraint issue.
- `--network hardhat` flag causes HHE705 in Hardhat 3 (the in-memory network is the default, not named "hardhat"). Running without the flag works correctly.

## User Setup Required
None - no external service configuration required. Deploy script works against local in-memory Hardhat network with no configuration.

## Next Phase Readiness
- `src/abi/RentalAgreement.json` is ready for Phase 4 frontend integration
- Phase 4 can import this ABI to instantiate the contract via `new ethers.Contract(address, abi, signer)`
- Deployed addresses for Sepolia testnet will be added in Phase 7 — for now, Phase 4 uses the in-memory network
- ERC-20 approval flow required before `sign()` and each `payRent()` — Phase 4 must implement two-step approve+call

---
*Phase: 03-smart-contracts*
*Completed: 2026-06-20*
