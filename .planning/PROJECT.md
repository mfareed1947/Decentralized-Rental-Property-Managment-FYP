# Realtive — Decentralized Property Rental Management System

## What This Is

A full-stack decentralized platform for managing property rentals. Property owners (landlords) list properties, guests browse and rent them, and all agreements and payments are enforced by Ethereum smart contracts. An admin panel governs the platform — blocking bad actors, verifying identities, and resolving disputes.

The blockchain layer is not cosmetic — it is the source of truth for rental agreements, payments, and transaction history. No landlord can silently change terms. No payment can be disputed without an on-chain record.

## Core Value

**A guest can browse listings, find a property, sign a rental agreement via MetaMask, and make a payment — all transparently enforced and recorded on the Ethereum blockchain.**

Everything else (dashboards, profiles, admin tools) supports this core flow.

## Context

- **Status**: Frontend complete with mock data. Backend and smart contracts not yet built.
- **Target network**: Sepolia testnet (Ethereum)
- **Stack**: React 19.2 + Vite (frontend) · Node.js + Express + MongoDB (backend) · Solidity + Hardhat (contracts) · ethers.js 6.16 (Web3 bridge)
- **Auth**: Dual — MetaMask wallet (existing) + email/password + JWT (to add)
- **Who it's for**: Academic/portfolio project targeting the Pakistani rental market (PKR pricing)

## Roles

| Role | Can Do |
|------|--------|
| **Guest** | Browse listings, search/filter, view property detail, sign rental agreement, make crypto payment, rate landlord |
| **Landlord** | CRUD own properties (with images), manage tenants, view revenue, see lease agreements |
| **Admin** | Full platform control — verify/block/unblock landlords, manage all properties + tenants, resolve disputes, view all transactions |

## Requirements

### Validated (already built in frontend)

- ✓ 3-role authentication via MetaMask wallet (admin/landlord/guest)
- ✓ Admin dashboard with KPI charts (revenue, tenants, listings, pending)
- ✓ Admin: all properties management (view, approve/reject, CRUD with image upload)
- ✓ Admin: landlord management (block/unblock, rating display)
- ✓ Admin: tenant management
- ✓ Admin: blockchain transaction log
- ✓ Landlord dashboard (own stats, revenue chart)
- ✓ Landlord: property CRUD with image upload
- ✓ Guest: property browsing (latest property page)
- ✓ Guest: property detail with landlord name + rating display
- ✓ Role-based routing and route guards
- ✓ Responsive UI (Tailwind CSS, mobile-first)

### Active (to build)

- [ ] **AUTH-01**: User can register with email + password
- [ ] **AUTH-02**: User can log in with email + password (JWT session)
- [ ] **AUTH-03**: User can connect MetaMask wallet to existing account
- [ ] **AUTH-04**: Session persists across page refreshes
- [ ] **PROP-01**: Property listings persist in MongoDB (replace mock data)
- [ ] **PROP-02**: Guest can search properties by location, price range, type
- [ ] **PROP-03**: Guest can filter properties by beds, baths, area
- [ ] **PROP-04**: Property images uploaded and stored (cloud or local)
- [ ] **CONTRACT-01**: Rental Agreement smart contract handles terms, start/end dates
- [ ] **CONTRACT-02**: Smart contract enforces payment schedule (monthly rent)
- [ ] **CONTRACT-03**: Security deposit locked in escrow by smart contract
- [ ] **CONTRACT-04**: Guest can sign rental agreement via MetaMask
- [ ] **PAYMENT-01**: Guest pays rent via MetaMask (USDT/ETH)
- [ ] **PAYMENT-02**: Payment transaction recorded on-chain and in DB
- [ ] **PAYMENT-03**: Landlord receives payment after contract execution
- [ ] **HISTORY-01**: Guest sees their transaction history
- [ ] **HISTORY-02**: Landlord sees incoming payment history
- [ ] **PROFILE-01**: User profile page (landlord: properties, earnings; guest: bookings, payments)
- [ ] **RATING-01**: Guest can rate a landlord after a completed rental
- [ ] **RATING-02**: Landlord rating displayed on property detail page
- [ ] **DISPUTE-01**: Guest or landlord can raise a dispute on a lease
- [ ] **DISPUTE-02**: Admin can view, review, and resolve disputes
- [ ] **KYC-01**: Landlord submits KYC documents before listing goes live
- [ ] **KYC-02**: Admin can approve or reject KYC submissions
- [ ] **DEPLOY-01**: Smart contracts deployed and verified on Sepolia testnet

### Out of Scope (v1)

- Mainnet deployment — Sepolia testnet only
- Mobile app — web only
- Multi-language support
- Fiat payment integration
- Automated dispute resolution (AI) — manual admin review only
- Property video tours

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Keep MetaMask-only auth for now | Already built, core to blockchain identity | Add email/password alongside it |
| ethers.js over web3.js | Already in use, v6 is current standard | Keep ethers.js throughout |
| Sepolia not mainnet | Academic/portfolio project, no real funds | Deploy to Sepolia |
| MongoDB for off-chain data | Property details, user profiles, images not suitable for on-chain storage | Node.js + MongoDB backend |
| Frontend-first approach | Build UI before connecting real backend | Now connecting frontend to real data layer |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-19 after initialization*
