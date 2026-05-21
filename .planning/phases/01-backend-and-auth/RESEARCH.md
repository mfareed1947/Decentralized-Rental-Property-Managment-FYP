# Phase 1: Backend & Auth — Research

**Researched:** 2026-05-19
**Domain:** Node.js / Express / MongoDB / JWT / MetaMask wallet linking
**Confidence:** HIGH

---

## Summary

Phase 1 creates a brand-new Express + MongoDB backend (no existing server directory) and integrates it with the existing React frontend. The frontend is currently 100% mock-data-driven and wallet-only for auth. This phase adds email/password registration and login (JWT), optional MetaMask wallet address linking on an existing account, and persists the session in localStorage via the key `"authToken"`.

The codebase has been deeply analysed in `PATTERNS.md` — that file contains code that is ready to implement directly. This research document records verified facts, confidence levels, environment constraints, and the test plan the planner must use.

The single most important constraint: role strings `"guest"`, `"landlord"`, `"admin"` are hardcoded in five frontend files. The backend schema, JWT payload, and every comparison must use exactly those strings.

**Primary recommendation:** Build the backend as a separate `server/` subdirectory with its own `package.json` using ES modules (`"type": "module"`). Use MongoDB Atlas M0 (free) as the database because MongoDB is not installed locally and port 27017 is closed.

---

## Project Constraints (from CLAUDE.md)

