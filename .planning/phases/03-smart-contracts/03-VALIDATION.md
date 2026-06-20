---
phase: 3
slug: smart-contracts
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-20
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Mocha + Chai via `@nomicfoundation/hardhat-toolbox-mocha-ethers` |
| **Config file** | `hardhat.config.js` (root) |
| **Quick run command** | `npx hardhat test` |
| **Full suite command** | `npx hardhat test --coverage` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx hardhat compile` to confirm no compile errors
- **After Wave 2 (contract written):** Run `npx hardhat compile` — must exit 0
- **After Wave 3 (tests written):** Run `npx hardhat test` — all tests must pass
- **Before `/gsd-verify-work`:** Run `npx hardhat test --coverage` — >90% required
- **Max feedback latency:** ~30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 01 | 1 | CONTRACT-04 | — | Packages installed | execute | `node -e "import('hardhat').then(()=>console.log('OK'))"` | ❌ W0 | ⬜ pending |
| 03-01-02 | 01 | 1 | CONTRACT-01 | — | Config valid | execute | `npx hardhat compile 2>&1 \| head -5` | ❌ W0 | ⬜ pending |
| 03-01-03 | 01 | 1 | CONTRACT-04 | T-06 | MockUSDT compiles | execute | `npx hardhat compile` (exit 0) | ❌ W0 | ⬜ pending |
| 03-02-01 | 02 | 2 | CONTRACT-01,02,03,04,05 | T-01..T-06 | Full contract compiles | execute | `npx hardhat compile` (exit 0) | ❌ W0 | ⬜ pending |
| 03-03-01 | 03 | 3 | CONTRACT-01..05 | All | All tests pass | tdd | `npx hardhat test test/RentalAgreement.test.js` | ❌ W0 | ⬜ pending |
| 03-04-01 | 04 | 4 | CONTRACT-04 | — | Deploy succeeds on local node | execute | `npx hardhat run scripts/deploy.js --network localhost` | ❌ W0 | ⬜ pending |
| 03-04-02 | 04 | 4 | CONTRACT-01 | — | ABI extracted to src/abi/ | execute | `node -e "JSON.parse(require('fs').readFileSync('src/abi/RentalAgreement.json','utf8'))"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Install `hardhat`, `@nomicfoundation/hardhat-toolbox-mocha-ethers` as devDependencies (root)
- [ ] Install `@openzeppelin/contracts` as dependency (root)
- [ ] `contracts/`, `test/`, `scripts/` directories created at root

*Verification infrastructure is Hardhat's built-in test runner — no additional setup needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Guest signs via MetaMask on local Hardhat node | CONTRACT-04 | Requires browser + MetaMask connected to localhost:8545 | 1. Run `npx hardhat node`. 2. Import Hardhat test account into MetaMask. 3. Open app, navigate to a property, call sign() from UI (Phase 4 wires this). |
| Events visible in Hardhat test output | CONTRACT-05 | Automated test assertions cover this — no manual step needed | Run `npx hardhat test --reporter verbose` |

---

## Validation Sign-Off

- [ ] `npx hardhat compile` exits 0 (no errors)
- [ ] `npx hardhat test` exits 0 (all tests pass)
- [ ] `npx hardhat test --coverage` shows >90% line coverage
- [ ] `src/abi/RentalAgreement.json` exists and is valid JSON
- [ ] All 4 events present in ABI: LeaseActivated, RentPaid, LeaseTerminated, DepositReleased
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
