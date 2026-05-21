# Phase 1: Backend & Auth — Pattern Map

**Mapped:** 2026-05-19
**Files analyzed:** 14 new backend files + 6 frontend files to modify
**Analogs found:** 14 / 14 (all from frontend codebase — no existing backend)

---

## Codebase Findings Summary

### No existing backend
There is no `server/`, `backend/`, or `api/` directory. No `fetch()`, `axios`, or `import.meta.env` calls exist anywhere in `src/`. The frontend is 100% mock-data-driven. Phase 1 creates the backend from scratch.

### No existing .env file
No `.env` or `.env.local` exists at the project root. The `.gitignore` does not reference `.env`. Both a frontend `.env` and a backend `.env` must be created.

### Roles defined in the frontend
Three roles are hardcoded in the auth flow: `guest`, `landlord`, `admin`. These are the exact role values the backend must use in its User model and JWT claims.

### Auth is wallet-only today
`authPage.jsx` uses MetaMask via `ethers.BrowserProvider` — no email/password exists. Phase 1 adds email/password + wallet-linking on top of the current wallet-only flow.

### Session stored in localStorage
`WalletContext.jsx` persists `walletAccount`, `walletConnected`, and `walletRole` in localStorage. After Phase 1, these same keys must be supplemented with a JWT token (also in localStorage) so `PrivateRoute` can validate against the backend.

### Route guard reads from WalletContext
`PrivateRoute.jsx` checks `isConnected`, `account`, and `role` from `WalletContext`. The backend's JWT payload must return `role` as one of `"guest"`, `"landlord"`, `"admin"` — matching the exact strings the frontend guard compares.

### Toast notifications are the error/success UI pattern
`react-hot-toast` is already installed and the `<Toaster>` is mounted in `App.jsx`. All backend API errors should trigger `toast.error()` on the frontend. No alert() or console-only errors.

---

## File Classification

| New File | Role | Data Flow | Closest Frontend Analog | Match Quality |
|----------|------|-----------|------------------------|---------------|
| `server/index.js` | config / entry | request-response | `src/main.jsx` | structural analog |
| `server/config/db.js` | config | request-response | `src/context/WalletContext.jsx` (provider setup) | partial |
| `server/config/env.js` | config | — | `src/constant/home.js` (constants file) | partial |
| `server/models/User.js` | model | CRUD | `src/constant/mockdata.js` — tenants/landlords shape | role-match |
| `server/controllers/authController.js` | controller | request-response | `src/pages/AuthFlow/authPage.jsx` | exact |
| `server/routes/authRoutes.js` | route | request-response | `src/routes/Routes.jsx` | exact |
| `server/middleware/authMiddleware.js` | middleware | request-response | `src/routes/PrivateRoute.jsx` | exact |
| `server/middleware/errorMiddleware.js` | middleware | request-response | error catch blocks in `authPage.jsx` | role-match |
| `server/middleware/validateMiddleware.js` | middleware | request-response | form state validation in `PropertiesManagement.jsx` | partial |
| `server/utils/generateToken.js` | utility | — | (no analog — new) | none |
| `server/utils/hashPassword.js` | utility | — | (no analog — new) | none |
| `server/scripts/seedAdmin.js` | script | batch | `src/constant/mockdata.js` (data seed shape) | partial |
| `server/package.json` | config | — | root `package.json` | structural analog |
| `server/.env` | config | — | (no analog — new) | none |
| **Frontend modifications** | | | | |
| `src/context/WalletContext.jsx` | context / store | event-driven | itself (modification) | exact |
| `src/pages/AuthFlow/authPage.jsx` | component | request-response | itself (modification) | exact |
| `src/routes/PrivateRoute.jsx` | middleware | request-response | itself (modification) | exact |
| `src/utils/api.js` *(new)* | utility | request-response | no analog — first API util | none |

---

## Pattern Assignments

### `server/index.js` (config, entry point)

**Analog:** `src/main.jsx` — both are the application bootstrap file that wires providers/middleware and starts the process.

**Structure pattern** (from `src/main.jsx` lines 1-10):
```javascript
// src/main.jsx — bootstrap structure to mirror in server/index.js
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

**Backend translation — `server/index.js` must follow this order:**
```javascript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();
connectDB();

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

app.use('/api/auth', authRoutes);

app.use(errorHandler);