- Functional components with hooks — frontend only
- No inline CSS — Tailwind utility classes only
- Lucide-react for icons
- React Context for global state (WalletContext is the auth store)
- ethers.js 6.16 for all Web3 interactions on the frontend
- Blockchain logic must stay in utility files, separate from UI components
- Keep component files under 300 lines
- No comments unless WHY is non-obvious
- Use meaningful variable names, avoid premature abstractions
- Single responsibility per component/module

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| AUTH-01 | Register with email, password, role (guest/landlord) | User schema with role enum; bcryptjs hash on pre-save; POST /api/auth/register |
| AUTH-02 | Login returns JWT | jwt.sign with userId + role payload; 7d expiry; POST /api/auth/login |
| AUTH-03 | Link MetaMask wallet address to account | Simple address-store approach (not SIWE — see Architecture Patterns); PUT/POST /api/auth/wallet/link behind protect middleware |
| AUTH-04 | Session persists across page refreshes | JWT stored in localStorage key "authToken" (JSON.stringify'd); WalletContext reads it on init |
| AUTH-05 | Admin seeded from env vars | seedAdmin.js script: upsert User with role "admin" from ADMIN_EMAIL / ADMIN_PASSWORD env vars |
</phase_requirements>

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| User registration / login | API / Backend | — | Credentials and hashing must never touch the client |
| JWT creation and signing | API / Backend | — | Secret key must stay server-side |
| JWT storage and persistence | Browser / Client | — | localStorage in WalletContext |
| Route guard (access control) | Browser / Client | API / Backend | Frontend PrivateRoute for UX; backend protect middleware for data security |
| MetaMask wallet address capture | Browser / Client | — | ethers.js getSigner().getAddress() runs in browser |
| Wallet address linking to account | API / Backend | — | Requires authenticated user; stored in MongoDB |
| Admin seeding | API / Backend | — | Runs at server startup or as a one-off script |
| Password hashing | API / Backend | — | bcrypt must never run in the browser |
| CORS configuration | API / Backend | — | Allows Vite origin http://localhost:5173 |

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| express | 5.2.1 | HTTP server, routing, middleware | Industry default for Node.js APIs |
| mongoose | 9.6.2 | MongoDB ODM, schema validation | Schema enforcement + pre-save hooks for hashing |
| bcryptjs | 3.0.3 | Password hashing (pure JS, no native binding) | No build tooling needed; identical API to node.bcrypt.js |
| jsonwebtoken | 9.0.3 | JWT sign and verify | Auth0-maintained; most-used JWT library for Node |
| cors | 2.8.6 | CORS middleware for Express | Official Express ecosystem package |
| dotenv | 17.4.2 | Load .env into process.env | Universal standard for Node config |

[VERIFIED: npm registry — all versions confirmed 2026-05-19]

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| morgan | 1.10.1 | HTTP request logging | Dev environment; remove or silence in production |
| helmet | 8.1.0 | Security HTTP headers | Always — even for portfolio projects |
| express-validator | 7.3.2 | Request body validation middleware | Optional — PATTERNS.md uses a lean hand-rolled validateMiddleware.js instead |

[VERIFIED: npm registry — versions confirmed 2026-05-19]

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| bcryptjs | bcrypt (native) | bcrypt is faster but requires node-gyp build tooling; bcryptjs needs nothing extra |
| jsonwebtoken | jose | jose is newer and supports Edge runtime; overkill for a Node.js-only backend |
| express | fastify | fastify is faster but express is the documented choice in CLAUDE.md project stack |
| local MongoDB | MongoDB Atlas M0 | No local MongoDB installed (port 27017 closed) — Atlas is the fallback |

**Installation (backend):**
```bash
cd server
npm init -y
npm install express mongoose bcryptjs jsonwebtoken cors dotenv morgan helmet
```

**Version verification (already done 2026-05-19):**
```bash
npm view express version        # 5.2.1
npm view mongoose version       # 9.6.2
npm view bcryptjs version       # 3.0.3
npm view jsonwebtoken version   # 9.0.3
npm view cors version           # 2.8.6
npm view dotenv version         # 17.4.2
npm view morgan version         # 1.10.1
npm view helmet version         # 8.1.0
```

---

## Architecture Patterns

### System Architecture Diagram

```
Browser (React + Vite :5173)
        |
        | fetch with Bearer token (authToken from localStorage)
        |
        v
Express API (:5000)
  [CORS] → [express.json()] → [morgan]
        |
  /api/auth/register  ─→ validateMiddleware ─→ authController.register
  /api/auth/login     ─→ validateMiddleware ─→ authController.login
  /api/auth/wallet/link ─→ protect middleware ─→ authController.linkWallet
  /api/auth/me         ─→ protect middleware ─→ authController.getMe
        |
        | Mongoose ODM
        v
  MongoDB (Atlas M0 or local)
  Collection: users { email, passwordHash, role, walletAddress, status, ... }
        |
        v
  Response: { token, user: { id, name, email, role, walletAddress } }
        |
        v
Browser: localStorage.setItem("authToken", JSON.stringify(token))
         WalletContext: setRole(data.user.role) → PrivateRoute allows access
```

### Recommended Project Structure

```
server/
├── index.js                  # Express app entry point
├── package.json              # "type":"module", scripts: start/dev/seed
├── .env                      # Secrets (never commit)
├── .env.example              # Committed template
├── config/
│   └── db.js                 # mongoose.connect() with error handling
├── models/
│   └── User.js               # Unified schema: email, passwordHash, role, walletAddress
├── controllers/
│   └── authController.js     # register, login, linkWallet, getMe
├── routes/
│   └── authRoutes.js         # POST /register, POST /login, POST /wallet/link, GET /me
├── middleware/
│   ├── authMiddleware.js     # protect (JWT verify), authorize (role check)
│   ├── errorMiddleware.js    # centralized error handler → { error: "..." }
│   └── validateMiddleware.js # request body validation
├── utils/
│   ├── generateToken.js      # jwt.sign wrapper
│   └── hashPassword.js       # bcrypt.hash / bcrypt.compare wrappers
└── scripts/
    └── seedAdmin.js          # one-off admin upsert from env vars

src/               (frontend additions)
└── utils/
    └── api.js    # fetch wrapper with Bearer token auto-injection
```

### Pattern 1: User Schema with Password Hash

```javascript
// Source: Context7 /automattic/mongoose (schema enum, validation)
// server/models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:      { type: String },           // null for wallet-only accounts
  walletAddress: { type: String, unique: true, sparse: true, lowercase: true },
  role:          { type: String, enum: ['guest', 'landlord', 'admin'], required: true },
  status:        { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' },
  kycStatus:     { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  phone:         { type: String },
  rating:        { type: Number, default: 0 },
}, { timestamps: true });

// Never expose password in any query result
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
```

**Why `sparse: true` on walletAddress:** Mongoose/MongoDB sparse indexes allow multiple documents to have a null walletAddress while still enforcing uniqueness for non-null values. Without `sparse`, the unique constraint rejects the second user with no wallet. [CITED: https://www.mongodb.com/docs/manual/core/index-sparse/]

### Pattern 2: JWT Token Generation

```javascript
// Source: Context7 /auth0/node-jsonwebtoken (sign options)
// server/utils/generateToken.js
import jwt from 'jsonwebtoken';

export const generateToken = (userId, role) =>
  jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
```

### Pattern 3: Auth Middleware (protect + authorize)

```javascript
// Source: Context7 /auth0/node-jsonwebtoken (verify), PATTERNS.md pattern map
// server/middleware/authMiddleware.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};
```

### Pattern 4: CORS Configuration

```javascript
// Source: Context7 /expressjs/cors (credentials, origin)
// server/index.js — CORS setup
import cors from 'cors';

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
```

### Pattern 5: MetaMask Wallet Linking (simple store, not SIWE)

This phase uses simple wallet address storage, not full Sign-In with Ethereum (SIWE/EIP-4361).

**Rationale:** SIWE requires the client to request a nonce from the server, sign an EIP-4361 message, then POST the signature for server-side `ecrecover` verification. This is the secure production pattern. For a portfolio project where the user is already authenticated via JWT before linking, storing the address they claim from ethers.js is acceptable. The wallet is used for contract interactions (signing transactions on-chain) — it is not used to prove identity post-Phase 1.

**If SIWE were required (it is not for this phase):** The backend would need the `siwe` npm package and a nonce store (Redis or in-memory). [CITED: https://docs.metamask.io/wallet/how-to/sign-data/siwe/]

```javascript
// source: PATTERNS.md + ethers.js 6.16 pattern
// Frontend (authPage.jsx): capture address
const provider = new ethers.BrowserProvider(window.ethereum);
await provider.send("eth_requestAccounts", []);
const signer = await provider.getSigner();
const address = await signer.getAddress();   // "0xAbC123..."

// Backend (authController.js): store it
// POST /api/auth/wallet/link  { walletAddress: "0xabc123..." }
export const linkWallet = async (req, res, next) => {
  try {
    const { walletAddress } = req.body;
    if (!walletAddress) return res.status(400).json({ error: 'walletAddress required' });
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { walletAddress: walletAddress.toLowerCase() },
      { new: true }
    );
    res.json({ walletAddress: user.walletAddress });
  } catch (err) {
    next(err);
  }
};
```

### Pattern 6: Admin Seeding at Startup

```javascript
// Source: PATTERNS.md (seedAdmin.js pattern)
// server/scripts/seedAdmin.js
import 'dotenv/config';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const seed = async () => {
  await connectDB();
  const exists = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!exists) {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password,
      role: 'admin',
      status: 'active',
    });
    console.log('Admin seeded');
  } else {
    console.log('Admin already exists');
  }
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
```

**Also call seed inline at startup in server/index.js** so the admin is always available after `npm start`, not just when someone remembers to run the script manually.

### Pattern 7: Frontend API Utility

```javascript
// Source: PATTERNS.md + Vite env var conventions
// src/utils/api.js
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => {
  const raw = localStorage.getItem('authToken');
  return raw ? JSON.parse(raw) : null;
};

const request = async (path, options = {}) => {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

export const api = {
  post:  (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  get:   (path)       => request(path, { method: 'GET' }),
  put:   (path, body) => request(path, { method: 'PUT',  body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
};
```

**Why `import.meta.env.VITE_API_URL`:** Vite strips all env vars not prefixed with `VITE_` from the browser bundle. Using any other prefix results in `undefined` at runtime. [CITED: https://vite.dev/guide/env-and-mode]

### Pattern 8: localStorage Contract for authToken

The existing WalletContext already uses `JSON.stringify` / `JSON.parse` for all three existing keys. The `authToken` key must follow the same pattern:

```
localStorage key "authToken" stores JSON.stringify(tokenString)
```

The frontend login handler stores: `localStorage.setItem("authToken", JSON.stringify(data.token))`
The api.js utility reads: `JSON.parse(localStorage.getItem("authToken"))`

This means `authToken` in localStorage is a JSON-encoded string (i.e., `"\"eyJ...\""` — double-encoded string). The API util unwraps it correctly with `JSON.parse`.

**Alternatively** (simpler and equally correct): store the raw token string without JSON.stringify, and read it with `localStorage.getItem` directly. Pick one and apply consistently. The PATTERNS.md pattern uses JSON.stringify — follow that to match the existing WalletContext convention.

### Pattern 9: Error Response Shape

Every error response from the backend must have exactly one key:

```json
{ "error": "Descriptive message here" }
```

[VERIFIED: from PATTERNS.md codebase analysis — frontend api.js reads `data.error` to construct Error objects, react-hot-toast displays `err.message`]

### Anti-Patterns to Avoid

- **Returning `{ message: "..." }` for errors:** The frontend reads `data.error` specifically. A `message` key will silently swallow errors and show "Request failed" instead.
- **Using `res.status(500).json(err)` in the error handler:** Leaks stack traces to clients. Always `err.message` only.
- **Putting JWT_SECRET in the frontend .env:** Vite exposes all `VITE_*` vars in the browser bundle. The secret must stay in `server/.env` only.
- **Using `walletAddress` without `.toLowerCase()`:** Ethereum addresses from MetaMask can be mixed-case (EIP-55 checksum). Always normalize to lowercase before storing and querying.
- **Mongoose unique index without `sparse: true` on walletAddress:** Breaks multi-user registration when wallet is not yet linked (all null values collide on the unique index).
- **Seeding admin with a blocking synchronous hash:** bcrypt.hashSync during server startup is fine for seed-only code, but use async `bcrypt.hash` in request handlers to avoid blocking the event loop.
- **ES module `.js` extension omission:** `server/package.json` must have `"type": "module"`. All imports need `.js` extensions (`import { connectDB } from './config/db.js'`). Omitting `.js` causes `ERR_MODULE_NOT_FOUND`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Password hashing | Custom crypto | bcryptjs | Timing-safe comparison, salt generation, work factor tuning |
| JWT creation/verification | Custom base64 + HMAC | jsonwebtoken | Handles exp, nbf, iat, signature verification edge cases |
| CORS headers | Manual `res.setHeader('Access-Control-...')` | cors package | Preflight handling, credentials, method allowlists |
| Request parsing | Manual `req.on('data')` | `express.json()` built-in | JSON body parsing with size limits |
| MongoDB connection pooling | Manual connection management | Mongoose (handles it) | Pool sizing, reconnect logic, connection events |

**Key insight:** The auth domain has deceptively many security edge cases (timing attacks on password compare, token replay, CORS credential leakage). Every item in this table has at least one non-obvious failure mode that the listed library handles correctly.

---

## Runtime State Inventory

Not applicable — greenfield backend. No existing runtime state to migrate.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Backend runtime | Yes | 22.12.0 | — |
| npm | Package install | Yes | 11.4.2 | — |
| MongoDB local | Database | No | — | MongoDB Atlas M0 (free) |
| Port 27017 | Local MongoDB | No | — | Atlas connection string |
| mongod CLI | DB admin | No | — | MongoDB Atlas web UI |

**Missing dependencies with no fallback:**
- None that block execution — Atlas is a viable and documented fallback for local MongoDB.

**Missing dependencies with fallback:**
- Local MongoDB (port 27017 closed, no `mongod` in PATH) → Use MongoDB Atlas free tier M0. Connection string format: `mongodb+srv://<user>:<pass>@cluster.mongodb.net/realtive?retryWrites=true&w=majority`

**Action required in Wave 0:** The planner must include a task to create a MongoDB Atlas account and cluster, and populate `MONGO_URI` in `server/.env`. This cannot be automated — it requires a human browser action.

---

## Common Pitfalls

### Pitfall 1: `sparse` Missing on walletAddress Index

**What goes wrong:** The second user to register without a wallet address gets a MongoDB duplicate key error on the `unique` index, because two `null` values violate the constraint.

**Why it happens:** MongoDB unique indexes treat `null` as a value. Without `sparse: true`, all users without a wallet compete for the single null slot.

**How to avoid:** `walletAddress: { type: String, unique: true, sparse: true, lowercase: true }` — the `sparse` option causes the index to skip documents where the field is absent or null.

**Warning signs:** `MongoServerError: E11000 duplicate key error collection: realtive.users index: walletAddress_1` on the second user registration.

### Pitfall 2: CORS Credentials with Wildcard Origin

**What goes wrong:** Setting `origin: '*'` with `credentials: true` causes browsers to block the request entirely with a CORS error, even though the server sends the headers.

**Why it happens:** The CORS spec forbids `Access-Control-Allow-Credentials: true` when `Access-Control-Allow-Origin: *`. Browsers enforce this.

**How to avoid:** Always set `origin` to the explicit frontend URL (`http://localhost:5173`) when `credentials: true`.

**Warning signs:** Browser console shows "CORS error: The value of the 'Access-Control-Allow-Origin' header must not be the wildcard '*'."

### Pitfall 3: ES Module `.js` Extension in Imports

**What goes wrong:** `import { connectDB } from './config/db'` throws `ERR_MODULE_NOT_FOUND` at runtime.

**Why it happens:** Node.js ES module resolution does not auto-append `.js`. CommonJS (`require`) did this implicitly, but `"type": "module"` changes the resolution algorithm.

**How to avoid:** All import paths in `server/` must include `.js`: `import { connectDB } from './config/db.js'`

**Warning signs:** Server crashes on startup with `Cannot find module` even though the file exists.

### Pitfall 4: JWT Secret in Frontend .env

**What goes wrong:** `VITE_JWT_SECRET=abc123` in the root `.env` exposes the secret in the browser bundle — any user can inspect it via DevTools or `view-source`.

**Why it happens:** Vite injects all `VITE_*` vars into the build artifact at bundle time.

**How to avoid:** JWT_SECRET lives in `server/.env` only. The frontend never needs it.

**Warning signs:** `VITE_JWT_SECRET` appears in the compiled JS bundle.

### Pitfall 5: Missing `nodemon` or `--watch` for Dev Restart

**What goes wrong:** Every code change requires a manual `Ctrl+C` / `node index.js` restart during development.

**Why it happens:** No file-watcher is configured.

**How to avoid:** `npm install -D nodemon` and add `"dev": "nodemon index.js"` to `server/package.json`. Alternatively, Node 18+ supports `node --watch index.js` natively. [ASSUMED — standard dev workflow; no specific version pinning needed]

### Pitfall 6: bcrypt Salt Rounds Too Low or Too High

**What goes wrong:** Rounds < 10 are fast but weak (brute-forceable). Rounds > 12 make registration/login noticeable slow (> 1s) in development.

**Why it happens:** bcrypt's work factor is exponential. 10 rounds ~= 100ms on modern hardware, which is the industry standard minimum.

**How to avoid:** Use `bcrypt.hash(password, 10)`. No magic constant — 10 is the accepted default. [CITED: https://github.com/dcodeio/bcrypt.js/blob/main/README.md]

---

## Code Examples

### Register Route Handler

```javascript
// Source: Context7 /automattic/mongoose (schema, validation) + /auth0/node-jsonwebtoken (sign)
// server/controllers/authController.js
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: passwordHash, role });
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, walletAddress: user.walletAddress ?? null },
    });
  } catch (err) {
    next(err);
  }
};
```

### Login Route Handler

```javascript
// Source: Context7 /dcodeio/bcrypt.js (compare) + /auth0/node-jsonwebtoken (sign)
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    // Note: toJSON strips password; use .select('+password') to re-include it
    if (!user || !user.password) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken(user._id, user.role);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, walletAddress: user.walletAddress ?? null },
    });
  } catch (err) {
    next(err);
  }
};
```

**Important:** Because `toJSON()` deletes the `password` field, the schema must declare it without `select: false` and instead exclude it in `toJSON`. Or alternatively, declare `password: { type: String, select: false }` and rely on `.select('+password')` in the login query. Either approach works — pick one and document it. The code above uses the `toJSON` deletion approach (simpler for the schema definition).

### Centralized Error Handler

```javascript
// Source: PATTERNS.md — mirrors { error: "..." } contract
// server/middleware/errorMiddleware.js
export const errorHandler = (err, req, res, next) => {
  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ error: `${field} already exists` });
  }
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({ error: message });
  }
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
};
```

### server/.env Template

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/realtive?retryWrites=true&w=majority
JWT_SECRET=<random 64-char hex string>
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@realtive.com
ADMIN_PASSWORD=<strong password>
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend .env (root of Realtive project)

```
VITE_API_URL=http://localhost:5000/api
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `express.Router` with require() | ES module import/export | Node 14+ with "type":"module" | All imports need `.js` extensions |
| `var bcrypt = require('bcrypt')` | `import bcrypt from 'bcryptjs'` | N/A | bcryptjs has no native build step |
| Mongoose 5.x callback API | Mongoose 8/9 Promise + async/await | Mongoose 6+ | All queries return Promises; no callbacks needed |
| `app.use(bodyParser.json())` | `app.use(express.json())` | Express 4.16+ | bodyParser is now bundled; don't install it separately |
| Separate helmet sub-packages | `helmet` monorepo | Helmet 5+ | Single package, all headers in one `app.use(helmet())` |

**Deprecated/outdated:**
- `bodyParser` (standalone): Replaced by `express.json()` built-in. Do not install separately.
- `mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })`: These options were removed in Mongoose 6. They are no-ops that cause deprecation warnings in Mongoose 8/9.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | None detected in repo — Wave 0 must establish |
| Config file | None — create `server/jest.config.js` or use Node test runner |
| Quick run command | `npm test` (backend) |
| Full suite command | `npm test` (backend) |

**Recommendation:** For a portfolio project at this scale, use Node.js built-in test runner (`node:test`) — zero dependencies, available since Node 18, and Node 22 is installed. Alternatively `jest` with `--experimental-vm-modules` for ESM support. [ASSUMED — no test framework specified in project docs]

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| AUTH-01 | POST /api/auth/register creates user, returns token | integration | `node --test server/tests/auth.test.js` | No — Wave 0 |
| AUTH-01 | Duplicate email returns 400 `{ error: "..." }` | integration | `node --test server/tests/auth.test.js` | No — Wave 0 |
| AUTH-01 | role "admin" rejected on register | integration | `node --test server/tests/auth.test.js` | No — Wave 0 |
| AUTH-02 | POST /api/auth/login returns JWT for valid credentials | integration | `node --test server/tests/auth.test.js` | No — Wave 0 |
| AUTH-02 | Wrong password returns 401 | integration | `node --test server/tests/auth.test.js` | No — Wave 0 |
| AUTH-03 | POST /api/auth/wallet/link stores address on authenticated user | integration | `node --test server/tests/auth.test.js` | No — Wave 0 |
| AUTH-03 | Unauthenticated wallet link returns 401 | integration | `node --test server/tests/auth.test.js` | No — Wave 0 |
| AUTH-04 | JWT decoded correctly by protect middleware | unit | `node --test server/tests/middleware.test.js` | No — Wave 0 |
| AUTH-05 | seedAdmin.js creates admin from env vars if not exists | integration | `node --test server/tests/seed.test.js` | No — Wave 0 |

### Sampling Rate

- **Per task commit:** `node --test server/tests/auth.test.js`
- **Per wave merge:** Full test suite
- **Phase gate:** All tests green before `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `server/tests/auth.test.js` — integration tests for AUTH-01, AUTH-02, AUTH-03
- [ ] `server/tests/middleware.test.js` — unit tests for protect middleware (AUTH-04)
- [ ] `server/tests/seed.test.js` — integration test for AUTH-05
- [ ] Test DB setup: use a separate `MONGO_URI_TEST` Atlas database or `mongodb-memory-server` for isolation

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | Yes | bcryptjs (10 rounds) + JWT |
| V3 Session Management | Yes | JWT with 7d expiry; stored in localStorage (not httpOnly cookie — accepted tradeoff for this project) |
| V4 Access Control | Yes | protect middleware + authorize middleware + role enum |
| V5 Input Validation | Yes | validateMiddleware.js for required fields and role allowlist |
| V6 Cryptography | Yes | jsonwebtoken HS256 with JWT_SECRET; bcryptjs adaptive hash |

### Known Threat Patterns for This Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL/NoSQL injection via email field | Tampering | Mongoose parameterized queries (never raw MongoDB shell with user input) |
| Brute-force login | Elevation of Privilege | bcrypt slow hash (10 rounds); consider express-rate-limit in future phase |
| JWT secret exposure | Information Disclosure | JWT_SECRET in server/.env only; never in VITE_ env vars |
| CORS credential leak | Information Disclosure | Explicit origin allowlist (not '*') with credentials: true |
| Timing attack on password compare | Information Disclosure | bcrypt.compare (constant-time) — never use `===` for password comparison |
| Privilege escalation via role claim | Elevation of Privilege | Role stored in MongoDB + JWT payload; role enum enforced by Mongoose schema |
| Wallet address spoofing | Spoofing | Acceptable for portfolio — simple storage approach documented above |

**localStorage vs httpOnly cookie:** Storing JWTs in localStorage is vulnerable to XSS attacks. For a production app, httpOnly cookies are the secure default. For this portfolio project, localStorage is acceptable and matches the constraint (`authToken` in localStorage as specified). This is a known, accepted tradeoff — document it in the codebase but do not change the approach.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | bcrypt 10 rounds is acceptable for portfolio project performance | Pitfall 6 | Higher rounds = slower login UX; lower = weaker security |
| A2 | Simple wallet address storage (not SIWE) is acceptable for AUTH-03 | Pattern 5 | If SIWE is required, significant additional backend work needed (nonce store, signature verification) |
| A3 | Node built-in test runner or jest is acceptable (no framework specified) | Validation Architecture | If a specific test framework is required, test setup changes |
| A4 | MongoDB Atlas M0 free tier is available and sufficient | Environment Availability | If Atlas is blocked or quota exceeded, local MongoDB install needed |
| A5 | nodemon for dev restart (or node --watch) | Pitfall 5 | Without file watcher, dev iteration is slow but not blocking |

---

## Open Questions (RESOLVED)

1. **SIWE for AUTH-03 or simple address storage?**
   - RESOLVED: Simple address storage chosen. User is JWT-authenticated before linking wallet. SIWE deferred to Phase 3 (contract signing already requires wallet interaction).

2. **localStorage vs httpOnly cookie for JWT?**
   - RESOLVED: localStorage as `authToken` key, JSON.stringify'd. Explicit constraint from spec. XSS tradeoff accepted and documented in plan threat model.

3. **Admin accessible via email/password or wallet-only?**
   - RESOLVED: Admin uses email/password only in Phase 1. Wallet linking for admin deferred — not needed until Phase 3 contract interactions.

---

## Sources

### Primary (HIGH confidence)
- Context7 `/auth0/node-jsonwebtoken` — jwt.sign, jwt.verify API and options
- Context7 `/automattic/mongoose` — schema definition, enum validation, pre-save middleware, connect
- Context7 `/dcodeio/bcrypt.js` — hash, compare, genSalt API
- Context7 `/expressjs/cors` — origin, credentials, methods configuration
- Context7 `/expressjs/express` — Router, app.use, middleware ordering
- npm registry (all packages, 2026-05-19) — verified current versions

### Secondary (MEDIUM confidence)
- [PATTERNS.md] — codebase pattern analysis (2026-05-19) — role strings, localStorage keys, toast pattern, file structure
- [MongoDB Atlas docs](https://www.mongodb.com/docs/atlas/driver-connection/) — Atlas connection string format
- [MetaMask SIWE docs](https://docs.metamask.io/wallet/how-to/sign-data/siwe/) — SIWE vs simple storage decision

### Tertiary (LOW confidence)
- WebSearch: "MetaMask wallet linking JWT backend simple vs SIWE" — used to confirm the two approaches exist and their tradeoffs

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all versions npm-verified on 2026-05-19
- Architecture: HIGH — derived from direct codebase analysis (PATTERNS.md) and Context7 docs
- Pitfalls: HIGH — derived from documented Mongoose/Express/CORS behaviors with official citations
- MetaMask linking approach: MEDIUM — decision to use simple storage over SIWE is a justified tradeoff, not verified against a requirements doc

**Research date:** 2026-05-19
**Valid until:** 2026-06-19 (stable libraries; check mongoose and express versions at implementation time)
