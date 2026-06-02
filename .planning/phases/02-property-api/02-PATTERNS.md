# Phase 2: Property API - Pattern Map

**Mapped:** 2026-06-02
**Files analyzed:** 13 (5 new backend, 2 backend modifications, 6 frontend modifications)
**Analogs found:** 13 / 13

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `server/config/cloudinary.js` | config | — | `server/config/db.js` | role-match |
| `server/middleware/uploadMiddleware.js` | middleware | file-I/O | `server/middleware/validateMiddleware.js` | role-match |
| `server/models/Property.js` | model | CRUD | `server/models/User.js` | exact |
| `server/controllers/propertyController.js` | controller | CRUD | `server/controllers/authController.js` | exact |
| `server/routes/propertyRoutes.js` | route | request-response | `server/routes/authRoutes.js` | exact |
| `server/index.js` (modify) | config | request-response | itself | self |
| `server/.env` (modify) | config | — | itself | self |
| `src/pages/MainFlow/Home/Home.jsx` (modify) | page | request-response | `src/context/WalletContext.jsx` | role-match |
| `src/pages/Pages/latestproperty/LatestProperty.jsx` (modify) | page | request-response | `src/pages/AdminFlow/PropertiesManagement.jsx` | role-match |
| `src/pages/Pages/propertydetail/PropertyDetail.jsx` (modify) | page | request-response | itself | self |
| `src/pages/LandlordFlow/LandlordProperties.jsx` (modify) | page | CRUD | itself | self |
| `src/pages/AdminFlow/PropertiesManagement.jsx` (modify) | page | CRUD | itself | self |
| `src/components/AdminModal/AdminModal.jsx` (modify) | component | — | itself | self |

---

## Pattern Assignments

### `server/config/cloudinary.js` (config)

**Analog:** `server/config/db.js`

**Imports + export pattern** (`server/config/db.js` lines 1–11):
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

**Core pattern to copy:** Single named export, reads from `process.env.*`, ESM `import`/`export default`. For Cloudinary, the module configures and then `export default`s the configured SDK instance (not a function — just the object):
```javascript
// server/config/cloudinary.js — target shape
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;
```

---

### `server/middleware/uploadMiddleware.js` (middleware, file-I/O)

**Analog:** `server/middleware/validateMiddleware.js`

**Export pattern** (`server/middleware/validateMiddleware.js` lines 1–26):
```javascript
export const validateRegister = (req, res, next) => {
  const { name, email, walletAddress, role } = req.body;
  if (!name || !email || !walletAddress || !role) {
    return res.status(400).json({ error: 'name, email, walletAddress, and role are required' });
  }
  // ...
  next();
};
```

**Key observations from analog:**
- Named exports (`export const`)
- ESM module syntax throughout
- Middleware signature: `(req, res, next) =>`
- Early return with `res.status(400).json({ error: '...' })` on failure, then `next()` on pass

**Core pattern to produce:**
```javascript
// server/middleware/uploadMiddleware.js
import multer from 'multer';

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

export const multerUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB per file
});
```

---

### `server/models/Property.js` (model, CRUD)

**Analog:** `server/models/User.js` (exact role match)

**Full analog** (`server/models/User.js` lines 1–22):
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

**Patterns to replicate exactly:**
1. `import mongoose from 'mongoose'` (ESM, no require)
2. Field definition object: `{ type: X, required: true/false, trim: true, enum: [...], default: X }`
3. `{ timestamps: true }` as second argument to Schema constructor
4. `schemaName.index(...)` called after schema definition (not inside it)
5. `export default mongoose.model('ModelName', schema)`

