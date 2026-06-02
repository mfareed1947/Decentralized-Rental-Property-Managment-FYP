# Phase 2: Property API - Research

**Researched:** 2026-06-02
**Domain:** Express REST API, Mongoose, Cloudinary image upload, MongoDB text search, React frontend wiring
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Cloudinary for image storage. Env vars: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **D-02:** Maximum 10 images per listing, stored as array of Cloudinary URLs.
- **D-03:** Upload on form submit (not instant-on-pick). No orphaned images if landlord cancels.
- **D-04:** Property fields: `title`, `type` (enum), `location` (string), `rent` (number), `beds`, `baths`, `area`, `description`, `features` (string array), `images` (string array of Cloudinary URLs), `status` (enum), `landlordId` (ObjectId ref User), `landlordName` (denormalized string), `createdAt`, `updatedAt`.
- **D-05:** No separate `price` field — rental platform only, monthly `rent` only.
- **D-06:** No GPS coordinates — `location` is plain text string.
- **D-07:** `type` enum: `Residential`, `Commercial`, `Luxury`, `Land`.
- **D-08:** `status` enum: `pending`, `active`, `inactive`, `rejected`. New listings start as `pending`.
- **D-09:** Denormalize landlord name: store `landlordName` string alongside `landlordId`.
- **D-10:** `features` is a string array.
- **D-11:** Wire all four pages: LatestProperty, PropertyDetail, LandlordProperties, PropertiesManagement.
- **D-12:** Home page featured properties section wired to real API (first 3–4 approved listings).
- **D-13:** Landlord CRUD uses modal form — reuse/extend existing AdminModal component pattern.
- **D-14:** Guest browsing paginated at 9 per page.
- **D-15:** Single endpoint: `GET /api/properties` with query params `search`, `type`, `minRent`, `maxRent`, `beds`, `page`, `limit`.
- **D-16:** Keyword search uses MongoDB text index on `location` and `title` fields.
- **D-17:** Filter dimensions: location keyword, property type, rent range (min/max), beds count.

### Claude's Discretion
None specified — all implementation details are locked.

### Deferred Ideas (OUT OF SCOPE)
- GPS coordinates / geocoding / map integration (Phase 5+)
- SIWE for wallet linking (Phase 3)
- Baths filter dimension
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PROP-01 | Landlord can create a property listing with title, type, location, rent, beds, baths, area, images | Mongoose schema + multipart form POST, Cloudinary upload stream |
| PROP-02 | Property listings persist in MongoDB (replace all mock data) | Property model + frontend replaces static imports with api.get() calls |
| PROP-03 | Guest can search properties by location keyword | MongoDB text index on title+location, $text query in GET handler |
| PROP-04 | Guest can filter by price range, property type, beds | Dynamic query builder appends minRent/maxRent/type/beds to Mongoose filter |
| PROP-05 | Property images uploaded to server/cloud and served via URL | Cloudinary upload returns secure_url; stored in Property.images array |
| PROP-06 | Admin can approve or reject a landlord's listing | PATCH /api/properties/:id/approve and /reject endpoints, protect+authorize('admin') |
</phase_requirements>

---

## Summary

Phase 2 replaces the entire static mock-data layer with a real MongoDB-backed property API. The backend adds one Mongoose model (`Property`), one router (`propertyRoutes.js`), one controller (`propertyController.js`), and a Cloudinary upload middleware — all following the exact patterns established in Phase 1. The frontend swaps local `listings` imports for `api.get()`/`api.post()` calls across four pages.

The single most important technical finding is that **`multer-storage-cloudinary@4.0.0` is incompatible with `cloudinary@2.x`** — its peer dependency is `cloudinary@^1.21.0`. The correct approach for this stack is multer with `memoryStorage()` plus a direct `cloudinary.uploader.upload()` call converting the buffer to a base64 data URI. This is the official Cloudinary-documented pattern for Node.js + Multer.

The frontend `api.js` utility sends `Content-Type: application/json` unconditionally. Image upload requires `multipart/form-data`, so the frontend must call `fetch()` directly (omitting `Content-Type` so the browser sets it with the boundary) or extend `api.js` with a `postForm()` method.

