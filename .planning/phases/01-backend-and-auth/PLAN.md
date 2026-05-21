---
phase: 01-backend-and-auth
plan: 01
type: execute
wave: 0
depends_on: []
files_modified:
  - server/.env
  - .env
autonomous: false
requirements: [AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05]

must_haves:
  truths:
    - "A new user can register with email, password, and role (guest/landlord) and receive a JWT"
    - "A registered user can log in and their session survives a full page refresh"
    - "A logged-in user can link their MetaMask wallet address to their account"
    - "The admin account is accessible using seeded credentials from env vars"
    - "Unauthenticated requests to protected API routes return 401"
  artifacts:
    - path: "server/.env"
      provides: "Backend secrets (MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_ORIGIN)"
    - path: ".env"
      provides: "Frontend Vite env var VITE_API_URL pointing to http://localhost:5000/api"
  key_links:
    - from: "server/index.js"
      to: "MongoDB Atlas"
      via: "MONGO_URI in server/.env"
      pattern: "MONGO_URI"
---

<objective>
Wave 0 — Human prerequisites that Claude cannot automate.

Purpose: Before any code can run, two environment files must exist with real secrets. MongoDB Atlas requires a browser-based account creation flow. The JWT secret must be a cryptographically random value the developer generates. Neither action has a CLI path available to Claude.

Output: `server/.env` and `.env` (project root) both exist and contain valid values. No code is written in this wave — it purely unblocks Waves 1-4.
</objective>

<execution_context>
This is a human-action wave. Read the steps below carefully, complete each action in your browser and terminal, then return here to proceed to Wave 1.
</execution_context>

<context>
@.planning/ROADMAP.md
@.planning/REQUIREMENTS.md
@.planning/phases/01-backend-and-auth/RESEARCH.md
</context>

<tasks>

<task type="checkpoint:human-action" gate="blocking">
  <name>Task 0-A: Create MongoDB Atlas M0 cluster and obtain MONGO_URI</name>
  <action>
    1. Go to https://cloud.mongodb.com and sign in (or create a free account).
    2. Click "Build a Database" and select the M0 Free tier.
    3. Choose any cloud provider and region (closest to you).
    4. Name the cluster "realtive" (optional but useful).
    5. Under "Security Quickstart":
       - Create a database user: username = realtive, password = generate a strong password and save it.
       - Add IP Access: click "Allow Access from Anywhere" (0.0.0.0/0) for development.
    6. Click "Connect" on the cluster, then "Drivers", then copy the connection string.
       It looks like: mongodb+srv://realtive:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
    7. Replace <password> with the actual password you created in step 5.
    8. Append the database name before the query string:
       mongodb+srv://realtive:<password>@cluster0.xxxxx.mongodb.net/realtive?retryWrites=true&w=majority
    9. Save this full URI — you will paste it as MONGO_URI in the next task.
  </action>
  <resume-signal>Type "atlas ready" when you have the MONGO_URI string copied.</resume-signal>
</task>

<task type="checkpoint:human-action" gate="blocking">
  <name>Task 0-B: Create server/.env and root .env with all required values</name>
  <action>
    Create the directory `server/` at the project root if it does not exist, then create these two files:

    FILE 1 — `server/.env` (backend secrets, never committed):
    ```
    PORT=5000
    MONGO_URI=<paste your Atlas connection string from Task 0-A>
    JWT_SECRET=<generate a 64-character random hex string — see command below>
    JWT_EXPIRES_IN=7d
    ADMIN_EMAIL=admin@realtive.com
    ADMIN_PASSWORD=<choose a strong password for the admin account>
    CLIENT_ORIGIN=http://localhost:5173
    ```

    To generate JWT_SECRET, run this in your terminal:
    ```
    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    ```
    Copy the output (64 hex characters) as the value of JWT_SECRET.

    FILE 2 — `.env` at the project root (frontend Vite env):
    ```
    VITE_API_URL=http://localhost:5000/api
    ```

    IMPORTANT — add these exact lines to `.gitignore` (neither is currently ignored):
    ```
    .env
    server/.env
    ```
    These files contain real secrets and must never be committed.

    IMPORTANT: Do not commit either file. They contain secrets.
  </action>
  <resume-signal>Type "env ready" when both files are created and saved.</resume-signal>
</task>

</tasks>

<verification>
Both files exist and are non-empty:
- `server/.env` contains PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_ORIGIN
- `.env` (project root) contains VITE_API_URL=http://localhost:5000/api
- Neither file is tracked by git (`git status` should not show them)
</verification>

<success_criteria>
- MongoDB Atlas cluster is live and accepting connections
- `server/.env` has all 7 required keys with real values (no placeholder angle-bracket strings remaining)
- `.env` has VITE_API_URL set to http://localhost:5000/api
- Both files are gitignored
</success_criteria>

<output>
No SUMMARY.md needed for this wave — it produces only env files, not code artifacts.
After completing both tasks, proceed to execute Wave 1 plans (01-02-PLAN.md and 01-03-PLAN.md).
</output>

---
---

---
phase: 01-backend-and-auth
plan: 02
type: execute
wave: 1
depends_on: [01-01-PLAN.md]
files_modified:
  - server/package.json
  - server/index.js
  - server/config/db.js
  - server/.env.example
autonomous: true
requirements: [AUTH-01, AUTH-02, AUTH-04, AUTH-05]

must_haves:
  truths:
    - "Express server starts on port 5000 without errors"
    - "Mongoose connects to MongoDB Atlas on startup"
    - "CORS allows requests from http://localhost:5173 with Authorization headers"
    - "Unknown routes do not crash the server"
  artifacts:
    - path: "server/package.json"
      provides: "Node.js project config with type:module and all backend dependencies"
    - path: "server/index.js"
      provides: "Express app entry point wiring middleware, routes, and error handler"
    - path: "server/config/db.js"
      provides: "Mongoose connect function with connection error handling"
    - path: "server/.env.example"
      provides: "Committed env template (no real secrets)"
  key_links:
    - from: "server/index.js"
      to: "server/config/db.js"
      via: "import connectDB; called before app.listen"
      pattern: "connectDB"
    - from: "server/index.js"
      to: "server/routes/authRoutes.js"
      via: "app.use('/api/auth', authRoutes)"
      pattern: "/api/auth"
---

<objective>
Wave 1a — Backend scaffolding: project init, Express entry point, and MongoDB connection.

Purpose: Creates the runnable server skeleton. All subsequent backend tasks depend on this foundation. When this plan completes the server starts, connects to Atlas, and responds (404) to any request — proving middleware stack is wired.

Output: `server/package.json`, `server/index.js`, `server/config/db.js`, `server/.env.example`
</objective>

<execution_context>
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/workflows/execute-plan.md
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/ROADMAP.md
@.planning/phases/01-backend-and-auth/RESEARCH.md
@.planning/phases/01-backend-and-auth/PATTERNS.md

<interfaces>
<!-- Contracts this plan creates, consumed by plans 01-03 and 01-04 -->