**Target schema** (incorporating D-04 through D-10 decisions):
```javascript
import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  type:         { type: String, enum: ['Residential', 'Commercial', 'Luxury', 'Land'], required: true },
  location:     { type: String, required: true, trim: true },
  rent:         { type: Number, required: true, min: 0 },
  beds:         { type: Number, default: 0, min: 0 },
  baths:        { type: Number, default: 0, min: 0 },
  area:         { type: Number, default: 0, min: 0 },
  description:  { type: String, default: '' },
  features:     [{ type: String }],
  images:       [{ type: String }],
  status:       { type: String, enum: ['pending', 'active', 'inactive', 'rejected'], default: 'pending' },
  landlordId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  landlordName: { type: String, required: true },
}, { timestamps: true });

propertySchema.index({ title: 'text', location: 'text' });

export default mongoose.model('Property', propertySchema);
```

**Critical:** Only one index beyond `_id` — the compound text index. Do not add more (Atlas M0 limit).

---

### `server/controllers/propertyController.js` (controller, CRUD)

**Analog:** `server/controllers/authController.js` (exact role match)

**Controller function pattern** (`server/controllers/authController.js` lines 17–33):
```javascript
export const register = async (req, res, next) => {
  try {
    const { name, email, walletAddress, role } = req.body;

    const existingEmail = await User.findOne({ email });
    if (existingEmail) return res.status(400).json({ error: 'Email already registered' });

    const user = await User.create({ name, email, walletAddress: walletAddress.toLowerCase(), role });
    const token = generateToken(user._id, user.role);
    res.status(201).json(userPayload(user, token));
  } catch (err) {
    next(err);
  }
};
```

**Patterns to replicate exactly:**
1. `export const funcName = async (req, res, next) => {`
2. `try { ... } catch (err) { next(err); }` — every function, no exceptions
3. Destructure specific fields from `req.body` — never spread `req.body` directly
4. Early return on error: `if (!x) return res.status(4xx).json({ error: '...' })`
5. Success: `res.status(201).json(data)` for create, `res.json(data)` for read/update
6. Access `req.user._id` and `req.user.role` (set by `protect` middleware)

**Cloudinary upload helper** (goes inside propertyController.js, not exported):
```javascript
import cloudinary from '../config/cloudinary.js';

const uploadToCloudinary = async (file) => {
  const b64 = Buffer.from(file.buffer).toString('base64');
  const dataURI = `data:${file.mimetype};base64,${b64}`;
  const result = await cloudinary.uploader.upload(dataURI, {
    folder: 'realtive/properties',
    resource_type: 'image',
  });
  return result.secure_url;
};
```

**createProperty controller shape:**
```javascript
export const createProperty = async (req, res, next) => {
  try {
    const { title, type, location, rent, beds, baths, area, description, features } = req.body;
    const imageUrls = await Promise.all((req.files || []).map(uploadToCloudinary));
    const property = await Property.create({
      title, type, location,
      rent: Number(rent), beds: Number(beds), baths: Number(baths), area: Number(area),
      description,
      features: JSON.parse(features || '[]'),
      images: imageUrls,
      landlordId: req.user._id,
      landlordName: req.user.name,
      status: 'pending',   // never from req.body — see Pitfall 5 in RESEARCH.md
    });
    res.status(201).json(property);
  } catch (err) {
    next(err);
  }
};
```

**approveProperty / rejectProperty shape:**
```javascript
export const approveProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: 'active' },
      { new: true }
    );
    if (!property) return res.status(404).json({ error: 'Property not found' });
    res.json(property);
  } catch (err) { next(err); }
};
```

**deleteProperty ownership check** (security requirement from RESEARCH.md):
```javascript
export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ error: 'Property not found' });
    if (!property.landlordId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await property.deleteOne();
    res.json({ message: 'Property deleted' });
  } catch (err) { next(err); }
};
```

---

### `server/routes/propertyRoutes.js` (route, request-response)

**Analog:** `server/routes/authRoutes.js` (exact role match)

**Full analog** (`server/routes/authRoutes.js` lines 1–13):
```javascript
import { Router } from 'express';
import { register, walletLogin, adminLogin, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRegister, validateWalletLogin, validateAdminLogin } from '../middleware/validateMiddleware.js';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/wallet-login', validateWalletLogin, walletLogin);
router.post('/admin-login', validateAdminLogin, adminLogin);
router.get('/me', protect, getMe);

export default router;
```

