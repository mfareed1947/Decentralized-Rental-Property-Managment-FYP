# Roadmap — Realtive

## Overview

Starting from a complete React frontend with mock data, this roadmap builds the backend, smart contracts, and integration layer that turns the UI into a working decentralized rental platform. The core flow — browse listing, sign agreement via MetaMask, pay rent on-chain — is delivered by Phase 4. Phases 5-7 layer on user features, platform governance, and production deployment.

## Milestone 1 — v1.0

## Phases

- [x] **Phase 1: Backend & Auth** - Node.js/Express API, MongoDB, JWT auth with email/password and MetaMask wallet linking
- [x] **Phase 2: Property API** - Real property CRUD backed by MongoDB, image uploads, search/filter endpoints, admin approval flow
- [ ] **Phase 3: Smart Contracts** - RentalAgreement.sol with escrow, payment schedule, events; Hardhat test suite
- [ ] **Phase 4: Payments & History** - On-chain rent payment flow wired to frontend, payment mirroring to DB, transaction history views
- [ ] **Phase 5: Profiles & Ratings** - User profile pages populated from real data, landlord rating submission and display
- [ ] **Phase 6: KYC & Disputes** - Landlord KYC submission/approval, dispute raise/resolve workflow, admin management pages wired to real data
- [ ] **Phase 7: Deployment** - Contracts deployed to Sepolia, backend hosted, frontend env vars wired, end-to-end smoke test

## Phase Details

### Phase 1: Backend & Auth
**Goal**: Users can register, log in with email/password, and link their MetaMask wallet — sessions persist across refreshes.
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05
**Success Criteria** (what must be TRUE):
  1. A new user can register with email, password, and role selection (guest/landlord) and receive a JWT
  2. A registered user can log in and their session survives a full page refresh
  3. A logged-in user can connect their MetaMask wallet address to their account
  4. The admin account is accessible via seeded credentials from environment variables
  5. Unauthenticated requests to protected API routes return 401
**Plans**: TBD

### Phase 2: Property API
**Goal**: Landlords can create and manage real property listings stored in MongoDB, guests can search and filter them, and admins can approve or reject listings.
**Depends on**: Phase 1
**Requirements**: PROP-01, PROP-02, PROP-03, PROP-04, PROP-05, PROP-06
**Success Criteria** (what must be TRUE):
  1. A landlord can submit a property with all fields (title, type, location, rent, beds, baths, area, images) and it persists in MongoDB
  2. A guest browsing the listings page sees real properties — no mock data
  3. A guest can search by location keyword and filter by rent range, type, and beds count, returning correct results
  4. Property images upload to the server and are served back as URLs visible in the browser
  5. An admin can approve or reject a pending listing, and only approved listings appear in guest browsing
**Plans**: 5 plans
Plans:
- [x] 02-01-PLAN.md — Install multer + cloudinary packages; add Cloudinary env vars to server/.env (human checkpoint)
- [x] 02-02-PLAN.md — Create server/config/cloudinary.js, server/middleware/uploadMiddleware.js, server/models/Property.js
- [x] 02-03-PLAN.md — Create propertyController.js, propertyRoutes.js; mount router in server/index.js
- [x] 02-04-PLAN.md — Wire LandlordProperties.jsx to real API with multipart image upload CRUD
- [x] 02-05-PLAN.md — Wire PropertyListings.jsx, Home.jsx, LatestProperty.jsx, PropertyDetail.jsx, PropertiesManagement.jsx to real API
**UI hint**: yes

### Phase 3: Smart Contracts
**Goal**: The RentalAgreement smart contract is written, tested, and compiles cleanly — enforcing terms, payment schedule, deposit escrow, and emitting events for all state changes.
**Depends on**: Phase 1
**Requirements**: CONTRACT-01, CONTRACT-02, CONTRACT-03, CONTRACT-04, CONTRACT-05
**Success Criteria** (what must be TRUE):
  1. RentalAgreement.sol compiles without errors against Solidity 0.8.x
  2. A guest can call the contract's sign function via MetaMask on a local Hardhat node and the lease becomes active
  3. The security deposit is locked in the contract on signing and released back on lease end
  4. Monthly rent due dates are tracked on-chain and overdue status is queryable
  5. Every state change (signed, rent paid, terminated, deposit released) emits a corresponding event visible in Hardhat test output