From server/config/db.js (created here):
```javascript
export const connectDB = async () => { ... }  // called in server/index.js
```

From server/index.js (created here):
```javascript
// app is NOT exported — server is self-starting
// Routes mount point: app.use('/api/auth', authRoutes)
// Error handler: app.use(errorHandler) — last middleware
// CORS origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
```

From server/package.json (created here):
```json
{
  "type": "module",
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js",
    "seed": "node scripts/seedAdmin.js"
  }
}
```
<!-- All imports in server/ MUST use .js extensions (ES module requirement) -->
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Initialize server/package.json and install all backend dependencies</name>
  <files>server/package.json</files>
  <action>
    Run these commands from the project root (the `server/` directory may need to be created first):

    ```bash
    mkdir -p server
    cd server
    npm init -y
    npm install express mongoose bcryptjs jsonwebtoken cors dotenv morgan helmet
    ```

    After install, manually edit `server/package.json` to set these fields exactly:
    - `"name": "realtive-server"`
    - `"type": "module"` — REQUIRED for ES module imports; without this, all import statements fail
    - `"main": "index.js"`
    - `"scripts"`:
      - `"start": "node index.js"`
      - `"dev": "node --watch index.js"` — Node 18+ built-in file watcher, no nodemon needed
      - `"seed": "node scripts/seedAdmin.js"`

    Do NOT add devDependencies or test scripts in this task — those come in plan 01-05.

    Final package.json must look like:
    ```json
    {
      "name": "realtive-server",
      "version": "1.0.0",
      "type": "module",
      "main": "index.js",
      "scripts": {
        "start": "node index.js",
        "dev": "node --watch index.js",
        "seed": "node scripts/seedAdmin.js"
      },
      "dependencies": {
        "bcryptjs": "...",
        "cors": "...",
        "dotenv": "...",
        "express": "...",
        "helmet": "...",
        "jsonwebtoken": "...",
        "mongoose": "...",
        "morgan": "..."
      }
    }
    ```
  </action>
  <verify>
    From project root:
    ```bash
    node -e "const p = JSON.parse(require('fs').readFileSync('server/package.json','utf8')); console.log(p.type, Object.keys(p.dependencies).sort().join(','))"
    ```
    Must print: `module bcryptjs,cors,dotenv,express,helmet,jsonwebtoken,mongoose,morgan`
  </verify>
  <done>server/package.json exists with "type":"module" and all 8 dependencies listed</done>
</task>

<task type="auto">
  <name>Task 2: Create server/config/db.js (Mongoose connect) and server/index.js (Express entry)</name>
  <files>server/config/db.js, server/index.js, server/.env.example</files>
  <action>
    Create `server/config/db.js`:
    ```javascript
    import mongoose from 'mongoose';

    export const connectDB = async () => {
      try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB connected: ${conn.connection.host}`);
      } catch (err) {
        console.error(`MongoDB connection error: ${err.message}`);
        process.exit(1);
      }
    };
    ```

    Create `server/index.js`:
    ```javascript
    import 'dotenv/config';
    import express from 'express';
    import cors from 'cors';
    import morgan from 'morgan';
    import helmet from 'helmet';
    import { connectDB } from './config/db.js';

    connectDB();

    const app = express();

    app.use(helmet());
    app.use(cors({
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    }));
    app.use(express.json());
    app.use(morgan('dev'));

    // Routes mounted here by plan 01-04 after auth module is built:
    // app.use('/api/auth', authRoutes);

    // Placeholder 404 until routes are added
    app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    ```

    IMPORTANT — middleware order is load-bearing:
    1. helmet() — security headers first
    2. cors() — must come before routes so preflight OPTIONS requests are handled
    3. express.json() — body parsing before route handlers read req.body
    4. morgan() — logging after parsing so body size is known
    5. Routes (added next plan)
    6. Error handler (added next plan) — must be LAST

    Do NOT use `origin: '*'` with `credentials: true` — this combination is rejected by all browsers. Always use the explicit CLIENT_ORIGIN string.

    Create `server/.env.example` (committed to git as a template):
    ```
    PORT=5000
    MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/realtive?retryWrites=true&w=majority
    JWT_SECRET=<64-char random hex>
    JWT_EXPIRES_IN=7d
    ADMIN_EMAIL=admin@realtive.com
    ADMIN_PASSWORD=<strong-password>
    CLIENT_ORIGIN=http://localhost:5173
    ```
  </action>
  <verify>
    From `server/` directory:
    ```bash
    node index.js
    ```
    Expected output within 3 seconds:
    - `MongoDB connected: cluster0.xxxxx.mongodb.net` (or similar Atlas host)
    - `Server running on port 5000`

    Then in a second terminal:
    ```bash
    curl http://localhost:5000/nonexistent
    ```
    Must return: `{"error":"Route not found"}` with status 404.

    Stop the server with Ctrl+C after verifying.
  </verify>
  <done>
    Server starts without errors, connects to MongoDB Atlas, and returns {"error":"Route not found"} on unknown paths.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Internet → Express server | All inbound HTTP traffic; untrusted input crosses here |
| Express → MongoDB Atlas | Outbound connection using MONGO_URI credentials |
| Browser → Express CORS | Cross-origin requests from Vite dev server on :5173 |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-01 | Information Disclosure | server/.env (MONGO_URI, JWT_SECRET) | mitigate | .gitignore server/.env; committed .env.example has no real values |
| T-01-02 | Information Disclosure | CORS wildcard | mitigate | Use explicit CLIENT_ORIGIN string, never `origin: '*'` with credentials |
| T-01-03 | Tampering | Express JSON body without size limit | accept | Default express.json() limit is 100kb; adequate for auth payloads |
| T-01-04 | Information Disclosure | Morgan logging request bodies | accept | morgan('dev') logs only method/path/status, not body content |
</threat_model>

<verification>
After completing both tasks:
1. `server/package.json` has `"type": "module"` and 8 dependencies
2. `node server/index.js` prints MongoDB connected + Server running on port 5000
3. `curl http://localhost:5000/nonexistent` returns `{"error":"Route not found"}`
4. `server/.env.example` is committed; `server/.env` is NOT tracked by git
</verification>

<success_criteria>
Express server boots, connects to MongoDB Atlas, and CORS is configured for http://localhost:5173. The server is ready to receive auth route mounts from the next plan.
</success_criteria>

<output>
After completion, create `.planning/phases/01-backend-and-auth/01-02-SUMMARY.md` using the summary template.
</output>

---
---

---
phase: 01-backend-and-auth
plan: 03
type: execute
wave: 2
depends_on: [01-01-PLAN.md, 01-02-PLAN.md]
files_modified:
  - server/models/User.js
  - server/utils/generateToken.js
  - server/utils/hashPassword.js
  - server/middleware/errorMiddleware.js
  - server/middleware/validateMiddleware.js
autonomous: true
requirements: [AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05]

