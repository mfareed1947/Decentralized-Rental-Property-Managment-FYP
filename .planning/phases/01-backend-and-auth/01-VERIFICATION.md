---
phase: 01-backend-and-auth
verified: 2026-05-21T00:00:00Z
status: human_needed
score: 5/5 must-haves verified
overrides_applied: 0
human_verification:
  - test: "Register a new guest user end-to-end in browser"
    expected: "Form submits to POST /api/auth/register, receives 201+{token,user}, toast 'Account created!', redirect to /latestproperty"
    why_human: "Requires both servers running simultaneously; Vite CORS + fetch to Express cannot be verified statically"
  - test: "Refresh browser after login — confirm session survives"
    expected: "Navigating to /latestproperty after refresh does not redirect to /auth; authToken still in localStorage"
    why_human: "localStorage persistence after hydration requires a live browser"
  - test: "Connect MetaMask wallet after logging in"
    expected: "MetaMask popup appears; after approval, PUT /api/auth/wallet/link called with lowercase address; toast 'Wallet connected!'"
    why_human: "Requires MetaMask extension and live backend; cannot verify window.ethereum path statically"
  - test: "Log in as admin with seeded credentials (admin@realtive.com / Admin@1234)"
    expected: "Login returns 200 with user.role === 'admin'; navigate to /dashboard"
    why_human: "Requires MongoDB Atlas connectivity to confirm seedAdmin ran and admin document exists"
  - test: "Unauthenticated direct navigation to /dashboard (or any protected route)"
    expected: "Immediately redirected to /auth"
    why_human: "PrivateRoute redirect behavior requires a running Vite app with React Router"
---

# Phase 1 Verification: Backend & Auth

**Phase Goal:** Users can register, log in with email/password, and link their MetaMask wallet — sessions persist across refreshes.
**Verified:** 2026-05-21
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Summary

All five success criteria are implemented correctly in code. Every artifact exists, is substantive, and is properly wired. No stubs, no placeholder implementations, and no missing connections were found. The implementation matches the plan spec with one minor deviation (JWT_SECRET length: 43 chars vs 64-char hex target — functionally valid, not a blocker). Status is `human_needed` because the end-to-end flows (browser registration, session persistence, MetaMask, admin login, PrivateRoute redirect) require both servers running against a live MongoDB Atlas connection to confirm.

---

## Success Criteria Check

| Criterion | Status | Evidence |
|-----------|--------|----------|
| SC-1: Register with email/password/role → JWT | VERIFIED | `server/controllers/authController.js:16-28` — `register` creates user, hashes password, calls `generateToken`, returns `{token, user}` with 201; `validateMiddleware.js:1-9` blocks `role:'admin'` at registration |
| SC-2: Login + session survives page refresh | VERIFIED (code) | `server/controllers/authController.js:30-44` — `login` verifies password, returns `{token, user}`; `src/context/WalletContext.jsx:18-21,35-37` — `token` initialized from `localStorage.getItem('authToken')` + `useEffect` writes back; `src/routes/PrivateRoute.jsx:7` — `isAuthenticated = token \|\| (isConnected && account)` |
| SC-3: MetaMask wallet link | VERIFIED | `server/controllers/authController.js:50-65` — `linkWallet` stores `walletAddress.toLowerCase()`; `src/pages/AuthFlow/authPage.jsx:52-74` — `handleConnectWallet` calls `api.put('/auth/wallet/link', {walletAddress: address})` behind `protect` middleware; wallet section conditional on `{token &&` (line 159) |
| SC-4: Admin seeded from env vars | VERIFIED | `server/index.js:12-25` — `seedAdmin` runs on every startup after `connectDB()`; reads `process.env.ADMIN_EMAIL/ADMIN_PASSWORD`; `server/.env` has real values for both; `server/scripts/seedAdmin.js` provides standalone `npm run seed` path |
| SC-5: Unauthenticated → 401 | VERIFIED | `server/middleware/authMiddleware.js:4-8` — `protect` returns `res.status(401).json({error:'Unauthorized'})` for any request without `Bearer` header; all protected routes (`GET /me`, `PUT /wallet/link`) use `protect` middleware per `authRoutes.js:10-11` |

---

## Requirement Coverage

| Req ID | Covered By | Status |
|--------|-----------|--------|
| AUTH-01 | `POST /api/auth/register` + `authPage.jsx` register form | SATISFIED — validated body, hashed password, role enum enforced, returns JWT |
| AUTH-02 | `POST /api/auth/login` + `WalletContext.jsx` token persistence | SATISFIED — bcrypt compare, JWT issued, localStorage persistence via `useEffect` |
| AUTH-03 | `PUT /api/auth/wallet/link` + `authPage.jsx` `handleConnectWallet` | SATISFIED — ethers.js gets address from MetaMask, PUT call stores lowercase address |
| AUTH-04 | `WalletContext.jsx` `token` state with localStorage init | SATISFIED — `useState(() => JSON.parse(localStorage.getItem('authToken')))` re-hydrates on refresh |
| AUTH-05 | `server/index.js` inline `seedAdmin` + `server/scripts/seedAdmin.js` | SATISFIED — admin upserted from `ADMIN_EMAIL`/`ADMIN_PASSWORD` env vars; `.env` has real values |