**Primary recommendation:** Use `multer.memoryStorage()` + `cloudinary.uploader.upload(dataURI)` in a dedicated upload middleware. Keep upload and property creation as a single POST endpoint — client sends `multipart/form-data` with files and JSON fields together.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Property CRUD (create/edit/delete) | API / Backend | Database | Business logic + ownership check belong server-side |
| Image upload to Cloudinary | API / Backend | CDN / Static | Multer parses multipart, server streams to Cloudinary — never upload directly from browser (exposes API secret) |
| Text search + filter query | API / Backend | Database | Dynamic query built server-side; MongoDB text index evaluated by DB |
| Admin approve/reject | API / Backend | — | Status mutation gated by `authorize('admin')` middleware |
| Guest browsing / pagination | Frontend (React) | API / Backend | UI drives pagination state; API delivers paginated response |
| Property form (landlord CRUD) | Frontend (React) | API / Backend | Modal form in React; submits multipart/form-data to API |
| Image preview (before upload) | Browser / Client | — | `URL.createObjectURL()` for instant local preview; real URL only after submit |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| multer | 2.1.1 | Parse `multipart/form-data` in Express | De-facto Express file upload middleware |
| cloudinary | 2.10.0 | Upload images to Cloudinary CDN, get back secure URLs | Official Cloudinary SDK; v2 is current major |
| mongoose | 9.6.2 | Already installed — Property model uses same connection | Established in Phase 1 |
| express | 5.2.1 | Already installed — property routes mount to existing app | Established in Phase 1 |

[VERIFIED: npm registry — multer@2.1.1, cloudinary@2.10.0, multer-storage-cloudinary@4.0.0]

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| express-validator | 7.3.2 | Input validation middleware | Validate POST body fields (already used pattern in Phase 1 with custom validateMiddleware) |

[VERIFIED: npm registry — express-validator@7.3.2]

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| cloudinary v2 direct upload | multer-storage-cloudinary | multer-storage-cloudinary@4 only supports cloudinary@^1.x — incompatible with installed cloudinary@2.x |
| memoryStorage + base64 | diskStorage + file path | Disk approach requires cleanup on failure; memory approach is stateless and simpler |
| MongoDB text index | Regex search with $regex | $regex doesn't use indexes, degrades at scale; text index is O(log n) |

**Installation (server directory):**
```bash
npm install multer cloudinary
```

**Version verification:**
```
multer: 2.1.1 (verified 2026-06-02)
cloudinary: 2.10.0 (verified 2026-06-02)
```

---

## Architecture Patterns

### System Architecture Diagram

```
[Landlord Browser]                [Guest Browser]
      |                                 |
      | POST /api/properties            | GET /api/properties?search=&type=&minRent=&beds=&page=
      | multipart/form-data             |
      |                                 |
      v                                 v
[Express server/index.js]
      |
      +-- app.use('/api/properties', propertyRoutes)
      |
[propertyRoutes.js]
      |
      +-- POST /           → protect + authorize('landlord') → multerUpload.array('images',10) → createProperty
      +-- GET /            → (public) → getProperties
      +-- GET /:id         → (public) → getPropertyById
      +-- PUT /:id         → protect + authorize('landlord') → multerUpload.array('images',10) → updateProperty
      +-- DELETE /:id      → protect + authorize('landlord') → deleteProperty
      +-- PATCH /:id/approve → protect + authorize('admin') → approveProperty
      +-- PATCH /:id/reject  → protect + authorize('admin') → rejectProperty
      |
[propertyController.js]
      |
      +-- createProperty: upload images to Cloudinary → save Property doc
      +-- getProperties: build dynamic query → text search + filters → paginate
      +-- approveProperty: findById + set status='active'
      +-- rejectProperty: findById + set status='rejected'
      |
      +-- [Cloudinary Upload]          [MongoDB Atlas M0]
          secure_url → images[]        Property collection
```

### Recommended Project Structure (additions to server/)
```
server/
├── config/
│   ├── db.js                    # existing
│   └── cloudinary.js            # NEW — configure cloudinary SDK
├── middleware/
│   ├── authMiddleware.js        # existing
│   ├── errorMiddleware.js       # existing
│   ├── validateMiddleware.js    # existing
│   └── uploadMiddleware.js      # NEW — multer memoryStorage instance
├── models/
│   ├── User.js                  # existing
│   └── Property.js              # NEW
├── controllers/
│   ├── authController.js        # existing
│   └── propertyController.js    # NEW
└── routes/
    ├── authRoutes.js            # existing
    └── propertyRoutes.js        # NEW
```