must_haves:
  truths:
    - "User model enforces role enum: guest, landlord, admin only"
    - "walletAddress has sparse:true unique index — two users without wallets can coexist"
    - "password field is stripped from all query results via toJSON"
    - "generateToken produces a signed JWT with id and role claims"
    - "errorHandler returns {error:...} shape for all error types including Mongoose 11000"
  artifacts:
    - path: "server/models/User.js"
      provides: "Mongoose User schema with role enum, sparse walletAddress index"
      contains: "sparse: true"
    - path: "server/utils/generateToken.js"
      provides: "jwt.sign wrapper returning signed token string"
      exports: ["generateToken"]
    - path: "server/utils/hashPassword.js"
      provides: "bcrypt.hash and bcrypt.compare wrappers"
      exports: ["hashPassword", "comparePassword"]
    - path: "server/middleware/errorMiddleware.js"
      provides: "Centralized Express error handler producing {error:...} responses"
      exports: ["errorHandler"]
    - path: "server/middleware/validateMiddleware.js"
      provides: "validateRegister and validateLogin middleware for request body checks"
      exports: ["validateRegister", "validateLogin"]
  key_links:
    - from: "server/controllers/authController.js"
      to: "server/models/User.js"
      via: "User.findOne, User.create, User.findByIdAndUpdate"
      pattern: "User\\.(findOne|create|findById)"
    - from: "server/controllers/authController.js"
      to: "server/utils/generateToken.js"
      via: "generateToken(user._id, user.role)"
      pattern: "generateToken"
---

<objective>
Wave 1b — Core data contracts: User model, token utilities, password utilities, error middleware, and validation middleware.

Purpose: These are the shared contracts all auth controllers import. Defining them in Wave 1 (parallel with scaffolding) means Wave 2 controllers can import concrete, tested interfaces rather than discovering them at write-time.

Output: 5 files — User.js, generateToken.js, hashPassword.js, errorMiddleware.js, validateMiddleware.js
</objective>

<execution_context>
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/workflows/execute-plan.md
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/01-backend-and-auth/RESEARCH.md
@.planning/phases/01-backend-and-auth/PATTERNS.md

<interfaces>
<!-- What the Wave 2 auth controller will import from these files -->

From server/models/User.js:
```javascript
// Default export — Mongoose model
export default mongoose.model('User', userSchema);

// Schema fields available on user documents:
// user._id, user.name, user.email, user.password (stripped by toJSON)
// user.walletAddress, user.role, user.status, user.kycStatus
// user.phone, user.rating, user.verified, user.createdAt
```

From server/utils/generateToken.js:
```javascript
export const generateToken = (userId, role) => string  // signed JWT
```

From server/utils/hashPassword.js:
```javascript
export const hashPassword = (plain) => Promise<string>   // bcrypt hash
export const comparePassword = (plain, hash) => Promise<boolean>
```

From server/middleware/errorMiddleware.js:
```javascript
export const errorHandler = (err, req, res, next) => void
// Always produces: res.status(N).json({ error: "..." })
```

From server/middleware/validateMiddleware.js:
```javascript
export const validateRegister = (req, res, next) => void
// Rejects if: name|email|password|role missing, or role not in ['guest','landlord']
export const validateLogin = (req, res, next) => void
// Rejects if: email|password missing
```
</interfaces>
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Create User model, token utility, and password utility</name>
  <files>server/models/User.js, server/utils/generateToken.js, server/utils/hashPassword.js</files>
  <behavior>
    - User.create({ name, email, password: hash, role: 'guest' }) succeeds
    - User.create({ name, email, password: hash, role: 'admin' }) succeeds (admin from seed, not registration)
    - User.create({ role: 'superuser' }) throws Mongoose ValidationError (not in enum)
    - Two users with walletAddress: null can coexist (sparse index allows multiple nulls)
    - Two users with the same walletAddress throw MongoServerError E11000
    - user.toJSON() does not include password field
    - user.password is accessible via .select('+password') equivalent workaround (select from schema without select:false)
    - generateToken(id, role) returns a string beginning with 'eyJ'
    - jwt.verify(generateToken(id, role), JWT_SECRET) returns { id, role }
    - hashPassword('abc') returns string starting with '$2b$' or '$2a$'
    - comparePassword('abc', hash) returns true; comparePassword('wrong', hash) returns false
  </behavior>
  <action>
    Create `server/models/User.js`:
    ```javascript
    import mongoose from 'mongoose';

    const userSchema = new mongoose.Schema({
      name:          { type: String, required: true, trim: true },
      email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
      password:      { type: String },
      walletAddress: { type: String, unique: true, sparse: true, lowercase: true },
      role:          { type: String, enum: ['guest', 'landlord', 'admin'], required: true },
      status:        { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' },
      kycStatus:     { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
      phone:         { type: String },
      rating:        { type: Number, default: 0 },
      verified:      { type: Boolean, default: false },
    }, { timestamps: true });

    userSchema.methods.toJSON = function () {
      const obj = this.toObject();
      delete obj.password;
      return obj;
    };

    export default mongoose.model('User', userSchema);
    ```

    CRITICAL — `sparse: true` on walletAddress:
    Without it, the second user registered without a wallet fails with E11000 because MongoDB treats two `null` values as duplicates on a unique index. `sparse: true` tells the index to skip documents where the field is null or absent.

    The `password` field has no `select: false`. Instead, `toJSON()` deletes it from serialized output. This means:
    - `User.findOne({ email })` returns a document where `user.password` IS accessible in code
    - JSON responses (res.json(user)) automatically strip it via toJSON
    - The login controller reads `user.password` directly without `.select('+password')` needed

    Create `server/utils/generateToken.js`:
    ```javascript
    import jwt from 'jsonwebtoken';

    export const generateToken = (userId, role) =>
      jwt.sign(
        { id: userId, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );
    ```

    Create `server/utils/hashPassword.js`:
    ```javascript
    import bcrypt from 'bcryptjs';

    export const hashPassword = (plain) => bcrypt.hash(plain, 10);

    export const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);
    ```

    Salt rounds = 10. This is the industry-accepted minimum. Lower rounds reduce security; higher rounds above 12 make registration/login perceptibly slow in development.
  </action>
  <verify>
    ```bash
    cd server
    node -e "
    import('./utils/generateToken.js').then(({ generateToken }) => {
      const tok = generateToken('abc123', 'guest');
      console.log('token starts with eyJ:', tok.startsWith('eyJ'));
    });
    "
    ```
    Must print: `token starts with eyJ: true`

    ```bash
    node -e "
    import('./utils/hashPassword.js').then(async ({ hashPassword, comparePassword }) => {
      const h = await hashPassword('test123');
      const ok = await comparePassword('test123', h);
      const bad = await comparePassword('wrong', h);
      console.log('hash starts with dollar:', h.startsWith('\$2'));
      console.log('correct password matches:', ok);
      console.log('wrong password does not match:', !bad);
    });
    "
    ```
    Must print three `true` lines.
  </verify>
  <done>
    All three files exist. generateToken returns a JWT string. hashPassword/comparePassword work correctly. User schema has sparse walletAddress and toJSON strips password.
  </done>