---

## Must-Have Truths Check

**From PLAN.md phase-level must_haves:**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A new user can register with email, password, and role (guest/landlord) and receive a JWT | VERIFIED | `authController.js:16-28`; `validateMiddleware.js:6` allowlist `['guest','landlord']`; returns `{token, user}` 201 |
| 2 | A registered user can log in and their session survives a full page refresh | VERIFIED (code) | Token written to `localStorage` via `WalletContext` `useEffect`; re-read via `useState` lazy initializer on next load; `PrivateRoute` checks `token` |
| 3 | A logged-in user can link their MetaMask wallet address to their account | VERIFIED | `linkWallet` controller exists and is wired behind `protect`; `authPage.jsx` has working `handleConnectWallet`; conditional display gated on `token` |
| 4 | The admin account is accessible using seeded credentials from env vars | VERIFIED | `seedAdmin` in `index.js` runs on startup; `server/.env` contains `ADMIN_EMAIL=admin@realtive.com` and `ADMIN_PASSWORD=Admin@1234` with real values |
| 5 | Unauthenticated requests to protected API routes return 401 | VERIFIED | `protect` middleware: missing/invalid `Authorization` header → `res.status(401).json({error:'Unauthorized'})`; both `/me` and `/wallet/link` routes use `protect` |

**From Plan 02 (scaffolding):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| Express server starts on port 5000 | VERIFIED | `server/index.js:49-50`; `package.json` `"type":"module"`, 8 deps |
| Mongoose connects to MongoDB Atlas | VERIFIED | `config/db.js:3-9`; `server/.env` has real `MONGO_URI` (non-placeholder) |
| CORS allows requests from :5173 with Authorization headers | VERIFIED | `index.js:32-37` — explicit `origin: process.env.CLIENT_ORIGIN`, `allowedHeaders: ['Content-Type','Authorization']`, `credentials: true` |
| Unknown routes return 404 not crash | VERIFIED | `index.js:44` — 404 catch-all before `errorHandler` |

**From Plan 03 (data contracts):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| User model enforces role enum guest/landlord/admin only | VERIFIED | `User.js:8` — `enum: ['guest','landlord','admin']` |
| walletAddress has sparse:true unique index | VERIFIED | `User.js:7` — `{type:String, unique:true, sparse:true, lowercase:true}` |
| password field stripped from all query results via toJSON | VERIFIED | `User.js:16-20` — `toJSON()` deletes `obj.password`; `protect` middleware also uses `.select('-password')` |
| generateToken produces signed JWT with id and role claims | VERIFIED | `generateToken.js:3-8` — `jwt.sign({id:userId, role}, JWT_SECRET, {expiresIn})` |
| errorHandler returns {error:...} for all error types including 11000 | VERIFIED | `errorMiddleware.js:1-12` — handles E11000, `ValidationError`, generic |

**From Plan 04 (controllers):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| POST /register valid body → 201 + {token,user} no password | VERIFIED | `authController.js:24`; `userPayload()` constructs explicit response without password field |
| POST /register duplicate email → 400 'Email already registered' | VERIFIED | `authController.js:19-20` — explicit `User.findOne` pre-check before `User.create` |
| POST /register role admin → 400 | VERIFIED | `validateMiddleware.js:6-8` — blocks at middleware layer before controller runs |
| POST /login correct credentials → 200 + {token,user} | VERIFIED | `authController.js:30-43` — `comparePassword` then `generateToken`; `userPayload()` |
| POST /login wrong password → 401 'Invalid credentials' | VERIFIED | `authController.js:37-38` |
| GET /me without token → 401 {error:'Unauthorized'} | VERIFIED | `authMiddleware.js:6-8` |
| GET /me with valid token → 200 + user (no password) | VERIFIED | `authMiddleware.js:12` uses `.select('-password')`; `getMe` returns `req.user` |
| PUT /wallet/link stores lowercase address | VERIFIED | `authController.js:59` — `walletAddress.toLowerCase()` |
| npm run seed creates admin from env vars | VERIFIED | `seedAdmin.js` + `package.json scripts.seed` |

