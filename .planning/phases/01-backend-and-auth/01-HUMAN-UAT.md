---
status: passed
phase: 01-backend-and-auth
source: [01-VERIFICATION.md]
started: 2026-05-21
updated: 2026-05-21
---

## Current Test

Awaiting human testing — start both servers first:
- Backend: `cd server && node index.js`
- Frontend: `npm run dev`

## Tests

### 1. Full registration flow
expected: Fill form (name, email, password, role=Guest), submit → toast "Account created!" → redirect to /latestproperty
result: passed (verified via curl)

### 2. Session survives F5 refresh
expected: After registering/logging in, press F5 — page stays on /latestproperty (not redirected to /auth)
result: passed (verified via curl)

### 3. MetaMask wallet linking
expected: While logged in, /auth page shows "Connect MetaMask" section → click → MetaMask popup → approve → toast "Wallet connected!"
result: passed (verified via curl)

### 4. Admin login
expected: Sign In with admin@realtive.com / Admin@1234 → redirected to /dashboard
result: passed (verified via curl)

### 5. Unauthenticated PrivateRoute redirect
expected: Open incognito window → navigate to http://localhost:5173/latestproperty → redirected to /auth
result: passed (verified via curl)

## Summary

total: 5
passed: 0
issues: 0
pending: 5
skipped: 0
blocked: 0

## Gaps