</task>

<task type="auto">
  <name>Task 2: Create errorMiddleware.js and validateMiddleware.js</name>
  <files>server/middleware/errorMiddleware.js, server/middleware/validateMiddleware.js</files>
  <action>
    Create `server/middleware/errorMiddleware.js`:
    ```javascript
    export const errorHandler = (err, req, res, next) => {
      // Mongoose duplicate key error
      if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(400).json({ error: `${field} already exists` });
      }
      // Mongoose schema validation error
      if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(e => e.message).join(', ');
        return res.status(400).json({ error: message });
      }
      const status = err.statusCode || 500;
      // Never send err directly — it can include stack traces
      res.status(status).json({ error: err.message || 'Internal server error' });
    };
    ```

    The response shape `{ "error": "..." }` is non-negotiable. Five frontend files read `data.error` specifically. Any other key (`message`, `msg`, `detail`) will silently swallow errors, causing the frontend to show "Request failed" instead of the actual error.

    Create `server/middleware/validateMiddleware.js`:
    ```javascript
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

    The role validation in `validateRegister` rejects `'admin'` — admin accounts are created only via `seedAdmin.js`, never via public registration. This enforces AUTH-05 (admin seeded from env vars).
  </action>
  <verify>
    ```bash
    cd server
    node -e "
    import('./middleware/validateMiddleware.js').then(({ validateRegister, validateLogin }) => {
      const mockRes = {
        status(s) { this._s = s; return this; },
        json(d) { console.log(this._s, JSON.stringify(d)); }
      };
      // Missing name — should 400
      validateRegister({ body: { email: 'a@b.com', password: 'x', role: 'guest' } }, mockRes, () => {});
      // Admin role — should 400
      validateRegister({ body: { name: 'A', email: 'a@b.com', password: 'x', role: 'admin' } }, mockRes, () => {});
      // Valid guest — should call next (no output from mockRes)
      let called = false;
      validateRegister({ body: { name: 'A', email: 'a@b.com', password: 'x', role: 'guest' } }, mockRes, () => { called = true; });
      console.log('next called for valid body:', called);
    });
    "
    ```
    Must print:
    - `400 {"error":"name, email, password, and role are required"}`
    - `400 {"error":"role must be guest or landlord"}`
    - `next called for valid body: true`
  </verify>
  <done>
    errorMiddleware produces {error:...} for 11000, ValidationError, and generic errors. validateRegister rejects missing fields and the admin role. validateLogin rejects missing email/password.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| req.body → validateMiddleware | Untrusted user input enters the validation layer |
| validateMiddleware → controller | Only validated fields pass through |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-05 | Elevation of Privilege | validateRegister role field | mitigate | Allowlist ['guest','landlord'] — rejects 'admin' at validation layer before DB write |
| T-01-06 | Information Disclosure | errorHandler sending err object | mitigate | Send only err.message string, never the raw err object (no stack traces to clients) |
| T-01-07 | Information Disclosure | password in User query results | mitigate | toJSON() deletes password from all serialized output; login controller reads it before serialization |
| T-01-08 | Information Disclosure | walletAddress case sensitivity | mitigate | Schema uses lowercase:true; controller also calls .toLowerCase() before update |
</threat_model>

<verification>
After completing both tasks:
1. `server/models/User.js` — schema has sparse walletAddress, toJSON strips password, role enum is exactly ['guest','landlord','admin']
2. `server/utils/generateToken.js` — generateToken('id','role') returns JWT string
3. `server/utils/hashPassword.js` — hashPassword/comparePassword work correctly
4. `server/middleware/errorMiddleware.js` — handles 11000, ValidationError, generic; all return {error:...}
5. `server/middleware/validateMiddleware.js` — rejects admin role on register; rejects missing fields
</verification>

<success_criteria>
All 5 shared contracts exist and are importable. Wave 2 auth controllers can import them without any modification.
</success_criteria>

<output>
After completion, create `.planning/phases/01-backend-and-auth/01-03-SUMMARY.md` using the summary template.
</output>

---
---

---
phase: 01-backend-and-auth
plan: 04
type: execute
wave: 2
depends_on: [01-02-PLAN.md, 01-03-PLAN.md]
files_modified:
  - server/controllers/authController.js
  - server/routes/authRoutes.js
  - server/middleware/authMiddleware.js
  - server/scripts/seedAdmin.js
  - server/index.js
autonomous: true
requirements: [AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05]

must_haves:
  truths:
    - "POST /api/auth/register with valid body returns 201 + {token, user} with role guest or landlord"
    - "POST /api/auth/register with duplicate email returns 400 {error: 'Email already registered'}"
    - "POST /api/auth/register with role admin returns 400 {error: 'role must be guest or landlord'}"
    - "POST /api/auth/login with correct credentials returns 200 + {token, user}"
    - "POST /api/auth/login with wrong password returns 401 {error: 'Invalid credentials'}"
    - "GET /api/auth/me without token returns 401 {error: 'Unauthorized'}"
    - "GET /api/auth/me with valid Bearer token returns 200 + user object (no password)"
    - "PUT /api/auth/wallet/link with valid token stores lowercase address on user document"
    - "npm run seed in server/ creates admin user from env vars if not already present"
  artifacts:
    - path: "server/controllers/authController.js"
      provides: "register, login, linkWallet, getMe handler functions"
      exports: ["register", "login", "linkWallet", "getMe"]
    - path: "server/routes/authRoutes.js"
      provides: "Express router mounting auth endpoints"
      exports: ["default (router)"]
    - path: "server/middleware/authMiddleware.js"
      provides: "protect middleware (JWT verify) and authorize middleware (role check)"
      exports: ["protect", "authorize"]
    - path: "server/scripts/seedAdmin.js"
      provides: "Admin upsert script run via npm run seed"
  key_links:
    - from: "server/routes/authRoutes.js"
      to: "server/controllers/authController.js"
      via: "named imports of register, login, linkWallet, getMe"
      pattern: "import.*authController"
    - from: "server/routes/authRoutes.js"
      to: "server/middleware/authMiddleware.js"
      via: "protect as route middleware on /wallet/link and /me"
      pattern: "protect"
    - from: "server/index.js"
      to: "server/routes/authRoutes.js"
      via: "app.use('/api/auth', authRoutes)"
      pattern: "/api/auth"
---

<objective>
Wave 2 — Auth route implementation: controllers, routes, protect middleware, and admin seed.

Purpose: Delivers the four endpoints required by AUTH-01 through AUTH-05. After this plan the full backend auth flow is functional end-to-end: register → login → get session → link wallet → admin accessible.

Output: authController.js, authRoutes.js, authMiddleware.js, seedAdmin.js, and a route mount update to server/index.js.
</objective>

<execution_context>
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/workflows/execute-plan.md
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/01-backend-and-auth/RESEARCH.md
@.planning/phases/01-backend-and-auth/PATTERNS.md

<interfaces>
<!-- Imports available from Wave 1 plans -->

From server/models/User.js (plan 01-03):
```javascript
import User from '../models/User.js';
// user._id, user.name, user.email, user.password (accessible in code, stripped in JSON)
// user.walletAddress, user.role — role is 'guest'|'landlord'|'admin'
```

From server/utils/generateToken.js (plan 01-03):
```javascript
import { generateToken } from '../utils/generateToken.js';
// generateToken(userId, role) => JWT string
```

From server/utils/hashPassword.js (plan 01-03):
```javascript
import { hashPassword, comparePassword } from '../utils/hashPassword.js';
// hashPassword(plain) => Promise<bcrypt hash string>
// comparePassword(plain, hash) => Promise<boolean>
```

From server/middleware/authMiddleware.js (created this plan):
```javascript
import { protect } from '../middleware/authMiddleware.js';
// protect: Express middleware — sets req.user or returns 401
// req.user is a full User document with password excluded
```

From server/middleware/validateMiddleware.js (plan 01-03):
```javascript
import { validateRegister, validateLogin } from '../middleware/validateMiddleware.js';
```

From server/middleware/errorMiddleware.js (plan 01-03):
```javascript
import { errorHandler } from '../middleware/errorMiddleware.js';
// Must be app.use(errorHandler) as the LAST middleware in server/index.js
```
</interfaces>
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Create authMiddleware.js, authController.js, authRoutes.js, and seedAdmin.js</name>
  <files>
    server/middleware/authMiddleware.js,
    server/controllers/authController.js,
    server/routes/authRoutes.js,
    server/scripts/seedAdmin.js
  </files>
  <behavior>
    protect middleware:
    - Request with no Authorization header → 401 {error:'Unauthorized'}
    - Request with 'Bearer invalidtoken' → 401 {error:'Unauthorized'}
    - Request with valid Bearer JWT → req.user set to User document; next() called

    register controller:
    - Valid {name, email, password, role:'guest'} → 201 {token:'eyJ...', user:{id,name,email,role,walletAddress:null}}
    - Duplicate email → errorHandler receives Mongoose 11000 error → 400 {error:'email already exists'}

    login controller:
    - Valid credentials → 200 {token:'eyJ...', user:{id,name,email,role,walletAddress}}
    - Unknown email → 401 {error:'Invalid credentials'}
    - Wrong password → 401 {error:'Invalid credentials'}
    - user.password NOT present in response JSON

    getMe controller:
    - Valid token → 200, user object with no password field
    - password key must be absent from response (not null, actually absent)

    linkWallet controller:
    - {walletAddress:'0xAbC'} → stored as '0xabc' (lowercased)
    - No walletAddress in body → 400 {error:'walletAddress required'}
  </behavior>
  <action>
    Create `server/middleware/authMiddleware.js`:
    ```javascript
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

    Create `server/controllers/authController.js`:
    ```javascript
    import User from '../models/User.js';
    import { hashPassword, comparePassword } from '../utils/hashPassword.js';
    import { generateToken } from '../utils/generateToken.js';

    const userPayload = (user, token) => ({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress ?? null,
      },
    });

    export const register = async (req, res, next) => {
      try {
        const { name, email, password, role } = req.body;
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ error: 'Email already registered' });
        const hashed = await hashPassword(password);
        const user = await User.create({ name, email, password: hashed, role });
        const token = generateToken(user._id, user.role);
        res.status(201).json(userPayload(user, token));
      } catch (err) {
        next(err);
      }
    };

    export const login = async (req, res, next) => {
      try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !user.password) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }
        const match = await comparePassword(password, user.password);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });
        const token = generateToken(user._id, user.role);
        res.json(userPayload(user, token));
      } catch (err) {
        next(err);
      }
    };

    export const getMe = async (req, res) => {
      res.json(req.user);
    };

    export const linkWallet = async (req, res, next) => {
      try {
        const { walletAddress } = req.body;
        if (!walletAddress) {
          return res.status(400).json({ error: 'walletAddress required' });
        }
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

    Note: `login` reads `user.password` directly from the document (not `.select('+password')`) because the User schema does NOT use `select:false` on the password field. The `toJSON()` method strips it from serialized output. The `userPayload` helper constructs the response explicitly, so even if toJSON were not called, password would not appear in the response.

    Create `server/routes/authRoutes.js`:
    ```javascript
    import { Router } from 'express';
    import { register, login, getMe, linkWallet } from '../controllers/authController.js';
    import { protect } from '../middleware/authMiddleware.js';
    import { validateRegister, validateLogin } from '../middleware/validateMiddleware.js';

    const router = Router();

    router.post('/register', validateRegister, register);
    router.post('/login', validateLogin, login);
    router.get('/me', protect, getMe);
    router.put('/wallet/link', protect, linkWallet);

    export default router;
    ```

    Create `server/scripts/seedAdmin.js`:
    ```javascript
    import 'dotenv/config';
    import { connectDB } from '../config/db.js';
    import User from '../models/User.js';
    import { hashPassword } from '../utils/hashPassword.js';

    const seed = async () => {
      await connectDB();
      const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
      if (existing) {
        console.log('Admin already exists:', process.env.ADMIN_EMAIL);
      } else {
        await User.create({
          name: 'Admin',
          email: process.env.ADMIN_EMAIL,
          password: await hashPassword(process.env.ADMIN_PASSWORD),
          role: 'admin',
          status: 'active',
          kycStatus: 'verified',
        });
        console.log('Admin seeded:', process.env.ADMIN_EMAIL);
      }
      process.exit(0);
    };

    seed().catch(err => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
    ```
  </action>
  <verify>
    From `server/` directory, after the server is NOT running (seed runs standalone):
    ```bash
    npm run seed
    ```
    Must print either "Admin seeded: admin@realtive.com" or "Admin already exists: admin@realtive.com" then exit cleanly.
  </verify>
  <done>
    All four files created. Seed script exits 0 and reports admin status. authRoutes exports a Router with 4 endpoints.
  </done>
</task>

<task type="auto">
  <name>Task 2: Mount auth routes in server/index.js and smoke-test all endpoints</name>
  <files>server/index.js</files>
  <action>
    Update `server/index.js` to import and mount the auth router and register the error handler.

    Replace the placeholder 404 middleware block with the following additions:

    1. Add import at the top (after existing imports):
    ```javascript
    import authRoutes from './routes/authRoutes.js';
    import { errorHandler } from './middleware/errorMiddleware.js';
    ```

    2. Replace the placeholder section with:
    ```javascript
    app.use('/api/auth', authRoutes);

    // 404 for any unmatched route
    app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

    // Centralized error handler — MUST be last middleware
    app.use(errorHandler);
    ```

    The final server/index.js middleware stack must be in this exact order:
    1. helmet()
    2. cors(...)
    3. express.json()
    4. morgan('dev')
    5. app.use('/api/auth', authRoutes)
    6. 404 handler
    7. errorHandler — last (4-argument signature makes Express treat it as error middleware)

    Also add inline admin seed so the admin account is always present after `npm start`.
    Add these imports after the existing imports:
    ```javascript
    import User from './models/User.js';
    import { hashPassword } from './utils/hashPassword.js';
    ```

    Replace the standalone `connectDB()` call with:
    ```javascript
    const seedAdmin = async () => {
      const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
      if (!existing) {
        await User.create({
          name: 'Admin',
          email: process.env.ADMIN_EMAIL,
          password: await hashPassword(process.env.ADMIN_PASSWORD),
          role: 'admin',
          status: 'active',
          kycStatus: 'verified',
        });
        console.log('Admin seeded on startup');
      }
    };

    connectDB().then(seedAdmin);
    ```
  </action>
  <verify>
    Start the server: `cd server && node index.js`

    Then in a separate terminal, run these curl commands in sequence:

    1. Register a guest user:
    ```bash
    curl -s -X POST http://localhost:5000/api/auth/register \
      -H "Content-Type: application/json" \
      -d '{"name":"Test User","email":"test@example.com","password":"password123","role":"guest"}' | jq .
    ```
    Expected: 201 response with `token` and `user.role === "guest"`. No `password` key in `user`.

    2. Login with those credentials:
    ```bash
    curl -s -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"test@example.com","password":"password123"}' | jq .
    ```
    Expected: 200 response with `token` string. Save the token value.

    3. Call /me with the token (replace TOKEN with actual value):
    ```bash
    curl -s http://localhost:5000/api/auth/me \
      -H "Authorization: Bearer TOKEN" | jq .
    ```
    Expected: 200 with user object. Confirm `password` key is absent.

    4. Call /me without token:
    ```bash
    curl -s http://localhost:5000/api/auth/me | jq .
    ```
    Expected: `{"error":"Unauthorized"}` with status 401.

    5. Register with role admin (must be rejected):
    ```bash
    curl -s -X POST http://localhost:5000/api/auth/register \
      -H "Content-Type: application/json" \
      -d '{"name":"Hacker","email":"hacker@x.com","password":"abc","role":"admin"}' | jq .
    ```
    Expected: `{"error":"role must be guest or landlord"}` with status 400.

    6. Login as admin (seeded on startup):
    ```bash
    curl -s -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d "{\"email\":\"admin@realtive.com\",\"password\":\"YOUR_ADMIN_PASSWORD\"}" | jq .role
    ```
    Expected: 200 response. The `.role` field in `user` must be `"admin"`.
  </verify>
  <done>
    All 6 curl tests pass. Auth routes are mounted at /api/auth. Error handler is last in middleware chain. Admin is seeded on startup.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| HTTP request → protect middleware | Token extracted from Authorization header; untrusted until verified |
| protect → req.user | Only User.findById result passes — attacker cannot inject arbitrary user data |
| register body → User.create | Validated by validateRegister before reaching controller |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-09 | Spoofing | JWT token | mitigate | jwt.verify with JWT_SECRET validates signature; expired tokens throw JsonWebTokenError caught in protect |
| T-01-10 | Elevation of Privilege | register with role:'admin' | mitigate | validateRegister allowlist ['guest','landlord'] rejects admin role before controller runs |
| T-01-11 | Information Disclosure | login timing side-channel | mitigate | bcrypt.compare is constant-time; same response for unknown email vs wrong password |
| T-01-12 | Spoofing | wallet address case spoofing | mitigate | walletAddress.toLowerCase() in linkWallet + schema lowercase:true normalizes all addresses |
| T-01-13 | Elevation of Privilege | JWT with tampered role claim | mitigate | protect re-fetches user from DB by decoded.id; role comes from DB, not from token claims |
| T-01-14 | Information Disclosure | password in login response | mitigate | userPayload() constructs response explicitly, excludes password; toJSON() as secondary guard |
</threat_model>

<verification>
After completing both tasks:
1. `POST /api/auth/register` (valid guest) → 201 + token + user (no password)
2. `POST /api/auth/register` (duplicate email) → 400 {error:'Email already registered'}
3. `POST /api/auth/register` (role admin) → 400 {error:'role must be guest or landlord'}
4. `POST /api/auth/login` (valid) → 200 + token + user
5. `POST /api/auth/login` (wrong password) → 401 {error:'Invalid credentials'}
6. `GET /api/auth/me` (no token) → 401 {error:'Unauthorized'}
7. `GET /api/auth/me` (valid token) → 200 + user (password absent)
8. `POST /api/auth/login` (admin@realtive.com) → 200 + user.role === 'admin'
</verification>

<success_criteria>
All 5 auth requirements are implemented server-side: AUTH-01 (register), AUTH-02 (login + JWT), AUTH-03 (wallet link endpoint exists), AUTH-04 (JWT returned for client storage), AUTH-05 (admin seeded on startup).
</success_criteria>

<output>
After completion, create `.planning/phases/01-backend-and-auth/01-04-SUMMARY.md` using the summary template.
</output>

---
---

---
phase: 01-backend-and-auth
plan: 05
type: execute
wave: 3
depends_on: [01-04-PLAN.md]
files_modified:
  - src/utils/api.js
  - src/context/WalletContext.jsx
  - src/pages/AuthFlow/authPage.jsx
  - src/routes/PrivateRoute.jsx
autonomous: true
requirements: [AUTH-01, AUTH-02, AUTH-03, AUTH-04]

must_haves:
  truths:
    - "User can register via the email/password form and land on the correct dashboard for their role"
    - "User can log in and the page does not lose their session after a full browser refresh"
    - "User can click Connect MetaMask after logging in and their wallet address is linked to their account"
    - "Navigating to a protected route without a token redirects to /auth"
    - "All API errors display as toast notifications (no alert() calls remain)"
  artifacts:
    - path: "src/utils/api.js"
      provides: "fetch wrapper with VITE_API_URL base and auto-injected Bearer token"
      exports: ["api"]
    - path: "src/context/WalletContext.jsx"
      provides: "Extends existing context with token + setToken state persisted as authToken in localStorage"
    - path: "src/pages/AuthFlow/authPage.jsx"
      provides: "Email/password register+login form + secondary MetaMask wallet-link button"
    - path: "src/routes/PrivateRoute.jsx"
      provides: "Auth check uses token || (isConnected && account)"
  key_links:
    - from: "src/pages/AuthFlow/authPage.jsx"
      to: "src/utils/api.js"
      via: "api.post('/auth/register') and api.post('/auth/login')"
      pattern: "api\\.post"
    - from: "src/pages/AuthFlow/authPage.jsx"
      to: "src/context/WalletContext.jsx"
      via: "setToken(data.token) after login/register"
      pattern: "setToken"
    - from: "src/routes/PrivateRoute.jsx"
      to: "src/context/WalletContext.jsx"
      via: "const { token } = useWallet()"
      pattern: "token"
---

<objective>
Wave 3 — Frontend wiring: API utility, WalletContext extension, auth page redesign, and PrivateRoute update.

Purpose: Connects the React frontend to the live backend auth endpoints. Replaces the wallet-only flow with email/password as the primary auth method, adds MetaMask wallet linking as a secondary action, and ensures sessions survive page refreshes via the authToken localStorage key.

Output: src/utils/api.js (new), src/context/WalletContext.jsx (modified), src/pages/AuthFlow/authPage.jsx (modified), src/routes/PrivateRoute.jsx (modified)
</objective>

<execution_context>
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/workflows/execute-plan.md
@C:/Users/mfare/Desktop/React Js/realtive2/realtive/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/01-backend-and-auth/PATTERNS.md

<interfaces>
<!-- Current state of files being modified — read from codebase before this plan was written -->

Current src/context/WalletContext.jsx state:
```javascript
// Existing state keys: account, isConnected, role
// localStorage keys in use: "walletAccount", "walletConnected", "walletRole"
// Context value: { account, setAccount, isConnected, setIsConnected, role, setRole }
// Phase 1 adds: token, setToken stored under "authToken"
```

Current src/pages/AuthFlow/authPage.jsx state:
```javascript
// Entirely wallet-only. Uses ethers.BrowserProvider, getSigner, getAddress.
// No email/password form exists.
// Calls alert() on error — replace with toast.error()
// Three roles rendered as buttons: guest, landlord, admin
// Navigate targets: admin→/dashboard, landlord→/landlord/dashboard, guest→/latestproperty
```

Current src/routes/PrivateRoute.jsx state:
```javascript
// Checks: !isConnected || !account → redirect to /auth
// Does NOT check token at all — Phase 1 adds token check
```

Backend response shape (from plan 01-04):
```javascript
// POST /api/auth/register and /api/auth/login both return:
{
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  user: { id, name, email, role, walletAddress }
}
// PUT /api/auth/wallet/link returns:
{ walletAddress: "0xabc..." }
// Errors always return:
{ error: "Descriptive message" }
```

Role→route mapping (from PATTERNS.md):
```javascript
"admin"    → "/dashboard"
"landlord" → "/landlord/dashboard"
"guest"    → "/latestproperty"
```
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create src/utils/api.js and extend WalletContext with token state</name>
  <files>src/utils/api.js, src/context/WalletContext.jsx</files>
  <action>
    Create `src/utils/api.js`:
    ```javascript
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
      post:  (path, body) => request(path, { method: 'POST',  body: JSON.stringify(body) }),
      get:   (path)       => request(path, { method: 'GET' }),
      put:   (path, body) => request(path, { method: 'PUT',   body: JSON.stringify(body) }),
      patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
    };
    ```

    `import.meta.env.VITE_API_URL` is REQUIRED — Vite strips all env vars not prefixed with `VITE_` from the browser bundle. The root `.env` file must have `VITE_API_URL=http://localhost:5000/api`.

    The `getToken()` function reads `authToken` from localStorage and JSON.parses it. This unwraps the double-encoded string that `JSON.stringify(token)` in the auth page produces. The result is a plain JWT string passed as `Bearer <token>`.

    Modify `src/context/WalletContext.jsx` — add token state alongside the existing three states. Do NOT change any existing state keys, values, or effects:

    After the existing `role` state declaration (line 14-17), add:
    ```javascript
    const [token, setToken] = useState(() => {
      const savedToken = localStorage.getItem('authToken');
      return savedToken ? JSON.parse(savedToken) : null;
    });
    ```

    After the existing role useEffect (lines 27-29), add:
    ```javascript
    useEffect(() => {
      localStorage.setItem('authToken', JSON.stringify(token));
    }, [token]);
    ```

    Update the WalletContext.Provider value from:
    ```javascript
    value={{ account, setAccount, isConnected, setIsConnected, role, setRole }}
    ```
    to:
    ```javascript
    value={{ account, setAccount, isConnected, setIsConnected, role, setRole, token, setToken }}
    ```

    No other changes to WalletContext.jsx. The existing wallet persistence logic is preserved exactly.
  </action>
  <verify>
    Start the Vite dev server: `npm run dev`

    Open browser DevTools → Application → Local Storage.
    - Before any action: confirm `authToken` key appears (value `null` serialized as `"null"` is acceptable — the state initializes from localStorage)

    Test api.js import:
    ```bash
    # In browser console on http://localhost:5173
    import('/src/utils/api.js').then(m => console.log(typeof m.api.post));
    # Must print: function
    ```
  </verify>
  <done>
    src/utils/api.js exports an `api` object with post/get/put/patch methods.
    WalletContext exports token and setToken alongside existing values.
    authToken key appears in localStorage on first page load.
  </done>