**Plans**: 4 plans
Plans:
- [x] 03-01-PLAN.md — Install Hardhat 3 + OZ v5; hand-author hardhat.config.js (ESM); write MockUSDT.sol; verify compile
- [ ] 03-02-PLAN.md — Write complete RentalAgreement.sol (state machine, escrow, events, custom errors, SafeERC20)
- [ ] 03-03-PLAN.md — Write full test suite test/RentalAgreement.test.js; all tests green; coverage >90%
- [ ] 03-04-PLAN.md — Write scripts/deploy.js; extract ABI to src/abi/RentalAgreement.json for Phase 4

### Phase 4: Payments & History
**Goal**: A guest can pay monthly rent through the existing UI via MetaMask, the payment is recorded on-chain and mirrored to MongoDB, and both guest and landlord can see their full transaction history.
**Depends on**: Phase 3
**Requirements**: PAYMENT-01, PAYMENT-02, PAYMENT-03, HISTORY-01, HISTORY-02
**Success Criteria** (what must be TRUE):
  1. A guest can click "Pay Rent" in the UI, confirm the MetaMask transaction, and the payment is accepted by the contract
  2. After payment, the transaction hash, amount, and timestamp appear in MongoDB within one request cycle
  3. A landlord can call the contract's withdraw function and receive their accumulated rent to their wallet
  4. A guest's transaction history page shows all their past payments with dates and amounts — no mock data
  5. A landlord's incoming payments view shows real per-property payment records
**Plans**: TBD
**UI hint**: yes

### Phase 5: Profiles & Ratings
**Goal**: User profile pages display real data from the database, and guests can submit a star rating for a landlord after completing a rental — displayed immediately on the property detail page.
**Depends on**: Phase 4
**Requirements**: PROFILE-01, PROFILE-02, RATING-01, RATING-02
**Success Criteria** (what must be TRUE):
  1. A landlord's profile page shows their actual listings, total earnings from DB, and active lease count
  2. A guest's profile page shows their active lease, booked properties, and payment history drawn from the database
  3. A guest who has completed a rental can submit a 1-5 star rating with review text for the landlord
  4. The landlord's average star rating is visible on the property detail page and updates after a new rating is submitted
**Plans**: TBD
**UI hint**: yes

### Phase 6: KYC & Disputes
**Goal**: Landlords must pass KYC before their listings go live, and any party on an active lease can raise a dispute that admins can review and resolve — all wired to real backend data.
**Depends on**: Phase 5
**Requirements**: KYC-01, KYC-02, KYC-03, DISPUTE-01, DISPUTE-02, DISPUTE-03
**Success Criteria** (what must be TRUE):
  1. A newly registered landlord who submits their national ID/document cannot have their listing appear in guest browsing until the admin approves their KYC
  2. An admin can open the KYC management page, see pending submissions with uploaded documents, and approve or reject with a note
  3. A guest or landlord can raise a dispute on an active lease with a written description, and it appears immediately in the admin disputes queue
  4. An admin can mark a dispute as resolved with a resolution note, and the status updates for both parties
**Plans**: TBD
**UI hint**: yes

### Phase 7: Deployment
**Goal**: The full application is live — contracts on Sepolia, backend hosted on a public URL, and the frontend configured to use both — verified with an end-to-end test of the core rental flow.
**Depends on**: Phase 6
**Requirements**: DEPLOY-01, DEPLOY-02, DEPLOY-03
**Success Criteria** (what must be TRUE):
  1. RentalAgreement contract is deployed to Sepolia testnet and the address is verified on Etherscan
  2. The contract ABI and Sepolia address are wired into the frontend environment variables and the UI can interact with the live contract
  3. The Node.js backend is deployed to Railway or Render with a public URL, connected to a hosted MongoDB instance
  4. A complete end-to-end flow works on Sepolia: register, list property, sign agreement, pay rent, view history
**Plans**: TBD

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Backend & Auth | 4/4 | Complete | 2026-05-21 |
| 2. Property API | 5/5 | Complete | 2026-06-02 |
| 3. Smart Contracts | 1/4 | In Progress | - |
| 4. Payments & History | 0/TBD | Not started | - |
| 5. Profiles & Ratings | 0/TBD | Not started | - |
| 6. KYC & Disputes | 0/TBD | Not started | - |
| 7. Deployment | 0/TBD | Not started | - |