**Patterns to replicate exactly:**
1. `import { Router } from 'express'`
2. Named imports for all controller functions
3. `const router = Router()`
4. Chain middleware left to right: `router.method(path, middleware1, middleware2, controller)`
5. `export default router`

**Target route file shape:**
```javascript
import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { multerUpload } from '../middleware/uploadMiddleware.js';
import {
  createProperty, getProperties, getPropertyById,
  updateProperty, deleteProperty, approveProperty, rejectProperty,
} from '../controllers/propertyController.js';

const router = Router();

router.get('/',                  getProperties);
router.get('/:id',               getPropertyById);
router.post('/',                 protect, authorize('landlord'), multerUpload.array('images', 10), createProperty);
router.put('/:id',               protect, authorize('landlord'), multerUpload.array('images', 10), updateProperty);
router.delete('/:id',            protect, authorize('landlord'), deleteProperty);
router.patch('/:id/approve',     protect, authorize('admin'), approveProperty);
router.patch('/:id/reject',      protect, authorize('admin'), rejectProperty);

export default router;
```

---

### `server/index.js` (modification — mount property router)

**Analog:** itself (lines 7–41)

**Existing mount pattern** (`server/index.js` lines 7–41):
```javascript
import authRoutes from './routes/authRoutes.js';
// ...
app.use('/api/auth', authRoutes);

// 404 for any unmatched route
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
// Centralized error handler — MUST be last middleware
app.use(errorHandler);
```

**What to add** (insert between the existing `app.use('/api/auth', ...)` line and the 404 handler):
```javascript
import propertyRoutes from './routes/propertyRoutes.js';
// ...
app.use('/api/properties', propertyRoutes);
```

**Critical:** The 404 catch-all and `errorHandler` must remain the last two middleware — the new router mounts before them.

---

### `server/.env` (modification — add Cloudinary vars)

**Analog:** itself (existing pattern: `KEY=value` one per line)

**Lines to add:**
```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

### `src/pages/MainFlow/Home/Home.jsx` (modification — wire featured properties)

**Analog:** `src/context/WalletContext.jsx` for the `useState` + `useEffect` + localStorage pattern

**useState + useEffect API call pattern** (`src/context/WalletContext.jsx` lines 1–22):
```javascript
import React, { createContext, useState, useContext, useEffect } from "react";
// ...
const [token, setToken] = useState(() => {
  const savedToken = localStorage.getItem('authToken');
  return savedToken ? JSON.parse(savedToken) : null;
});
useEffect(() => {
  localStorage.setItem('authToken', JSON.stringify(token));
}, [token]);
```

**What to add to Home.jsx:** Add `useState` + `useEffect` hooks at the top of the component to fetch the first 3–4 active properties and pass them as a prop to `PropertyListings`. The `PropertyListings` component currently has its own internal mock data — it will need to accept a `properties` prop instead (see PropertyListings modification below).

**Target addition inside Home component:**
```javascript
import { useState, useEffect } from "react";
import { api } from "../../../utils/api";

// Inside Home():
const [featuredProperties, setFeaturedProperties] = useState([]);
useEffect(() => {
  api.get('/properties?status=active&limit=4&page=1')
    .then((data) => setFeaturedProperties(data.properties))
    .catch(() => {});  // silent fail — hero page should not break on API error
}, []);
```

Then pass to `PropertyListings`:
```jsx
<PropertyListings totalItems={4} properties={featuredProperties} />
```

---

### `src/pages/Pages/latestproperty/LatestProperty.jsx` (modification — real data + search/filter/pagination)

**Analog:** `src/pages/AdminFlow/PropertiesManagement.jsx` (search + filter + state management pattern)

**State initialization pattern** (`src/pages/AdminFlow/PropertiesManagement.jsx` lines 8–26):
```javascript
const [properties, setProperties] = useState(listings);
const [searchTerm, setSearchTerm] = useState("");
const [filterStatus, setFilterStatus] = useState("all");
const [isModalOpen, setIsModalOpen] = useState(false);
// ...
```

**Filter pattern** (`src/pages/AdminFlow/PropertiesManagement.jsx` lines 28–34):
```javascript
const filteredProperties = properties.filter((p) => {
  const matchesSearch =
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.location.toLowerCase().includes(searchTerm.toLowerCase());
  const matchesStatus = filterStatus === "all" || p.status === filterStatus;
  return matchesSearch && matchesStatus;
});
```

**What changes:** Server-side filtering replaces the client-side filter above. State drives `useEffect` query params. Pagination state is added.

**Target state block for LatestProperty:**
```javascript
import { useState, useEffect } from "react";
import { api } from "../../../utils/api";
import toast from "react-hot-toast";