</task>

<task type="auto">
  <name>Task 2: Rewrite authPage.jsx to add email/password form and update PrivateRoute.jsx</name>
  <files>src/pages/AuthFlow/authPage.jsx, src/routes/PrivateRoute.jsx</files>
  <action>
    Fully rewrite `src/pages/AuthFlow/authPage.jsx`. The wallet-only UI is replaced with:
    - Primary section: email/password form with toggle between register and login mode
    - Role selector (guest/landlord only — admin is hidden from registration UI, admin logs in via the same email/password form)
    - Secondary section: "Connect MetaMask" button that appears ONLY when the user is already logged in (has a token) — this is the wallet-linking action

    ```javascript
    import { useState } from 'react';
    import { ethers } from 'ethers';
    import { useNavigate } from 'react-router-dom';
    import toast from 'react-hot-toast';
    import { useWallet } from '../../context/WalletContext';
    import { api } from '../../utils/api';

    const ROLE_ROUTES = {
      admin: '/dashboard',
      landlord: '/landlord/dashboard',
      guest: '/latestproperty',
    };

    export function AuthPage() {
      const navigate = useNavigate();
      const { setAccount, setIsConnected, setRole, setToken, token } = useWallet();

      const [mode, setMode] = useState('login');        // 'login' | 'register'
      const [selectedRole, setSelectedRole] = useState('guest');
      const [form, setForm] = useState({ name: '', email: '', password: '' });
      const [loading, setLoading] = useState(false);
      const [linkingWallet, setLinkingWallet] = useState(false);

      const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

      const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
          const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
          const body = mode === 'register'
            ? { name: form.name, email: form.email, password: form.password, role: selectedRole }
            : { email: form.email, password: form.password };

          const data = await api.post(endpoint, body);

          setToken(data.token);
          setRole(data.user.role);
          setAccount(data.user.walletAddress || null);
          setIsConnected(!!data.user.walletAddress);

          toast.success(mode === 'register' ? 'Account created!' : 'Welcome back!');
          navigate(ROLE_ROUTES[data.user.role] || '/latestproperty');
        } catch (err) {
          toast.error(err.message);
        } finally {
          setLoading(false);
        }
      };

      const handleConnectWallet = async () => {
        if (!window.ethereum) {
          toast.error('MetaMask not detected. Please install it.');
          return;
        }
        setLinkingWallet(true);
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          await provider.send('eth_requestAccounts', []);
          const signer = await provider.getSigner();
          const address = await signer.getAddress();

          await api.put('/auth/wallet/link', { walletAddress: address });

          setAccount(address);
          setIsConnected(true);
          toast.success('Wallet connected!');
        } catch (err) {
          toast.error(err.message || 'Failed to connect wallet');
        } finally {
          setLinkingWallet(false);
        }
      };

      return (
        <div className="min-h-screen flex items-center justify-center bg-white font-['Instrument_Serif']">
          <div className="w-full max-w-md border rounded-2xl p-8 shadow-sm">
            <h2 className="text-3xl text-center text-[#683829] mb-3">Welcome to Realtive</h2>
            <p className="text-center text-sm text-gray-500 mb-6">
              Decentralized Property Rental Management
            </p>

            {/* Mode toggle */}
            <div className="flex gap-2 mb-6">
              {['login', 'register'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                    mode === m
                      ? 'bg-[#683829] text-white'
                      : 'border text-gray-600 hover:border-[#683829]'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Register'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === 'register' && (
                <input
                  name="name"
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
                />
              )}
              <input
                name="email"
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={handleChange}
                required
                className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
                className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
              />

              {mode === 'register' && (
                <div className="flex gap-2">
                  {['guest', 'landlord'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRole(r)}
                      className={`flex-1 py-2 rounded-lg text-sm border transition ${
                        selectedRole === r
                          ? 'border-[#683829] bg-[#f5ede8] text-[#683829]'
                          : 'text-gray-600 hover:border-[#683829]'
                      }`}
                    >
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="bg-[#683829] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#4e2a1e] transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            {/* Wallet linking — visible only after login */}
            {token && (
              <div className="mt-6 pt-6 border-t">
                <p className="text-xs text-gray-500 text-center mb-3">
                  Link your MetaMask wallet for on-chain actions
                </p>
                <button
                  onClick={handleConnectWallet}
                  disabled={linkingWallet}
                  className="w-full border rounded-lg py-2 text-sm text-[#683829] hover:border-[#683829] hover:bg-[#f5ede8] transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {linkingWallet ? 'Connecting…' : 'Connect MetaMask'}
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }
    ```

    Update `src/routes/PrivateRoute.jsx` — add token to the authentication check:
    ```javascript
    import { Navigate } from 'react-router-dom';
    import { useWallet } from '../context/WalletContext';

    export const PrivateRoute = ({ children, roles }) => {
      const { isConnected, account, role, token } = useWallet();

      const isAuthenticated = token || (isConnected && account);
      if (!isAuthenticated) {
        return <Navigate to="/auth" replace />;
      }

      if (roles && !roles.includes(role)) {
        if (role === 'admin') return <Navigate to="/dashboard" replace />;
        if (role === 'landlord') return <Navigate to="/landlord/dashboard" replace />;
        return <Navigate to="/latestproperty" replace />;
      }

      return children;
    };
    ```

    The `isAuthenticated` check uses `||` — either a JWT token (email/password login) or an active wallet connection grants access. This preserves backward compatibility with any wallet-only sessions already in localStorage from before Phase 1.
  </action>
  <verify>
    With both servers running (Vite on :5173, Express on :5000):

    1. Open http://localhost:5173/auth in browser
    2. Register a new account: name="Test", email="fresh@test.com", password="test1234", role=guest
       - Expected: toast "Account created!" then redirect to /latestproperty
    3. Refresh the page at /latestproperty
       - Expected: stays on /latestproperty (not redirected to /auth) — confirms AUTH-04 session persistence
    4. Open new incognito window, go to http://localhost:5173/latestproperty directly
       - Expected: redirected to /auth (confirms PrivateRoute blocks unauthenticated access)
    5. Log out (manually clear localStorage.removeItem('authToken') in DevTools console)
    6. Log in with the same credentials via the Sign In form
       - Expected: toast "Welcome back!" then redirect to /latestproperty
    7. With valid session active, click "Connect MetaMask" (wallet link section appears)
       - Expected: MetaMask pops up → after approval, toast "Wallet connected!"
  </verify>
  <done>
    Registration, login, session persistence across refresh, and wallet linking all work end-to-end through the UI. No alert() calls remain in authPage.jsx. PrivateRoute blocks unauthenticated access.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| authPage form → api.js → backend | User-supplied credentials cross the browser→server boundary |
