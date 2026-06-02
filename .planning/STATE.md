# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-05-19)

**Core value:** A guest can browse listings, sign a rental agreement via MetaMask, and pay rent — all enforced and recorded on the Ethereum blockchain.
**Current focus:** Phase 2 — Property API (ready to execute)

## Current Position

Phase: 2 of 7 (Property API)
Plan: 4 of 5 complete
Status: Executing
Last activity: 2026-06-02 — 02-04 complete: LandlordProperties.jsx rewritten with real API CRUD (multipart upload, GET /mine, DELETE), api.js delete method added

Progress: [████░░░░░░] 33%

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

### Pending Todos

None.

### Blockers/Concerns

None.

## Deferred Items

| Category | Item | Status | Deferred At |
|----------|------|--------|-------------|
| AUTH-03 | SIWE (Sign-In with Ethereum) for wallet linking | Deferred to Phase 3 | Phase 1 |

## Session Continuity

Last session: 2026-06-02
Stopped at: Phase 2 plan 02-04 complete — LandlordProperties.jsx wired to real API, api.js delete added
Resume file: None