app.listen(process.env.PORT || 5000);
```

---

### `server/models/User.js` (model, CRUD)

**Analog:** `src/constant/mockdata.js` — the `tenants` and `landlords` arrays define the exact shape of user data the frontend already expects.

**Data shape** from `src/constant/mockdata.js` (lines 134-213 for tenants, lines 565-670 for landlords):
```javascript
// Tenant shape (lines 135-146):
{
  id: "T001",
  name: "Ahmad Ali",
  email: "ahmad.ali@email.com",
  phone: "+92 300 1234567",
  wallet: "0x3a9f…c7d2",   // walletAddress field
  kyc: "verified",          // kycStatus: "pending"|"verified"|"rejected"
  status: "active",         // status: "active"|"inactive"
  property: "Luxury Hill Mansion",
  rent: 4500,
  joined: "2025-11-01",
  leaseEnd: "2026-11-01",
}

// Landlord shape (lines 566-578):
{
  id: "LL001",
  name: "Ahmed Raza",
  wallet: "0x3a9f…c7d2",
  email: "ahmed.raza@email.com",
  phone: "+92 300 1234567",
  properties: 2,
  status: "active",         // "active"|"blocked"
  joined: "2025-10-01",
  monthlyRevenue: 18000,
  rating: 4.7,
  verified: true,
}
```

**MongoDB User model must unify both shapes:**
```javascript
// server/models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  password:      { type: String },                          // null for wallet-only accounts
  walletAddress: { type: String, unique: true, sparse: true, lowercase: true },
  role:          { type: String, enum: ['guest', 'landlord', 'admin'], required: true },
  status:        { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' },
  kycStatus:     { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  phone:         { type: String },
  rating:        { type: Number, default: 0 },
  verified:      { type: Boolean, default: false },
}, { timestamps: true });             // createdAt replaces "joined"

export default mongoose.model('User', userSchema);
```

**Key constraint:** `role` enum values MUST be `'guest'`, `'landlord'`, `'admin'` — these are the exact strings compared in `PrivateRoute.jsx` line 11: `roles.includes(role)`.

---

### `server/controllers/authController.js` (controller, request-response)

**Analog:** `src/pages/AuthFlow/authPage.jsx` — this is the closest functional analog. Both handle authentication actions (connect/register/login) and navigate/respond based on role.

**Auth flow** from `src/pages/AuthFlow/authPage.jsx` (lines 11-40):
```javascript
// connectWallet shows the pattern: get address → set state → navigate by role
const connectWallet = async (role) => {
  setConnecting(role);
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    setAccount(address);
    setIsConnected(true);
    setRole(role);

    if (role === "admin") {
      setTimeout(() => navigate("/dashboard"), 500);
    } else if (role === "landlord") {
      setTimeout(() => navigate("/landlord/dashboard"), 500);
    } else {
      setTimeout(() => navigate("/latestproperty"), 500);
    }
  } catch (error) {
    console.error("Failed to connect wallet:", error);
    alert("Failed to connect wallet");
  } finally {
    setConnecting(null);
  }
};
```

**Backend translation — controller mirrors this role-based response logic:**
```javascript
// server/controllers/authController.js — register handler
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    // validate role is guest|landlord (not admin — admin is seeded)
    const user = await User.create({ name, email, password: await hashPassword(password), role });
    const token = generateToken(user._id, user.role);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, walletAddress: user.walletAddress }
    });
  } catch (err) {
    next(err);
  }
};

// server/controllers/authController.js — linkWallet handler
export const linkWallet = async (req, res, next) => {
  try {
    const { walletAddress } = req.body;   // address comes from ethers.getSigner().getAddress()
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { walletAddress: walletAddress.toLowerCase() },
      { new: true }
    );
    res.json({ walletAddress: user.walletAddress });
  } catch (err) {
    next(err);
  }
};
```

**Error handling pattern** from `authPage.jsx` lines 36-38 — the frontend currently uses `alert()`. Phase 1 replaces this with `toast.error()` calls triggered by API error responses. Backend must return consistent error shape:
```javascript
// Error response shape the frontend will read:
{ "error": "Email already registered" }   // 400
{ "error": "Invalid credentials" }        // 401
{ "error": "Unauthorized" }               // 401
```

---

### `server/routes/authRoutes.js` (route, request-response)

**Analog:** `src/routes/Routes.jsx` — both define path → handler mappings with optional guard wrapping.

**Route structure** from `src/routes/Routes.jsx` (lines 25-112):
```javascript
// Routes.jsx pattern: path → guard wrapper → component
<Route
  path="dashboard"
  element={
    <PrivateRoute roles={["admin"]}>
      <DashboardPage />
    </PrivateRoute>
  }