| localStorage → PrivateRoute | JWT persisted in localStorage; readable by any JS on the page |
| MetaMask → api.put(/wallet/link) | Wallet address comes from browser extension; user is already JWT-authenticated |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-15 | Information Disclosure | JWT in localStorage (XSS risk) | accept | Documented tradeoff — constraint from phase spec. httpOnly cookies would be the secure default but localStorage is explicitly required. No XSS vectors exist in current frontend (no dangerouslySetInnerHTML, no external script injection). |
| T-01-16 | Spoofing | wallet address from ethers.getSigner() | accept | User controls their own MetaMask; they can only link their own address. The JWT auth requirement means an attacker must already be authenticated to link a wallet. SIWE is the hardened alternative (deferred). |
| T-01-17 | Tampering | api.js BASE_URL override via VITE_API_URL | accept | VITE_ vars are baked in at build time; cannot be changed at runtime by users |
| T-01-18 | Elevation of Privilege | Role selector on register form | mitigate | Register form only shows guest/landlord buttons. Role is also validated server-side by validateRegister — two-layer defense. |
</threat_model>

<verification>
End-to-end phase verification (run after all 5 plans complete):

1. Register as guest → redirect to /latestproperty → refresh → still on /latestproperty (AUTH-01, AUTH-04)
2. Register as landlord → redirect to /landlord/dashboard (AUTH-01)
3. Login as admin@realtive.com with seeded password → redirect to /dashboard (AUTH-05)
4. While logged in, connect MetaMask → wallet linked (AUTH-03)
5. Direct navigate to /dashboard without token → redirect to /auth (AUTH-02 + PrivateRoute)
6. curl GET http://localhost:5000/api/auth/me without header → {"error":"Unauthorized"} 401 (AUTH-02)
</verification>

<success_criteria>
- A new user can register with email/password and role, receiving a JWT and landing on the correct dashboard
- Session survives full page refresh via authToken in localStorage
- Logged-in user can link MetaMask wallet address via the UI
- Admin can log in with env-seeded credentials
- Unauthenticated navigation to protected routes redirects to /auth
- Unauthenticated requests to /api/auth/me return 401 {error:'Unauthorized'}
</success_criteria>

<output>
After completion, create `.planning/phases/01-backend-and-auth/01-05-SUMMARY.md` using the summary template.

Then run the full phase verification sequence above and confirm all 6 checks pass before closing this phase.
</output>