const [properties, setProperties] = useState([]);
const [loading, setLoading]       = useState(true);
const [page, setPage]             = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [search, setSearch]         = useState('');
const [filters, setFilters]       = useState({ type: '', minRent: '', maxRent: '', beds: '' });

useEffect(() => {
  setLoading(true);
  const params = new URLSearchParams({ page, limit: 9, ...filters });
  if (search) params.set('search', search);
  api.get(`/properties?${params}`)
    .then(({ properties, pages }) => {
      setProperties(properties);
      setTotalPages(pages);
    })
    .catch(() => toast.error('Failed to load properties'))
    .finally(() => setLoading(false));
}, [page, search, filters]);
```

**Existing `PropertyListings` sub-component** currently uses `item.address`, `item.price`, `item.sqft` (old mock fields). When wiring, those field references must change to `item.location`, `item.rent`, `item.area`, and thumbnail becomes `item.images?.[0]` instead of `item.image`.

---

### `src/pages/Pages/propertydetail/PropertyDetail.jsx` (modification — fetch real property by ID)

**Analog:** itself (the `useParams` + `useEffect` + local state structure at lines 208–227 is the base to transform)

**Existing local state pattern** (`src/pages/Pages/propertydetail/PropertyDetail.jsx` lines 208–227):
```javascript
const { id } = useParams();
const location = useLocation();
const initialProperty = location.state?.property || propertiesData[0];
const [propertyData, setPropertyData] = useState(initialProperty);
const [mainImage, setMainImage] = useState(initialProperty?.images?.[0] || "");

useEffect(() => {
  let property;
  if (id && !location.state?.property) {
    property = propertiesData.find((p) => p.id === parseInt(id));
  } else if (location.state?.property) {
    property = location.state.property;
  } else {
    property = propertiesData[0];
  }
  if (property) {
    setPropertyData(property);
    setMainImage(property.images?.[0] || property.image || "");
  }
}, [id, location.state]);
```

**What changes:** Replace the entire `propertiesData` array and the `useEffect` lookup with an API fetch. Remove all `house1`–`house6` local image imports (lines 14–19).

**Target replacement pattern:**
```javascript
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../../utils/api";
import toast from "react-hot-toast";

const { id } = useParams();
const [propertyData, setPropertyData] = useState(null);
const [loading, setLoading] = useState(true);
const [mainImage, setMainImage] = useState('');

useEffect(() => {
  if (!id) return;
  api.get(`/properties/${id}`)
    .then((property) => {
      setPropertyData(property);
      setMainImage(property.images?.[0] || '');
    })
    .catch(() => toast.error('Property not found'))
    .finally(() => setLoading(false));
}, [id]);
```

**Field name changes in JSX** (lines 241–321):
- `propertyData.price` → `propertyData.rent` (display as `PKR ${propertyData.rent?.toLocaleString()}/mo`)
- `propertyData.sqft` → `propertyData.area`
- `propertyData.ownerName` → `propertyData.landlordName`
- `propertyData.ownerRating` → no direct equivalent yet — remove or show placeholder
- `property.images` is already an array — `ImageGallery` usage unchanged

---

### `src/pages/LandlordFlow/LandlordProperties.jsx` (modification — CRUD via real API + multipart upload)

**Analog:** itself (the modal + form pattern, lines 1–404, is the base to extend)

**Existing form state pattern** (`src/pages/LandlordFlow/LandlordProperties.jsx` lines 7–29):
```javascript
const emptyForm = {
  title: "", type: "", location: "", price: "", rent: "",
  beds: "", baths: "", area: "", status: "pending", image: null,
};

