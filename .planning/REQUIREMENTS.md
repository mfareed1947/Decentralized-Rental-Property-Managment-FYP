# Requirements — Realtive

## v1 Requirements

### Authentication
- [ ] **AUTH-01**: User can register with email + password and select a role (guest/landlord)
- [ ] **AUTH-02**: User can log in with email + password and receive a JWT session
- [ ] **AUTH-03**: User can connect MetaMask wallet to their account
- [ ] **AUTH-04**: Session persists across page refreshes (JWT stored securely)
- [ ] **AUTH-05**: Admin account seeded or created via env credentials

### Property Listings
- [ ] **PROP-01**: Landlord can create a property listing with title, type, location, price, rent, beds, baths, area, images
- [ ] **PROP-02**: Property listings persist in MongoDB (replace all mock data)
- [ ] **PROP-03**: Guest can search properties by location keyword
- [ ] **PROP-04**: Guest can filter by price range, property type, beds
- [ ] **PROP-05**: Property images uploaded to server/cloud and served via URL
- [ ] **PROP-06**: Admin can approve or reject a landlord's listing

### Smart Contracts
- [ ] **CONTRACT-01**: RentalAgreement.sol manages terms, tenant, landlord, start/end dates, monthly rent
- [ ] **CONTRACT-02**: Contract enforces payment schedule — rent due monthly, auto-tracks overdue
- [ ] **CONTRACT-03**: Security deposit locked in escrow on contract creation, released on lease end
- [ ] **CONTRACT-04**: Guest can sign rental agreement by calling contract via MetaMask
- [ ] **CONTRACT-05**: Contract emits events for all state changes (signed, paid, terminated)

### Payments
- [ ] **PAYMENT-01**: Guest pays monthly rent by calling contract's payRent() function via MetaMask
- [ ] **PAYMENT-02**: Payment amount and timestamp recorded on-chain and mirrored to MongoDB
- [ ] **PAYMENT-03**: Landlord can withdraw their accumulated rent from the contract

### Transaction History
- [ ] **HISTORY-01**: Guest sees their full payment history (on-chain + DB)
- [ ] **HISTORY-02**: Landlord sees all incoming payments per property

### User Profiles
- [ ] **PROFILE-01**: Landlord profile shows their listings, total earnings, active leases
- [ ] **PROFILE-02**: Guest profile shows their active lease, payment history, booked properties

### Landlord Rating
- [ ] **RATING-01**: Guest can submit a star rating (1-5) + review text for a landlord after a completed rental
- [ ] **RATING-02**: Landlord's average rating displayed on property detail page and landlord management page

### Dispute Resolution
- [ ] **DISPUTE-01**: Guest or landlord can raise a dispute on an active lease with a description
- [ ] **DISPUTE-02**: Admin sees all open disputes in a dedicated management page
- [ ] **DISPUTE-03**: Admin can mark a dispute as resolved with a resolution note

### KYC Verification
- [ ] **KYC-01**: Landlord must submit KYC (national ID or document upload) before listing goes live
- [ ] **KYC-02**: Admin can approve or reject KYC submissions with a note
- [ ] **KYC-03**: Unverified landlord's listings are hidden from guest browsing

### Deployment
- [ ] **DEPLOY-01**: RentalAgreement contract deployed to Sepolia testnet
- [ ] **DEPLOY-02**: Contract address and ABI wired to frontend
- [ ] **DEPLOY-03**: Backend deployed (Railway/Render) and connected to frontend env vars

## v2 Requirements (deferred)

- Guest can leave text reviews (beyond star rating)
- Automated dispute resolution via escrow release conditions
- Multi-property lease comparison tool
- Landlord analytics (occupancy rate, revenue trends)
- Push notifications for lease events
- Mainnet deployment

## Out of Scope (v1)

- Ethereum mainnet — Sepolia only (no real funds risk)
- Mobile app — web browser only
- Fiat payment (credit card) — crypto only
- Multi-language / i18n
- AI-powered dispute resolution
- Property video tours
- In-app messaging between landlord and guest

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 — Backend & Auth | Pending |
| AUTH-02 | Phase 1 — Backend & Auth | Pending |
| AUTH-03 | Phase 1 — Backend & Auth | Pending |
| AUTH-04 | Phase 1 — Backend & Auth | Pending |
| AUTH-05 | Phase 1 — Backend & Auth | Pending |
| PROP-01 | Phase 2 — Property API | In progress (model created; controller/routes in 02-03) |
| PROP-02 | Phase 2 — Property API | In progress (model created; wiring in 02-04/05) |
| PROP-03 | Phase 2 — Property API | Pending |
| PROP-04 | Phase 2 — Property API | Pending |
| PROP-05 | Phase 2 — Property API | In progress (cloudinary config + upload middleware created; upload logic in 02-03) |
| PROP-06 | Phase 2 — Property API | Pending |
| CONTRACT-01 | Phase 3 — Smart Contracts | Pending |
| CONTRACT-02 | Phase 3 — Smart Contracts | Pending |
| CONTRACT-03 | Phase 3 — Smart Contracts | Pending |
| CONTRACT-04 | Phase 3 — Smart Contracts | Pending |
| CONTRACT-05 | Phase 3 — Smart Contracts | Pending |
| PAYMENT-01 | Phase 4 — Payments & History | Pending |
| PAYMENT-02 | Phase 4 — Payments & History | Pending |
| PAYMENT-03 | Phase 4 — Payments & History | Pending |
| HISTORY-01 | Phase 4 — Payments & History | Pending |
| HISTORY-02 | Phase 4 — Payments & History | Pending |
| PROFILE-01 | Phase 5 — Profiles & Ratings | Pending |
| PROFILE-02 | Phase 5 — Profiles & Ratings | Pending |
| RATING-01 | Phase 5 — Profiles & Ratings | Pending |
| RATING-02 | Phase 5 — Profiles & Ratings | Pending |
| DISPUTE-01 | Phase 6 — KYC & Disputes | Pending |
| DISPUTE-02 | Phase 6 — KYC & Disputes | Pending |
| DISPUTE-03 | Phase 6 — KYC & Disputes | Pending |
| KYC-01 | Phase 6 — KYC & Disputes | Pending |
| KYC-02 | Phase 6 — KYC & Disputes | Pending |
| KYC-03 | Phase 6 — KYC & Disputes | Pending |
| DEPLOY-01 | Phase 7 — Deployment | Pending |
| DEPLOY-02 | Phase 7 — Deployment | Pending |
| DEPLOY-03 | Phase 7 — Deployment | Pending |