### Pattern 1: Cloudinary Config Module
**What:** Export configured cloudinary instance from a single module; all upload calls import from here.
**When to use:** Any server code that calls cloudinary.uploader.*
```javascript
// server/config/cloudinary.js
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;
// Source: Cloudinary official Node.js SDK docs — cloudinary.com/documentation/node_integration
```

### Pattern 2: Multer Memory Storage + Base64 Upload
**What:** multer holds file in RAM; controller converts buffer to base64 data URI and calls cloudinary.uploader.upload().
**When to use:** POST /api/properties and PUT /api/properties/:id

```javascript
// server/middleware/uploadMiddleware.js
import multer from 'multer';
export const multerUpload = multer({ storage: multer.memoryStorage() });

// server/controllers/propertyController.js  (upload helper)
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
// Source: cloudinary.com/blog/guest_post/upload-images-to-cloudinary-with-node-js-and-react [VERIFIED: WebFetch]
```

### Pattern 3: Mongoose Property Schema
**What:** Schema with text index on title+location for $text queries.
```javascript
// server/models/Property.js
import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  type:         { type: String, enum: ['Residential','Commercial','Luxury','Land'], required: true },
  location:     { type: String, required: true, trim: true },
  rent:         { type: Number, required: true, min: 0 },
  beds:         { type: Number, default: 0, min: 0 },
  baths:        { type: Number, default: 0, min: 0 },
  area:         { type: Number, default: 0, min: 0 },
  description:  { type: String, default: '' },
  features:     [{ type: String }],
  images:       [{ type: String }],
  status:       { type: String, enum: ['pending','active','inactive','rejected'], default: 'pending' },
  landlordId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  landlordName: { type: String, required: true },
}, { timestamps: true });

propertySchema.index({ title: 'text', location: 'text' });

export default mongoose.model('Property', propertySchema);
// Source: Mongoose docs (schema definition and index API) [VERIFIED: codebase pattern from User.js]
```

### Pattern 4: Dynamic Query Builder
**What:** Build a MongoDB filter object by conditionally adding fields from query params.
**When to use:** GET /api/properties controller

```javascript
// server/controllers/propertyController.js — getProperties
export const getProperties = async (req, res, next) => {
  try {
    const { search, type, minRent, maxRent, beds, page = 1, limit = 9, status } = req.query;

    const filter = {};

    // Only show active listings to public; admin can pass status param
    if (!status) {
      filter.status = 'active';
    } else {
      filter.status = status;
    }

    if (search) {
      filter.$text = { $search: search };
    }
    if (type) {
      filter.type = type;
    }
    if (minRent || maxRent) {
      filter.rent = {};
      if (minRent) filter.rent.$gte = Number(minRent);
      if (maxRent) filter.rent.$lte = Number(maxRent);
    }
    if (beds) {
      filter.beds = Number(beds);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [properties, total] = await Promise.all([
      Property.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Property.countDocuments(filter),
    ]);

    res.json({
      properties,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
};
// Source: MongoDB $text docs [VERIFIED: WebFetch from mongodb.com/docs/manual/reference/operator/query/text]
```

### Pattern 5: Frontend multipart/form-data POST
**What:** The existing `api.js` utility always sets `Content-Type: application/json`. Image upload must bypass it.
**When to use:** LandlordProperties create/edit submit handler.

```javascript
// In LandlordProperties.jsx handleSave — call directly with fetch, not api.post()
const submitProperty = async (formData, token) => {
  const body = new FormData();
  // Append file objects (from <input type="file" multiple>)
  formData.imageFiles.forEach((file) => body.append('images', file));
  // Append JSON fields as plain strings
  body.append('title', formData.title);
  body.append('type', formData.type);
  body.append('location', formData.location);
  body.append('rent', formData.rent);
  body.append('beds', formData.beds);
  body.append('baths', formData.baths);
  body.append('area', formData.area);
  body.append('description', formData.description);
  body.append('features', JSON.stringify(formData.features));

  const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/properties`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    // DO NOT set Content-Type — browser sets it with boundary automatically
    body,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  return data;
};
// Source: MDN FormData API [ASSUMED — standard browser API behavior]
```

### Pattern 6: Admin Approve/Reject Endpoints
**What:** Minimal PATCH endpoints that only mutate `status`.
```javascript
// propertyController.js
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