export default function LandlordProperties() {
  const [properties, setProperties] = useState(listings.slice(0, 3));
  const [formData, setFormData] = useState(emptyForm);
  const fileInputRef = useRef(null);
  // ...
}
```

**Existing handleSave (local-only, to be replaced)** (`src/pages/LandlordFlow/LandlordProperties.jsx` lines 58–70):
```javascript
const handleSave = () => {
  if (isEditMode) {
    setProperties((prev) =>
      prev.map((p) => (p.id === selectedProperty.id ? { ...p, ...formData } : p))
    );
  } else {
    setProperties((prev) => [
      ...prev,
      { ...formData, id: `L${Date.now()}`, ownerName: "You" },
    ]);
  }
  setIsModalOpen(false);
};
```

**What changes:**
1. Remove `import { listings } from '../../constant/mockdata'`
2. Add `useEffect` to fetch landlord's own properties on mount
3. Replace `handleSave` with async function using `fetch()` directly (NOT `api.post()`) for multipart upload
4. Add `features` field (textarea, comma-separated) and multi-image upload support
5. Remove `price` field from form — use only `rent` (per D-05)
6. Remove `status` select from form — landlord cannot set their own status (security, Pitfall 5)
7. Add `isSaving` state to disable Save button during upload

**Multipart submit pattern** (from RESEARCH.md Pattern 5 — no analog in codebase yet):
```javascript
import { useWallet } from "../../context/WalletContext";
const { token } = useWallet();

const handleSave = async () => {
  setIsSaving(true);
  try {
    const body = new FormData();
    formData.imageFiles.forEach((file) => body.append('images', file));
    body.append('title',       formData.title);
    body.append('type',        formData.type);
    body.append('location',    formData.location);
    body.append('rent',        formData.rent);
    body.append('beds',        formData.beds);
    body.append('baths',       formData.baths);
    body.append('area',        formData.area);
    body.append('description', formData.description);
    body.append('features',    JSON.stringify(
      formData.features.split(',').map((f) => f.trim()).filter(Boolean)
    ));
    const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const url  = isEditMode ? `${BASE}/properties/${selectedProperty._id}` : `${BASE}/properties`;
    const method = isEditMode ? 'PUT' : 'POST';
    const res  = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      // DO NOT set Content-Type — browser sets multipart boundary automatically
      body,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    toast.success(isEditMode ? 'Property updated' : 'Property submitted for review');
    setIsModalOpen(false);
    fetchMyProperties(); // reload list
  } catch (err) {
    toast.error(err.message);
  } finally {
    setIsSaving(false);
  }
};
```

**Fetch own properties pattern:**
```javascript
const fetchMyProperties = () => {
  api.get('/properties/mine')  // or GET /properties?landlordId=me handled server-side
    .then(({ properties }) => setProperties(properties))
    .catch(() => toast.error('Failed to load properties'));
};
useEffect(() => { fetchMyProperties(); }, []);
```

**Note:** The server needs a `GET /api/properties/mine` endpoint (or query param) that filters by `req.user._id`. This is a required addition to `propertyController.js` — the existing `getProperties` controller can add a `landlordId` param check.

---

### `src/pages/AdminFlow/PropertiesManagement.jsx` (modification — fetch real listings + approve/reject)

**Analog:** itself (the table + filter + modal pattern is the base to extend)

**Existing action buttons** (`src/pages/AdminFlow/PropertiesManagement.jsx` lines 216–234):
```jsx
<div className="flex items-center justify-center gap-1 sm:gap-2">
  <button onClick={() => handleOpenModal(property)} className="p-1 sm:p-2 hover:bg-brand-light rounded transition" title="Edit">
    <Edit2 size={14} className="sm:w-4 sm:h-4 text-brand" />
  </button>
  <button onClick={() => handleDelete(property.id)} className="p-1 sm:p-2 hover:bg-danger-bg rounded transition" title="Delete">
    <Trash2 size={14} className="sm:w-4 sm:h-4 text-danger" />
  </button>
