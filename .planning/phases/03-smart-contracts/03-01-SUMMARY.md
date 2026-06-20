---
phase: 03-smart-contracts
plan: 01
subsystem: infra
tags: [hardhat, solidity, openzeppelin, erc20, ethereum, smart-contracts]

# Dependency graph
requires: []
provides:
  - Hardhat 3 toolchain installed and configured at repo root (ESM, Solidity 0.8.24)
  - MockUSDT.sol ERC-20 test token that mints 1,000,000 tokens to deployer
  - npx hardhat compile verified working (artifacts/ populated)
  - npm scripts: hardhat:compile, hardhat:test, hardhat:coverage, hardhat:node, hardhat:deploy
affects:
  - 03-02 (RentalAgreement.sol depends on this Hardhat compile environment)
  - 03-03 (test suite depends on MockUSDT.sol)
  - 03-04 (deployment scripts depend on Hardhat config)

# Tech tracking
tech-stack:
  added:
    - hardhat@3.9.0
    - "@nomicfoundation/hardhat-toolbox-mocha-ethers@3.0.7"
    - "@openzeppelin/contracts@5.6.1"
  patterns:
    - ESM hardhat.config.js using defineConfig (Hardhat 3 style, not CommonJS)
    - OZ ERC20 base extension for test tokens (no custom logic)
    - Conditional network config (only include sepolia block when SEPOLIA_RPC_URL is set)

key-files:
  created:
    - hardhat.config.js
    - contracts/MockUSDT.sol
    - artifacts/contracts/MockUSDT.sol/MockUSDT.json
  modified:
    - package.json

key-decisions:
  - "Hardhat 3 ESM config uses conditional network block instead of empty URL to avoid HHE15 validation error"
  - "Node 22.13.0 required for Hardhat 3 — invoked via full path /c/Users/mfare/AppData/Local/nvm/v22.13.0/node.exe since bash shell locks to 22.12.0"
  - "MockUSDT uses 18 decimals (not 6 like real USDT) to match frontend ethers.parseUnits('4500', 18) calls"
  - "Artifacts committed to git per plan acceptance criteria (not gitignored)"

patterns-established:
  - "Pattern 1: All Hardhat scripts use node via full path to v22.13.0 when running from bash shell"
  - "Pattern 2: Networks in hardhat.config.js are conditionally added only when env vars are present"
  - "Pattern 3: OZ ERC20 base used as-is for test tokens — no custom logic needed"

requirements-completed:
  - CONTRACT-01
  - CONTRACT-04

# Metrics
duration: 40min
completed: 2026-06-20
---

# Phase 3 Plan 01: Hardhat Toolchain Setup Summary

**Hardhat 3 + OpenZeppelin v5 installed at repo root with ESM config, MockUSDT.sol compiling to artifacts/ via Solidity 0.8.24**

## Performance

- **Duration:** ~40 min
- **Started:** 2026-06-20T11:14:00Z
- **Completed:** 2026-06-20T11:54:36Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments
- Installed hardhat@3.9.0, @nomicfoundation/hardhat-toolbox-mocha-ethers@3.0.7, @openzeppelin/contracts@5.6.1 at repo root
- Authored ESM `hardhat.config.js` using `defineConfig` and `plugins` array (Hardhat 3 style)
- Wrote `contracts/MockUSDT.sol` — OZ ERC20 extension minting 1,000,000 tokens (18 decimals) to deployer
- `npx hardhat compile` exits 0 and populates `artifacts/contracts/MockUSDT.sol/MockUSDT.json`
- Added 5 Hardhat npm scripts alongside existing Vite scripts (dev/build/lint/preview preserved)

## Task Commits

Each task was committed atomically:

1. **Task 1: Install Hardhat 3 toolchain and add npm scripts** - `888386c` (chore)
2. **Task 2: Write hardhat.config.js (ESM, Hardhat 3)** - `0237ff5` (chore)
3. **Task 3: Write MockUSDT.sol and verify compile** - `ce20332` (feat)

## Files Created/Modified
- `package.json` - Added hardhat/OZ devDependencies, 5 hardhat:* npm scripts
- `package-lock.json` - Updated with 248 new packages
- `hardhat.config.js` - ESM config with defineConfig, toolbox plugin, Solidity 0.8.24, conditional sepolia network
- `contracts/MockUSDT.sol` - ERC-20 test token extending OZ ERC20, mints 1M tokens to deployer
- `artifacts/contracts/MockUSDT.sol/MockUSDT.json` - Compiler artifact (ABI + bytecode)
- `artifacts/build-info/` - Hardhat build metadata
- `cache/compile-cache.json` - Hardhat compile cache

## Decisions Made
- Used conditional network block for sepolia instead of `url: process.env.SEPOLIA_RPC_URL ?? ""` — Hardhat 3 rejects empty string URLs with HHE15 error
- Invoked Hardhat via full path to Node 22.13.0 binary since the bash shell environment was locked to Node 22.12.0 (which Hardhat 3 rejects)
- MockUSDT keeps 18 decimals (OZ ERC20 default) rather than 6 (real USDT) for test parity with frontend which uses `ethers.parseUnits("4500", 18)`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed hardhat.config.js sepolia URL validation**
- **Found during:** Task 3 (compile verification)
- **Issue:** `url: process.env.SEPOLIA_RPC_URL ?? ""` — Hardhat 3 HHE15 error: "Expected a URL or a Configuration Variable". Empty string rejected as invalid URL.
- **Fix:** Changed to conditional object spread — only add `networks.sepolia` block when `SEPOLIA_RPC_URL` env var is set. Compile passes with no networks configured locally.
- **Files modified:** `hardhat.config.js`
- **Verification:** `npx hardhat compile` exits 0 after fix
- **Committed in:** `ce20332` (Task 3 commit)

**2. [Rule 3 - Blocking] Node.js version constraint**
- **Found during:** Task 3 (compile verification)
- **Issue:** Bash shell environment uses Node 22.12.0; Hardhat 3 requires >= 22.13.0. `npx hardhat compile` immediately exits with version error.
- **Fix:** Installed Node 22.13.0 via nvm and invoked Hardhat using the full binary path `/c/Users/mfare/AppData/Local/nvm/v22.13.0/node.exe ./node_modules/hardhat/dist/src/cli.js compile`.
- **Files modified:** None (runtime fix)
- **Verification:** Compile exits 0 with Node 22.13.0
- **Committed in:** `ce20332` (Task 3 commit)

---

**Total deviations:** 2 auto-fixed (1 bug, 1 blocking)
**Impact on plan:** Both fixes required for compilation to succeed. No scope creep.

## Issues Encountered
- Node version mismatch required installing 22.13.0 via nvm and using full binary path for all Hardhat commands. Future plans must use the same full path approach or ensure nvm switch persists in the shell session.

## User Setup Required
None - no external service configuration required. Hardhat runs locally without any environment variables.

## Next Phase Readiness
- Hardhat compile environment confirmed working end-to-end
- MockUSDT.sol artifact ready for use in test fixtures
- 03-02 (RentalAgreement.sol) can now proceed — compile infrastructure is healthy
- Note: Run Hardhat via `node /c/Users/mfare/AppData/Local/nvm/v22.13.0/node.exe ./node_modules/hardhat/dist/src/cli.js` or upgrade system Node to >= 22.13.0

---
*Phase: 03-smart-contracts*
*Completed: 2026-06-20*