export const rejectProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );
    if (!property) return res.status(404).json({ error: 'Property not found' });
    res.json(property);
  } catch (err) { next(err); }
};
// Source: Phase 1 controller pattern [VERIFIED: codebase — authController.js]
```

### Pattern 7: Frontend Pages — Replacing Mock Data
**What:** Each page currently imports from `../../constant/mockdata` or has inline data. Replace with useEffect + api call.

```javascript
// Pattern used in every wired page
const [properties, setProperties] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  api.get('/properties?status=active&limit=9&page=1')
    .then(data => setProperties(data.properties))
    .catch(() => toast.error('Failed to load properties'))
    .finally(() => setLoading(false));
}, []);
// Source: Phase 1 frontend wiring pattern [VERIFIED: codebase — api.js]
```

### Anti-Patterns to Avoid
- **Direct browser-to-Cloudinary upload:** Never expose `CLOUDINARY_API_SECRET` to the browser. All uploads go through the Express server.
- **multer-storage-cloudinary with cloudinary v2:** Peer dependency mismatch — do not install this package. Use memoryStorage + direct upload.
- **Combining $text with $or:** MongoDB restricts `$text` — it cannot appear inside `$or` unless all branches are indexed. Build `$text` at the root filter level only.
- **Missing Content-Type boundary on FormData:** Never manually set `Content-Type: multipart/form-data` — the browser must set it (with the boundary string). Omit the header entirely.
- **Storing landlord's status filter in admin page:** Admin PropertiesManagement should fetch all statuses (no default `status='active'` filter). Pass `status=all` or omit the param and handle it server-side.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Multipart form parsing | Custom body parser for files | `multer` | Handles encoding, memory limits, MIME type validation |
| Image CDN & storage | Local disk file serving | `cloudinary` SDK | CDN delivery, automatic image optimization, persistent URLs |
| File buffer to upload | Custom base64 stream | `cloudinary.uploader.upload(dataURI)` | Official SDK handles chunking, retries, error mapping |
| Pagination | Manual slice + count | Mongoose `.skip()` + `.limit()` + `countDocuments()` | Atomic, uses index; hand-rolled has off-by-one bugs |
| Text search | `$regex` on title/location | MongoDB text index + `$text` | Regex doesn't use index; $text is O(log n) with full-text relevance |

**Key insight:** Cloudinary upload is deceptively simple but has edge cases (MIME type detection, upload size limits, partial failures on multiple files). The SDK handles all of these; a custom implementation misses them.

---

## Common Pitfalls

### Pitfall 1: multer-storage-cloudinary Peer Dependency Mismatch
**What goes wrong:** Installing `multer-storage-cloudinary` alongside `cloudinary@2.x` causes runtime errors because the storage engine imports cloudinary@v1 internals.
**Why it happens:** `multer-storage-cloudinary@4.0.0` declares `peerDependencies: { cloudinary: "^1.21.0" }`. cloudinary@2 broke the internal API.
**How to avoid:** Do NOT install `multer-storage-cloudinary`. Use `multer.memoryStorage()` and call `cloudinary.uploader.upload()` directly in the controller.
**Warning signs:** `TypeError: cloudinary.uploader is not a function` or missing method errors at startup.

[VERIFIED: npm registry — `npm view multer-storage-cloudinary peerDependencies` returns `{ cloudinary: '^1.21.0' }`]

### Pitfall 2: Content-Type Header Conflict on FormData
**What goes wrong:** If `Content-Type: application/json` (or any manual `Content-Type`) is set when sending FormData, the boundary string is missing and Express/multer cannot parse the request body — files arrive as empty.
**Why it happens:** The `api.js` utility always adds `Content-Type: application/json`. FormData requires `Content-Type: multipart/form-data; boundary=<generated>`.
**How to avoid:** For image upload requests, call `fetch()` directly and omit `Content-Type` from headers entirely. Browser sets it with the correct boundary automatically.
**Warning signs:** `req.files` is undefined or empty in the controller despite files being selected in the UI.

[VERIFIED: codebase — api.js line 10-14 always sets Content-Type: application/json]

### Pitfall 3: MongoDB Atlas M0 Text Index Limit
**What goes wrong:** MongoDB Atlas M0 (free tier) limits the number of indexes per collection. Creating multiple indexes carelessly hits the cap.
**Why it happens:** M0 allows a maximum of 3 indexes per collection (including the default `_id` index). A text index counts as one.
**How to avoid:** The Property model should define only the text index on `{title, location}`. Do not add additional single-field indexes unless there is a demonstrated query need. The text index supports the compound case.
**Warning signs:** `MongoServerError: Index build failed — too many indexes` on model sync.

[ASSUMED — M0 index limits. The 3-index limit is a known M0 constraint but was not verified against current Atlas documentation in this session.]

### Pitfall 4: $text Cannot Be Combined with $or
**What goes wrong:** Attempting `{ $or: [...], $text: { $search: 'term' } }` throws a MongoDB error.
**Why it happens:** MongoDB requires all clauses in `$or` to be covered by an index when `$text` is present. The general pattern is simply not allowed.
**How to avoid:** Place `$text` at the root filter level alongside other equality/range operators. Never nest it inside `$or`.
**Warning signs:** `MongoServerError: text index required for $text query` or similar at query time.

[VERIFIED: mongodb.com/docs/manual/reference/operator/query/text — "Cannot use $text inside $or"]

### Pitfall 5: Landlord Can Change Their Own status Field
**What goes wrong:** If the create/update endpoint blindly applies all body fields to the Property document, a landlord could set `status: 'active'` themselves, bypassing admin approval.
**Why it happens:** Spreading `req.body` directly into the update object.
**How to avoid:** Whitelist fields in the controller — never copy `status` from `req.body` in landlord-facing endpoints. Only admin approve/reject routes touch `status`.
**Warning signs:** Listings appear in guest browsing immediately after creation without admin action.

[VERIFIED: codebase analysis — LandlordProperties.jsx currently has status field in formData which would be sent to the API]

### Pitfall 6: PropertyDetail Page Uses Hardcoded Local Image Imports
**What goes wrong:** `PropertyDetail.jsx` imports `house1.jpg`–`house6.jpg` from local assets and uses them as the `images` array. These will need to be replaced with real Cloudinary URLs.
**Why it happens:** The page was built with static mock data baked in as local imports, not from a passed prop.
**How to avoid:** When wiring PropertyDetail, fetch the property by `id` from `GET /api/properties/:id` and use `property.images` (Cloudinary URLs). Remove local house image imports.
**Warning signs:** Page shows placeholder images even after backend is wired.

[VERIFIED: codebase — PropertyDetail.jsx lines 14-19 import house1-house6 as local images]

### Pitfall 7: PropertiesManagement Admin Page Has No Approve/Reject Buttons
**What goes wrong:** The existing `PropertiesManagement.jsx` only has Edit and Delete actions. There are no Approve or Reject buttons to wire to the new endpoints.
**Why it happens:** The component was built as a placeholder with mock data and generic CRUD.
**How to avoid:** Add Approve/Reject action buttons to the admin table rows for properties in `pending` status. Wire them to `api.patch('/properties/:id/approve')` and `api.patch('/properties/:id/reject')`.
**Warning signs:** PROP-06 cannot be satisfied without these UI controls.

[VERIFIED: codebase — PropertiesManagement.jsx lines 216-234 only has Edit2 and Trash2 action buttons]

---

## Code Examples

### Mounting the property router in server/index.js
```javascript
import propertyRoutes from './routes/propertyRoutes.js';
// ...after existing routes:
app.use('/api/properties', propertyRoutes);
// Source: Phase 1 pattern [VERIFIED: codebase — server/index.js line 41]
```

### Property route file structure
```javascript
// server/routes/propertyRoutes.js
import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { multerUpload } from '../middleware/uploadMiddleware.js';
import {
  createProperty, getProperties, getPropertyById,
  updateProperty, deleteProperty, approveProperty, rejectProperty
} from '../controllers/propertyController.js';

