# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-05-19)

**Core value:** A guest can browse listings, sign a rental agreement via MetaMask, and pay rent — all enforced and recorded on the Ethereum blockchain.
**Current focus:** Phase 2 — Property API (ready to execute)

## Current Position

Phase: 3 of 7 (Smart Contracts)
Plan: 4 of 4 complete
Status: Phase 3 Complete
Last activity: 2026-06-20 — 03-04 complete: ESM deploy script + ABI extraction to src/abi/RentalAgreement.json (18 entries)

Progress: [█████████████] 100%

## Performance Metrics

**Velocity:**
- Total plans completed: 4
- Average duration: ~6 minutes/plan
- Total execution time: ~25 minutes

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Backend & Auth | 4 | 25 min | 6 min |

**Recent Trend:**
- Last 5 plans: 01-02 (scaffolding), 01-03 (models), 01-04 (routes), 01-05 (frontend wiring)
- Trend: Steady

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Init: Frontend is complete with mock data — do not touch UI phases
- Init: Auth is dual (JWT email/password + MetaMask wallet linking), not either/or
- Init: Target network is Sepolia testnet, not mainnet
- Phase 1: Simple wallet address storage chosen over SIWE (user already JWT-auth'd before linking)
- Phase 1: JWT stored in localStorage as `authToken` key (JSON.stringify'd)
- Phase 1: MongoDB Atlas M0 free cluster used (no local MongoDB)
- Phase 1: `sparse: true` on walletAddress prevents E11000 for users without wallets
- Phase 2: Cloudinary (not multer-storage-cloudinary) — incompatible with cloudinary@2.x; use memoryStorage + direct upload
- Phase 2: Frontend image uploads use raw fetch() (omit Content-Type) — api.js always injects application/json which breaks multipart
- Phase 2: $text at root MongoDB filter level — cannot nest inside $or
- Phase 2: Landlord routes never copy status from req.body; status only mutated by admin approve/reject endpoints
- Phase 2: Admin PropertiesManagement fetches all statuses via status=all param (not defaulting to active)
- Phase 2: LatestProperty owns its own fetch + grid (not delegating to PropertyListings) to support independent search/filter UI
- Phase 2: PropertyListings accepts optional 'properties' prop with fallback to internal mock for Home page backward compat
- Phase 3: Hardhat 3 rejects empty string URL for networks — use conditional block (only add sepolia when SEPOLIA_RPC_URL set)
- Phase 3: Node 22.13.0 required by Hardhat 3; invoke via full path to nvm binary when bash shell is locked to 22.12.0
- Phase 3: MockUSDT uses 18 decimals (not 6) for test parity with frontend ethers.parseUnits("4500", 18) calls
- Phase 3: RentalAgreement.sol deposit = 2x rent (immutable), payRent() sends direct to landlord (not escrowed), terminate() always returns deposit to _tenant (not msg.sender)
- Phase 3: anyValue must be imported from @nomicfoundation/hardhat-ethers-chai-matchers/withArgs (not hardhat-chai-matchers — that package doesn't exist)
- Phase 3: Hardhat 3 deprecated .to.be.reverted — use .to.revert(ethers) for generic reverts
- Phase 3: Hardhat 3 deploy scripts use default in-memory network (no --network flag); --network hardhat causes HHE705
- Phase 3: Node 22.12.0 not supported by Hardhat 3; must use 22.13.0+ when running npx hardhat commands

### Pending Todos

None.

### Blockers/Concerns

None.

## Deferred Items

| Category | Item | Status | Deferred At |
|----------|------|--------|-------------|
| AUTH-03 | SIWE (Sign-In with Ethereum) for wallet linking | Deferred to Phase 3 | Phase 1 |

## Session Continuity

Last session: 2026-06-20
Stopped at: Phase 3 plan 03-04 complete — deploy script at 79a774a, ABI extracted at 617d005. Phase 3 fully complete.
Resume file: None