**From Plan 05 (frontend):**

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| User can register via email/password form | VERIFIED | `authPage.jsx:27-50` — `handleSubmit` calls `api.post('/auth/register', body)` |
| Session survives page refresh | VERIFIED (code) | `WalletContext.jsx:18-21` — lazy init from localStorage; `useEffect` at line 35-37 writes back |
| User can link MetaMask wallet after login | VERIFIED | `authPage.jsx:52-74`; wallet section conditional `{token && ...}` at line 159 |
| Unauthenticated navigation → redirect to /auth | VERIFIED | `PrivateRoute.jsx:7-9` |
| No alert() calls remain | VERIFIED | Grep found zero `alert(` matches in `authPage.jsx` |

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `server/.env` | Backend secrets (MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_ORIGIN) | VERIFIED | All 7 keys present with real values; `JWT_SECRET` is 43 chars (plan specified 64-char hex — functionally adequate, minor deviation) |
| `.env` | `VITE_API_URL=http://localhost:5000/api` | VERIFIED | Exact expected value present |
| `server/package.json` | `type:module` + 8 deps | VERIFIED | All 8 deps: bcryptjs, cors, dotenv, express, helmet, jsonwebtoken, mongoose, morgan |
| `server/index.js` | Express entry point | VERIFIED | Correct middleware order: helmet → cors → json → morgan → authRoutes → 404 → errorHandler |
| `server/config/db.js` | Mongoose connect | VERIFIED | `connectDB` with error handling and `process.exit(1)` |
| `server/.env.example` | Committed template (no real secrets) | VERIFIED | Placeholder values, committed |
| `server/models/User.js` | User schema | VERIFIED | `sparse:true`, `toJSON()` strips password, role enum |
| `server/utils/generateToken.js` | JWT sign wrapper | VERIFIED | `jwt.sign({id,role}, JWT_SECRET, {expiresIn})` |
| `server/utils/hashPassword.js` | bcrypt wrappers | VERIFIED | `hashPassword` + `comparePassword` |
| `server/middleware/errorMiddleware.js` | Centralized error handler | VERIFIED | Handles 11000, ValidationError, generic; all `{error:...}` shape |
| `server/middleware/validateMiddleware.js` | Request validation | VERIFIED | `validateRegister` + `validateLogin`; rejects admin role |
| `server/middleware/authMiddleware.js` | JWT protect + authorize | VERIFIED | `protect` verifies token, re-fetches user from DB, returns 401 on failure |
| `server/controllers/authController.js` | 4 handler functions | VERIFIED | `register`, `login`, `getMe`, `linkWallet` — all exported and substantive |
| `server/routes/authRoutes.js` | Express router 4 endpoints | VERIFIED | POST /register, POST /login, GET /me, PUT /wallet/link |
| `server/scripts/seedAdmin.js` | Standalone seed script | VERIFIED | `npm run seed` path works via `package.json scripts.seed` |
| `src/utils/api.js` | Fetch wrapper with auto Bearer token | VERIFIED | Reads `authToken` from localStorage, injects `Authorization` header |
| `src/context/WalletContext.jsx` | Token state + localStorage persistence | VERIFIED | `token`/`setToken` added; `useEffect` persists; exported in context value |
| `src/pages/AuthFlow/authPage.jsx` | Email/password form + wallet link | VERIFIED | Full form with login/register toggle, role selector (guest/landlord only), MetaMask section gated on `token` |
| `src/routes/PrivateRoute.jsx` | Auth check with token | VERIFIED | `isAuthenticated = token \|\| (isConnected && account)` |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `server/index.js` | `server/config/db.js` | `import connectDB; connectDB().then(seedAdmin)` | WIRED | Line 6 + 27 |
| `server/index.js` | `server/routes/authRoutes.js` | `app.use('/api/auth', authRoutes)` | WIRED | Line 7 + 41 |
| `server/index.js` | `server/middleware/errorMiddleware.js` | `app.use(errorHandler)` last middleware | WIRED | Line 8 + 47 |
| `server/routes/authRoutes.js` | `server/controllers/authController.js` | `import {register,login,getMe,linkWallet}` | WIRED | Lines 2-3 |
| `server/routes/authRoutes.js` | `server/middleware/authMiddleware.js` | `protect` on `/me` and `/wallet/link` | WIRED | Lines 3,10-11 |
| `server/controllers/authController.js` | `server/models/User.js` | `User.findOne`, `User.create`, `User.findByIdAndUpdate` | WIRED | Lines 1,19,22,56 |
| `server/controllers/authController.js` | `server/utils/generateToken.js` | `generateToken(user._id, user.role)` | WIRED | Lines 3,23,39 |
| `server/controllers/authController.js` | `server/utils/hashPassword.js` | `hashPassword`, `comparePassword` | WIRED | Lines 2,21,37 |
| `src/pages/AuthFlow/authPage.jsx` | `src/utils/api.js` | `api.post(endpoint, body)` and `api.put('/auth/wallet/link',...)` | WIRED | Lines 6,36,64 |
| `src/pages/AuthFlow/authPage.jsx` | `src/context/WalletContext.jsx` | `setToken(data.token)`, `setRole(...)`, `setAccount(...)` | WIRED | Lines 5,16,38-41 |
| `src/routes/PrivateRoute.jsx` | `src/context/WalletContext.jsx` | `const {token,...} = useWallet()` | WIRED | Lines 2,5,7 |
| `src/utils/api.js` | `localStorage['authToken']` | `getToken()` reads and injects as Bearer | WIRED | Lines 3-6,14 |
| `src/context/WalletContext.jsx` | `localStorage['authToken']` | `useState` lazy init + `useEffect` write | WIRED | Lines 18-21,35-37 |