const router = Router();

router.get('/',     getProperties);
router.get('/:id',  getPropertyById);
router.post('/',    protect, authorize('landlord'), multerUpload.array('images', 10), createProperty);
router.put('/:id',  protect, authorize('landlord'), multerUpload.array('images', 10), updateProperty);
router.delete('/:id', protect, authorize('landlord'), deleteProperty);
router.patch('/:id/approve', protect, authorize('admin'), approveProperty);
router.patch('/:id/reject',  protect, authorize('admin'), rejectProperty);

export default router;
// Source: Phase 1 pattern [VERIFIED: codebase — authRoutes.js]
```

### Multi-image upload loop in createProperty controller
```javascript
// Upload all files in parallel
const imageUrls = await Promise.all(
  (req.files || []).map(uploadToCloudinary)
);
// Then create the document:
const property = await Property.create({
  title, type, location, rent: Number(rent),
  beds: Number(beds), baths: Number(baths), area: Number(area),
  description, features: JSON.parse(features || '[]'),
  images: imageUrls,
  landlordId: req.user._id,
  landlordName: req.user.name,
  status: 'pending',
});
// Source: Cloudinary official pattern + codebase analysis [VERIFIED]
```

### Frontend pagination state pattern (for LatestProperty)
```javascript
const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [search, setSearch] = useState('');
const [filters, setFilters] = useState({ type: '', minRent: '', maxRent: '', beds: '' });