/>
```

**Backend translation:**
```javascript
// server/routes/authRoutes.js
import { Router } from 'express';
import { register, login, linkWallet, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);       // public
router.post('/login', login);             // public
router.post('/wallet/link', protect, linkWallet);  // protected — mirrors PrivateRoute guard
router.get('/me', protect, getMe);        // protected

export default router;
```

**Route prefix:** All auth routes mount at `/api/auth` in `server/index.js`. The frontend `src/utils/api.js` base URL must point to `http://localhost:5000/api`.

---

### `server/middleware/authMiddleware.js` (middleware, request-response)

**Analog:** `src/routes/PrivateRoute.jsx` — the closest analog. Both intercept a request/navigation, check auth state, and either allow through or reject.

**Guard logic** from `src/routes/PrivateRoute.jsx` (lines 4-17):
```javascript
export const PrivateRoute = ({ children, roles }) => {
  const { isConnected, account, role } = useWallet();

  if (!isConnected || !account) {
    return <Navigate to="/auth" replace />;   // → HTTP 401
  }

  if (roles && !roles.includes(role)) {
    if (role === "admin") return <Navigate to="/dashboard" replace />;
    if (role === "landlord") return <Navigate to="/landlord/dashboard" replace />;
    return <Navigate to="/latestproperty" replace />;  // → HTTP 403
  }

  return children;
};
```

**Backend translation — same two-stage check:**
```javascript
// server/middleware/authMiddleware.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });   // mirrors Navigate to="/auth"
  }
  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Role guard — mirrors PrivateRoute roles prop
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};
```

---

### `server/middleware/errorMiddleware.js` (middleware, request-response)

**Analog:** Error handling in `src/pages/AuthFlow/authPage.jsx` (lines 36-38) and `src/pages/AdminFlow/PropertiesManagement.jsx`.

**Frontend error pattern** from `authPage.jsx` lines 36-38:
```javascript
} catch (error) {
  console.error("Failed to connect wallet:", error);
  alert("Failed to connect wallet");
}
```

**Backend must produce structured errors that the frontend's `toast.error()` can consume:**
```javascript
// server/middleware/errorMiddleware.js
export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
  });
};
```

The single `error` key matches the response shape controllers use: `res.status(4xx).json({ error: '...' })`.

---

### `server/middleware/validateMiddleware.js` (middleware, request-response)

**Analog:** Form state + filtering logic in `src/pages/AdminFlow/PropertiesManagement.jsx` (lines 14-25 — formData shape).

**Frontend form shape** from `PropertiesManagement.jsx` lines 14-25:
```javascript
const [formData, setFormData] = useState({
  title: "",
  type: "",
  location: "",
  price: "",
  rent: "",
  beds: "",
  baths: "",
  area: "",
  status: "active",
  image: null,
});
```

**Backend validation for auth routes — required fields per endpoint:**
```javascript
// server/middleware/validateMiddleware.js
export const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'name, email, password, and role are required' });
  }
  if (!['guest', 'landlord'].includes(role)) {
    return res.status(400).json({ error: 'role must be guest or landlord' });
  }
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  next();
};
```

---

### `server/scripts/seedAdmin.js` (script, batch)

**Analog:** `src/constant/mockdata.js` — the seed script creates a single admin user matching the admin role that `PrivateRoute.jsx` checks for.

**Admin role** from `src/routes/Routes.jsx` line 53: `<PrivateRoute roles={["admin"]}>` and from `src/pages/AuthFlow/authPage.jsx` line 28: `if (role === "admin") navigate("/dashboard")`.

**Seed script pattern:**
```javascript
// server/scripts/seedAdmin.js
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { hashPassword } from '../utils/hashPassword.js';

dotenv.config();

const seed = async () => {
  await connectDB();
  const exists = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!exists) {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password: await hashPassword(process.env.ADMIN_PASSWORD),
      role: 'admin',           // exact string PrivateRoute checks
      status: 'active',
    });
    console.log('Admin seeded');
  }
  process.exit(0);
};

seed();
```

---

### `src/utils/api.js` (utility, request-response) — NEW FRONTEND FILE

**Analog:** No analog exists. This is the first HTTP utility in the project.

**Integration point:** `WalletContext.jsx` stores the JWT in localStorage after login. The `api.js` utility must read it from there and attach it as a Bearer token.