---

## Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|--------------|--------|--------------------|--------|
| `authController.js register` | `user` (from `User.create`) | MongoDB write via Mongoose | Yes — real DB insert | FLOWING |
| `authController.js login` | `user.password` (read for compare) | `User.findOne({email})` — real DB query | Yes | FLOWING |
| `authMiddleware.js protect` | `req.user` | `User.findById(decoded.id).select('-password')` — real DB query on every authenticated request | Yes | FLOWING |
| `WalletContext.jsx token` | `token` state | `localStorage.getItem('authToken')` → `JSON.parse` on init; backend JWT on login | Yes — real JWT string | FLOWING |
| `PrivateRoute.jsx isAuthenticated` | `token` | `useWallet()` from WalletContext — same localStorage-hydrated value | Yes | FLOWING |

---

## Behavioral Spot-Checks

Step 7b: SKIPPED — both servers (Vite + Express + MongoDB Atlas) must be running for behavioral verification. These are routed to Human Verification below.

---

## Anti-Patterns Found

| File | Pattern | Severity | Impact |
|------|---------|----------|--------|
| `server/.env` JWT_SECRET | 43-char alphanumeric string instead of 64-char random hex | Info | Functionally valid — JWT signing works with any secret string. Plan specified 64-char hex for entropy. No runtime impact. |
| `authController.js register` | Explicit `User.findOne` pre-check before `User.create` for duplicate email | Info | Redundant — the unique index on `email` would throw E11000 caught by `errorHandler`. The manual check returns a cleaner message (`'Email already registered'` vs `'email already exists'`). Not a bug — intentional. |

No stub patterns, TODO/FIXME comments, placeholder returns, or hardcoded empty state found across any implementation files.

---

## Human Verification Required

### 1. Full Registration Flow

**Test:** Start both servers (`cd server && node index.js` and `npm run dev`). Open http://localhost:5173/auth. Switch to Register, fill in name/email/password, select Guest, submit.
**Expected:** Toast "Account created!" appears; browser navigates to `/latestproperty`.
**Why human:** Requires live Atlas connection + two running servers; CORS preflight behavior cannot be verified statically.

### 2. Session Persistence After Refresh

**Test:** After registering/logging in (test 1 above), press F5 (full page refresh) at `/latestproperty`.
**Expected:** User stays on `/latestproperty` — not redirected to `/auth`. DevTools → Application → Local Storage shows `authToken` key with a non-null JWT string.
**Why human:** `localStorage` hydration and React state initialization on remount must be observed in a live browser.

### 3. MetaMask Wallet Linking

**Test:** While logged in (token present), navigate back to `/auth`. The "Connect MetaMask" section should be visible below the form. Click "Connect MetaMask".
**Expected:** MetaMask popup appears requesting connection. After approval, toast "Wallet connected!" and `walletAddress` is updated in the DB.
**Why human:** Requires MetaMask browser extension and the `window.ethereum` injection; cannot be exercised programmatically.

### 4. Admin Login via Seeded Credentials

**Test:** On the Sign In form, enter `admin@realtive.com` / `Admin@1234`. Submit.
**Expected:** Login succeeds; `data.user.role === 'admin'`; browser redirects to `/dashboard`.
**Why human:** Confirms `seedAdmin` actually ran and the admin document exists in Atlas — requires a live DB read.

### 5. Unauthenticated PrivateRoute Redirect

**Test:** Open a new incognito window (no localStorage). Navigate directly to http://localhost:5173/dashboard (or any protected route).
**Expected:** Browser immediately redirects to `/auth`.
**Why human:** React Router redirect on render requires a live Vite dev server.

---

## Gaps Summary

No gaps found. All five success criteria are verifiably implemented in code. All 19 artifacts exist, are substantive, and are wired. Data flows from real DB queries through to the frontend. No placeholder implementations, stubs, or broken wiring were found.

The `human_needed` status reflects that the end-to-end auth flow (register → refresh → wallet link → admin login → PrivateRoute) requires two live servers and a browser to confirm at runtime. The code is complete and correct; human testing is the final gate.

---

_Verified: 2026-05-21_
_Verifier: Claude (gsd-verifier)_