useEffect(() => {
  const params = new URLSearchParams({ page, limit: 9, ...filters });
  if (search) params.set('search', search);
  api.get(`/properties?${params}`)
    .then(({ properties, pages }) => {
      setProperties(properties);
      setTotalPages(pages);
    });
}, [page, search, filters]);
// Source: Phase 1 frontend pattern [VERIFIED: codebase — api.js]
```

---

## Field Alignment: Mock Data vs API Response

The mock `listings` array and the UI components use specific field names. The API must return compatible field names.

| UI Expects (from mockdata/pages) | MongoDB Field | Notes |
|----------------------------------|---------------|-------|
| `id` (string) | `_id` (ObjectId) | Frontend must use `property._id` or alias in API response |
| `title` | `title` | Direct match |
| `type` | `type` | Direct match |
| `location` | `location` | Direct match |
| `rent` | `rent` | Direct match |
| `beds` | `beds` | Direct match |
| `baths` | `baths` | Direct match |
| `area` | `area` | Direct match (UI shows as sqft) |
| `status` | `status` | Direct match |
| `ownerName` | `landlordName` | UI uses `ownerName` in some places — must update UI references to `landlordName` |
| `image` (single) | `images` (array) | UI must switch to `property.images[0]` for thumbnail |
| `images` (array) | `images` | PropertyDetail uses array directly — matches |
| `price` | NOT IN MODEL | UI has `property.price` display — must remove or set to 0/omit |
| `sqft` | `area` | PropertyListings component uses `sqft` — must update to `area` |

**Critical:** `PropertyListings.jsx` uses `item.sqft` (not `area`), `item.address` (not `location`), and `item.price` (not `rent`). These component props must be updated when the component is wired to real data.

**Critical:** `PropertyDetail.jsx` has `propertyData.price` displayed as ETH amount — this must be replaced with `propertyData.rent` formatted as PKR/month, per D-05.

[VERIFIED: codebase — PropertyListings.jsx lines 131-134, PropertyDetail.jsx line 256]

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| multer-storage-cloudinary (v2/v3) | cloudinary v2 SDK direct upload | cloudinary SDK v2 release (2023) | multer-storage-cloudinary incompatible; use memoryStorage pattern |
| cloudinary v1 (`require('cloudinary').v2`) | cloudinary v2 (`import { v2 as cloudinary }`) | cloudinary@2.0 (2023) | Different import path and config API |
| `mongoose.createIndex()` | Schema `.index()` method | Mongoose 6+ | Declarative index definition on schema |

**Deprecated/outdated:**
- `multer-storage-cloudinary`: incompatible with cloudinary@2.x (peer dep locked to ^1.21.0)
- cloudinary v1 `require('cloudinary').v2` pattern: replaced by `import { v2 as cloudinary } from 'cloudinary'`

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | MongoDB Atlas M0 allows maximum 3 indexes per collection (including _id) | Common Pitfalls — Pitfall 3 | If limit is higher, the warning is unnecessarily cautious; if lower, model design needs review |
| A2 | `api.js` does not need a new `postForm()` method — calling `fetch()` directly in components is sufficient | Code Examples — Pattern 5 | If the project adds an API abstraction requirement, a helper should be added to api.js |
| A3 | Express 5.x (installed) handles async controller errors without explicit `next(err)` wrapping | Architecture Patterns | If project relies on Express 4 error handling convention, try/catch + next(err) is still correct and safe either way |

---

## Open Questions (RESOLVED)

1. **Admin PropertiesManagement — should admin also be able to create properties?**
   - What we know: The existing PropertiesManagement page has an "Add Property" button that opens a create modal.
   - What's unclear: The CONTEXT.md only defines admin approve/reject. The create button in the admin page may need to be hidden or wired differently.
   - Recommendation: Hide the "Add Property" button on the admin PropertiesManagement page (admin should not create listings). Only expose approve/reject actions on pending listings.
   - **RESOLVED:** Admin does NOT create properties. The "Add Property" button is removed from PropertiesManagement. Admin UI shows only approve/reject actions on pending listings (implemented in 02-05).

2. **DELETE endpoint — should deleting a property also delete Cloudinary images?**
   - What we know: Cloudinary charges per stored asset on paid plans. M0 is test-only.
   - What's unclear: CONTEXT.md does not address Cloudinary cleanup on delete.
   - Recommendation: For this phase, skip Cloudinary cleanup on delete (complexity vs value). The images array URLs become orphaned but this is acceptable for development. Flag for Phase 7 (deployment cleanup).
   - **RESOLVED:** Skip Cloudinary image cleanup on delete for Phase 2. Images become orphaned URLs but acceptable for development/testnet. Flagged for Phase 7 (implemented in 02-03).

3. **Features field — does the landlord form support free-text features or a fixed checklist?**
   - What we know: D-10 says "string array — landlord selects from checklist or types freeform."
   - What's unclear: The current LandlordProperties modal has no `features` field at all.
   - Recommendation: Add a simple textarea that accepts comma-separated values, split on submit into the string array. Defer checklist UI to a polish pass.
   - **RESOLVED:** Comma-separated textarea in the landlord form; split to string array on submit via `features.split(',').map(f => f.trim()).filter(Boolean)` (implemented in 02-04).

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Server runtime | ✓ | (runs existing server) | — |
| MongoDB Atlas M0 | Property persistence | ✓ | Connected via MONGO_URI | — |
| Cloudinary account | Image upload | ✗ (needs account + env vars) | — | Cannot upload images without account; landlord must set up free account |
| multer (npm) | File parsing | ✗ (not yet installed) | 2.1.1 available | — |
| cloudinary (npm) | Image upload | ✗ (not yet installed) | 2.10.0 available | — |

**Missing dependencies with no fallback:**
- Cloudinary account credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) — must be created at cloudinary.com (free tier sufficient). Wave 0 must add these to `server/.env`.

**Missing dependencies with fallback:**
- None — multer and cloudinary npm packages are one `npm install` away.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | None currently installed in server/ |
| Config file | none — see Wave 0 |
| Quick run command | `npm test` (once installed) |
| Full suite command | `npm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PROP-01 | POST /api/properties creates document in MongoDB with correct fields | Integration | manual curl / Postman — no automated test framework installed | ❌ Wave 0 |
| PROP-02 | GET /api/properties returns real documents, not mock data | Integration | manual verification | ❌ Wave 0 |
| PROP-03 | GET /api/properties?search=Clifton returns matching results | Integration | manual curl | ❌ Wave 0 |
| PROP-04 | GET /api/properties?type=Luxury&minRent=5000 returns filtered results | Integration | manual curl | ❌ Wave 0 |
| PROP-05 | POST response contains `images` array with https://res.cloudinary.com URLs | Integration | manual verification | ❌ Wave 0 |
| PROP-06 | PATCH /approve changes status to active; guest browse returns it | Integration | manual curl sequence | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** Manual curl test of the endpoint added in that task
- **Per wave merge:** Run full API sequence: create property → admin approve → guest browse → verify in UI
- **Phase gate:** All 5 Phase 2 success criteria verified manually before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] No test framework installed in `server/` — decide whether to add (jest/vitest for unit tests) or rely on manual integration testing for this phase
- [ ] `server/.env` needs `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` added