**localStorage keys** from `src/context/WalletContext.jsx` lines 6-17:
```javascript
const [account, setAccount] = useState(() => {
  const savedAccount = localStorage.getItem("walletAccount");
  return savedAccount ? JSON.parse(savedAccount) : null;
});
// keys: "walletAccount", "walletConnected", "walletRole"
// Phase 1 adds: "authToken"
```

**api.js pattern to build:**
```javascript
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
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  get:  (path)       => request(path, { method: 'GET' }),
  put:  (path, body) => request(path, { method: 'PUT',  body: JSON.stringify(body) }),
};
```

**Why `import.meta.env.VITE_API_URL`:** Vite only exposes env vars prefixed with `VITE_`. The frontend `.env` must use `VITE_API_URL=http://localhost:5000/api`.

---

### `src/context/WalletContext.jsx` — MODIFICATION

**Current file:** `src/context/WalletContext.jsx` lines 1-44.

**What changes:** Add `token` + `setToken` to the context, persisted under key `"authToken"` in localStorage alongside the three existing keys. No existing keys or values change — the frontend stays backward compatible with the wallet-only flow during Phase 1.

**State to add** (mirrors the existing pattern at lines 6-17):
```javascript
const [token, setToken] = useState(() => {
  const savedToken = localStorage.getItem("authToken");
  return savedToken ? JSON.parse(savedToken) : null;
});

useEffect(() => {
  localStorage.setItem("authToken", JSON.stringify(token));
}, [token]);
```

**Context value to extend** (line 32 currently):
```javascript
// Before:
value={{ account, setAccount, isConnected, setIsConnected, role, setRole }}
// After:
value={{ account, setAccount, isConnected, setIsConnected, role, setRole, token, setToken }}
```

---

### `src/pages/AuthFlow/authPage.jsx` — MODIFICATION

**Current file:** `src/pages/AuthFlow/authPage.jsx` lines 1-100.

**What changes:** Add email/password form as the primary login/register path. MetaMask wallet-linking becomes a secondary action after login. Replace `alert()` with `toast.error()`.

**Toast pattern** — already in `App.jsx` line 10:
```javascript
import { Toaster } from "react-hot-toast";
// <Toaster position="top-center" reverseOrder={false} />
```

**Error replacement pattern:**
```javascript
// Current (authPage.jsx line 36-38):
} catch (error) {
  console.error("Failed to connect wallet:", error);
  alert("Failed to connect wallet");
}

// Phase 1 replacement:
import toast from "react-hot-toast";
} catch (error) {
  toast.error(error.message || "Failed to connect wallet");
}
```

**API call pattern for the new email/password form:**
```javascript
import { api } from "../../utils/api";
import toast from "react-hot-toast";

const handleEmailAuth = async (formData) => {
  try {
    const data = await api.post('/auth/login', { email: formData.email, password: formData.password });
    setToken(data.token);
    setAccount(data.user.walletAddress || null);
    setIsConnected(true);
    setRole(data.user.role);   // "guest"|"landlord"|"admin" — exact PrivateRoute values
    navigate(roleHome(data.user.role));
  } catch (err) {
    toast.error(err.message);
  }
};
```

---

### `src/routes/PrivateRoute.jsx` — MODIFICATION

**Current file:** `src/routes/PrivateRoute.jsx` lines 1-18.

**What changes:** Add token check alongside the existing `isConnected` check. A user is considered authenticated if they have EITHER a valid token (email/password login) OR an active wallet connection. Both must redirect to `/auth` when absent.

**Current guard** (lines 4-17):
```javascript
export const PrivateRoute = ({ children, roles }) => {
  const { isConnected, account, role } = useWallet();

  if (!isConnected || !account) {
    return <Navigate to="/auth" replace />;
  }
  if (roles && !roles.includes(role)) { ... }
  return children;
};
```

**Phase 1 modification — add token to the auth check:**
```javascript
export const PrivateRoute = ({ children, roles }) => {
  const { isConnected, account, role, token } = useWallet();

  const isAuthenticated = token || (isConnected && account);
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (roles && !roles.includes(role)) {
    if (role === "admin") return <Navigate to="/dashboard" replace />;
    if (role === "landlord") return <Navigate to="/landlord/dashboard" replace />;
    return <Navigate to="/latestproperty" replace />;
  }

  return children;
};
```

---

## Shared Patterns

### Role strings — apply everywhere
**Source:** `src/pages/AuthFlow/authPage.jsx` lines 43-59 and `src/routes/Routes.jsx` lines 51-107