</div>
```

**What changes:**
1. Remove `import { listings } from '../../constant/mockdata'`
2. Add `useEffect` to fetch all properties (no status filter — admin sees all)
3. Add Approve and Reject buttons for rows where `property.status === 'pending'`
4. Remove the "Add Property" button header (admin should not create listings — per RESEARCH.md Open Question 1 recommendation)
5. Wire Delete to `api.delete('/properties/:id')`

**Approve/reject handler pattern:**
```javascript
import { api } from "../../utils/api";
import toast from "react-hot-toast";

const handleApprove = async (id) => {
  try {
    await api.patch(`/properties/${id}/approve`);
    setProperties((prev) =>
      prev.map((p) => p._id === id ? { ...p, status: 'active' } : p)
    );
    toast.success('Property approved');
  } catch (err) {
    toast.error(err.message);
  }
};

const handleReject = async (id) => {
  try {
    await api.patch(`/properties/${id}/reject`);
    setProperties((prev) =>
      prev.map((p) => p._id === id ? { ...p, status: 'rejected' } : p)
    );
    toast.success('Property rejected');
  } catch (err) {
    toast.error(err.message);
  }
};
```

**Approve/Reject JSX to add** (inside the actions cell, conditional on status):
```jsx
{property.status === 'pending' && (
  <>
    <button
      onClick={() => handleApprove(property._id)}
      className="p-1 sm:p-2 hover:bg-success-bg rounded transition"
      title="Approve"
    >
      <Check size={14} className="text-success" />
    </button>
    <button
      onClick={() => handleReject(property._id)}
      className="p-1 sm:p-2 hover:bg-danger-bg rounded transition"
      title="Reject"
    >
      <XCircle size={14} className="text-danger" />
    </button>
  </>
)}
```

**Fetch all properties pattern:**
```javascript
useEffect(() => {
  api.get('/properties?limit=100&page=1')  // admin fetches all statuses — backend must not default-filter to active
    .then(({ properties }) => setProperties(properties))
    .catch(() => toast.error('Failed to load properties'));
}, []);
```

**Note:** The backend `getProperties` controller must support an `all` status option or check if requester is admin before applying the default `status: 'active'` filter.

---

### `src/components/AdminModal/AdminModal.jsx` (modification — scrollable body, no structural change)

**Analog:** itself (lines 1–77)

**Current modal structure** (`src/components/AdminModal/AdminModal.jsx` lines 29–77) — the shell is reused unchanged. The `children` slot accepts any form content.

**What changes:** The modal shell itself does NOT need to be modified. The landlord property form is passed as `children` to `<AdminModal>`. The modal already supports `isSaving` prop (line 62 `disabled={isSaving}`) which will be wired to the async save state.

**Existing isSaving prop** (lines 7–13):
```javascript
export default function AdminModal({
  isOpen, title, onClose, onSave, children,
  saveLabel = "Save", cancelLabel = "Cancel",
  isSaving = false,   // ← already exists, use this
}) {
```

**Usage in LandlordProperties — no modal change needed:**
```jsx
<AdminModal
  isOpen={isModalOpen}
  title={isEditMode ? "Edit Property" : "Add New Property"}
  onClose={() => setIsModalOpen(false)}
  onSave={handleSave}
  saveLabel={isEditMode ? "Update" : "Create"}
  isSaving={isSaving}    // ← wire the new state
>
  {/* landlord property form as children */}
</AdminModal>
```

---

## Shared Patterns

### Authentication — `protect` + `authorize`
**Source:** `server/middleware/authMiddleware.js` (lines 4–25)
**Apply to:** All mutation routes in `propertyRoutes.js`

```javascript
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

**Usage on routes:** `protect, authorize('landlord')` or `protect, authorize('admin')` as middleware chain before controller.

---

### Error Handling — Centralized Handler
**Source:** `server/middleware/errorMiddleware.js` (lines 1–12)
**Apply to:** All controller functions via `next(err)` in catch blocks

```javascript
export const errorHandler = (err, req, res, next) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ error: `${field} already exists` });
  }
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({ error: message });
  }
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
};
```

**Controller compliance:** Every async controller must end with `} catch (err) { next(err); }` — no inline 500 responses.

---

### Frontend API Calls — `api` utility
**Source:** `src/utils/api.js` (lines 1–28)
**Apply to:** All frontend pages making JSON requests (get, patch, delete)

```javascript
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => {
  const raw = localStorage.getItem('authToken');
  return raw ? JSON.parse(raw) : null;
};

export const api = {
  post:  (path, body) => request(path, { method: 'POST',  body: JSON.stringify(body) }),
  get:   (path)       => request(path, { method: 'GET' }),
  put:   (path, body) => request(path, { method: 'PUT',   body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
};
```

**Exception:** `api.post()` and `api.put()` must NOT be used for image uploads (sets `Content-Type: application/json`, breaking multipart). Use raw `fetch()` with `Authorization` header only for those calls.

---

### Frontend Role Guard — `useWallet` hook
**Source:** `src/context/WalletContext.jsx` (lines 57–63)
**Apply to:** LandlordProperties (check `role === 'landlord'`), PropertiesManagement (check `role === 'admin'`)

```javascript
export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
};
// Usage: const { role, token } = useWallet();
```

---

### Frontend Toast Notifications
**Apply to:** All API call error paths in pages

```javascript
import toast from "react-hot-toast";
// On error:
toast.error('Failed to load properties');
// On success:
toast.success('Property submitted for review');
```

---

### Frontend Loading State Pattern
**Apply to:** All pages that fetch data on mount

```javascript
const [loading, setLoading] = useState(true);
// In useEffect:
setLoading(true);
api.get('...')
  .then(...)
  .catch(...)
  .finally(() => setLoading(false));
// In JSX:
{loading ? <p>Loading...</p> : <ActualContent />}
```

---

### MongoDB `_id` vs UI `id` Alignment
**Source:** `src/constant/mockdata.js` (line 4 — mock uses string `id`, Mongo returns `_id`)
**Apply to:** All frontend pages after wiring

Mock data uses `id` (string `"L001"`). MongoDB returns `_id` (ObjectId, serialized as hex string). All `property.id` references in existing JSX must become `property._id`. Key props: `key={property._id}`, navigation: `to={/property/${property._id}}`.

---

## No Analog Found

All files have close analogs in the codebase. No files require falling back to RESEARCH.md patterns exclusively — though the multipart `fetch()` upload pattern (RESEARCH.md Pattern 5) has no frontend analog yet and must be implemented fresh.

---

## Field Name Migration Reference

| UI Currently Uses | API Returns | Action Required |
|-------------------|-------------|-----------------|
| `property.id` | `property._id` | Update all key props and navigation links |
| `property.address` | `property.location` | Update PropertyListings component |
| `property.price` | `property.rent` | Update display label and field reference |
| `property.sqft` | `property.area` | Update PropertyListings component |
| `property.ownerName` | `property.landlordName` | Update PropertyDetail and card components |
| `property.image` (single) | `property.images[0]` | Update all thumbnail renders |
| n/a | `property.description` | New field — add to PropertyDetail if not shown |
| n/a | `property.features` | Already shown in PropertyDetail as array |

---

## Metadata

**Analog search scope:** `server/` (all subdirs), `src/pages/`, `src/components/AdminModal/`, `src/context/`, `src/utils/`, `src/constant/`
**Files read:** 15
**Pattern extraction date:** 2026-06-02