*(The project has no existing test infrastructure in server/ — Wave 0 should decide scope of test automation for this phase given time constraints.)*

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | JWT via existing `protect` middleware |
| V3 Session Management | yes | JWT in localStorage — existing pattern from Phase 1 |
| V4 Access Control | yes | `authorize('landlord')` / `authorize('admin')` middleware on mutations |
| V5 Input Validation | yes | Whitelist fields in controller; validate rent/beds/baths as numbers |
| V6 Cryptography | no | No new crypto — Cloudinary API secret is server-side only |

### Known Threat Patterns for this Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Landlord sets own status to 'active' | Elevation of privilege | Never copy `status` from `req.body` in landlord routes; only admin routes mutate status |
| Arbitrary file type upload (script disguised as image) | Tampering | multer `fileFilter` to reject non-image MIME types; Cloudinary also validates server-side |
| Mass assignment (unknown fields in req.body) | Tampering | Explicitly destructure only allowed fields from `req.body` in controller |
| Unauthenticated property mutation | Spoofing | All mutation routes wrapped with `protect` + `authorize()` middleware |
| Cloudinary credentials in frontend | Information disclosure | Never expose `CLOUDINARY_API_SECRET` to browser; all uploads go through Express |
| Landlord deletes another landlord's property | Elevation of privilege | Delete controller must check `property.landlordId.equals(req.user._id)` before deleting |