The three role values are used in 5 files. They must be identical in the backend JWT payload, MongoDB enum, and frontend checks:
```javascript
// Exact strings — do not alter casing or spelling
"guest"     // browses properties, books, pays rent
"landlord"  // lists properties, manages tenants
"admin"     // full platform control
```

Role-to-redirect map from `authPage.jsx` lines 28-34 and `PublicRoute.jsx` lines 7-11:
```javascript
"admin"    → "/dashboard"
"landlord" → "/landlord/dashboard"
"guest"    → "/latestproperty"
```

### localStorage key conventions — apply to all auth state
**Source:** `src/context/WalletContext.jsx` lines 6-29

Existing keys that must not change:
```
"walletAccount"   → wallet address string (or null)
"walletConnected" → boolean
"walletRole"      → role string
```

New key added in Phase 1:
```
"authToken"       → JWT string (or null)
```

All values are JSON-stringified (via `JSON.stringify`) and read back with `JSON.parse` — follow this same pattern for `authToken`.

### Toast error/success — apply to all frontend API calls
**Source:** `src/App.jsx` lines 10-11 — `<Toaster>` is already mounted

```javascript
import toast from "react-hot-toast";

toast.error("Error message");    // red — for API errors and catch blocks
toast.success("Success message"); // green — for register/login/link success
```

Replace every `alert()` in `authPage.jsx` with `toast.error()`.

### Vite env var naming — apply to all frontend env references
**Source:** `vite.config.js` and `package.json` — no existing env vars found

All frontend env vars must be prefixed `VITE_`:
```
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=   (used in later phases)
```

Backend env vars (in `server/.env`, not exposed to Vite):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/realtive
JWT_SECRET=<random 32+ char string>
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@realtive.com
ADMIN_PASSWORD=<strong password>
CLIENT_ORIGIN=http://localhost:5173
```

### Import path conventions — apply to all new files
**Source:** Project-wide pattern across all `src/` files

Frontend imports use relative paths — no path aliases (`@/`) exist in `vite.config.js`. Backend imports must use `.js` extensions (required for ES modules since `package.json` has `"type": "module"`).

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `server/utils/generateToken.js` | utility | — | No token generation exists anywhere in codebase |
| `server/utils/hashPassword.js` | utility | — | No password hashing exists (wallet-only auth currently) |
| `server/.env` | config | — | No env files anywhere in project |

These three files have no analog. Implement using standard Node.js patterns:
- `generateToken.js`: `jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN })`
- `hashPassword.js`: `bcrypt.hash(password, 10)` / `bcrypt.compare(plain, hash)`
- `.env`: See env var list in Shared Patterns above

---

## Backend Directory Structure

```
server/
├── index.js                    # Express app entry — mirrors src/main.jsx
├── package.json                # Separate Node.js project ("type":"module")
├── .env                        # Backend secrets (never committed)
├── config/
│   ├── db.js                   # Mongoose connect
│   └── env.js                  # Optional env validation
├── models/
│   └── User.js                 # Unified guest/landlord/admin schema
├── controllers/
│   └── authController.js       # register, login, linkWallet, getMe
├── routes/
│   └── authRoutes.js           # POST /register, POST /login, POST /wallet/link, GET /me
├── middleware/
│   ├── authMiddleware.js       # protect (JWT verify) + authorize (role check)
│   ├── errorMiddleware.js      # centralized error handler
│   └── validateMiddleware.js   # request body validation
├── utils/
│   ├── generateToken.js        # jwt.sign wrapper
│   └── hashPassword.js         # bcrypt wrapper
└── scripts/
    └── seedAdmin.js            # One-time admin seeder
```

Frontend additions:
```
src/
├── utils/
│   └── api.js                  # fetch wrapper with Bearer token injection
└── context/
    └── WalletContext.jsx       # +token, +setToken (modification)
```

---

## Metadata

**Analog search scope:** `src/pages/AuthFlow/`, `src/routes/`, `src/context/`, `src/constant/`, `src/Layouts/`, `src/App.jsx`, `src/main.jsx`
**Files scanned:** 14 frontend source files read in full
**Backend directories checked:** No `server/`, `backend/`, or `api/` directory exists
**Env files checked:** No `.env` files found at any depth
**API call scan:** Zero `fetch()`, `axios`, or `import.meta.env` references found in all of `src/`
**Pattern extraction date:** 2026-05-19