---

## Project Constraints (from CLAUDE.md)

- No inline CSS — Tailwind utility classes only
- Functional components with hooks only — no class components
- Component files under 300 lines — split if larger
- No comments unless WHY is non-obvious
- PascalCase for component files; camelCase for utils
- Routes defined in `src/routes/Routes.jsx`; page components in `src/pages/[Flow]/`
- Use Lucide-react for icons where possible
- State management via React Context (global) or useState (local) — no external state library
- `src/utils/api.js` is the established Axios-equivalent (fetch-based) — use for all API calls except multipart uploads
- Backend: ESM modules (`import`/`export`) — no CommonJS `require()`
- Server structure: `routes/*.js` → `controllers/*.js` → `models/*.js`
- Auth middleware pattern: `protect` (JWT) + `authorize(...roles)` from `server/middleware/authMiddleware.js`
- Error handling: all controller functions use `try/catch + next(err)`; centralized handler in `errorMiddleware.js`

---

## Sources

### Primary (HIGH confidence)
- npm registry (`npm view` commands) — multer@2.1.1, cloudinary@2.10.0, multer-storage-cloudinary@4.0.0 peer deps verified
- Codebase (direct file read) — server/index.js, User.js, authController.js, authRoutes.js, authMiddleware.js, api.js, WalletContext.jsx, all frontend pages and components
- mongodb.com/docs/manual/reference/operator/query/text — $text query syntax and $or restriction verified

### Secondary (MEDIUM confidence)
- cloudinary.com/blog/guest_post/upload-images-to-cloudinary-with-node-js-and-react — memoryStorage + base64 upload pattern confirmed via WebFetch

### Tertiary (LOW confidence)
- MongoDB Atlas M0 3-index limit — training knowledge not verified against current Atlas documentation in this session (tagged [ASSUMED])

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all package versions verified via npm registry
- Architecture: HIGH — follows exact Phase 1 patterns verified in codebase
- Cloudinary upload pattern: HIGH — verified via official Cloudinary blog (WebFetch)
- $text query behavior: HIGH — verified via official MongoDB docs (WebFetch)
- Pitfalls: HIGH for 6/7 — verified in codebase or official docs; Pitfall 3 (M0 index limit) is MEDIUM

**Research date:** 2026-06-02
**Valid until:** 2026-07-02 (packages stable; check cloudinary SDK if >30 days)
