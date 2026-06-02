# Phase 2: Property API - Context

**Gathered:** 2026-06-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Replace all mock property data with a real MongoDB-backed API. Landlords create and manage listings (with Cloudinary image uploads). Guests browse, search, and filter approved listings. Admins approve or reject pending listings. Four frontend pages get wired to real data: LatestProperty, PropertyDetail, LandlordProperties, and PropertiesManagement.

</domain>

<decisions>
## Implementation Decisions

### Image Storage
- **D-01:** Use **Cloudinary** for image storage. Needs env vars: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **D-02:** Maximum **10 images per listing**, stored as an array of Cloudinary URLs in the Property document.
- **D-03:** Upload happens **on form submit** (not instant-on-pick). No orphaned images if landlord cancels.

### Property Data Model
- **D-04:** Fields: `title`, `type` (enum), `location` (string), `rent` (monthly, number), `beds`, `baths`, `area` (sqft), `description` (freeform text), `features` (string array), `images` (string array of Cloudinary URLs), `status` (enum), `landlordId` (ObjectId ref to User), `landlordName` (denormalized string), `createdAt`, `updatedAt`.
- **D-05:** **No separate `price` field** — this is a rental platform; only monthly `rent` matters.
- **D-06:** **No GPS coordinates** — `location` is a plain text string (e.g. "Clifton, Karachi"). Map integration deferred.
- **D-07:** `type` enum values: `Residential`, `Commercial`, `Luxury`, `Land`.
- **D-08:** `status` enum values: `pending`, `active`, `inactive`, `rejected`. New listings start as **`pending`** — admin must approve before guests see them.
- **D-09:** **Denormalize landlord name**: store `landlordName` string alongside `landlordId` to avoid join on every listing fetch.
- **D-10:** `features` is a **string array** (e.g. `["Parking", "Pool", "Gym"]`). Landlord selects from a checklist or types freeform.

### Frontend Wiring Scope
- **D-11:** Wire **all four pages** to real API this phase:
  1. `LatestProperty` — guest browsing with search/filter
  2. `PropertyDetail` — full property view from real data
  3. `LandlordProperties` — landlord CRUD (create, edit, delete own listings)
  4. `PropertiesManagement` (admin) — fetch all listings, approve/reject pending
- **D-12:** Home page **featured properties section** also wired to real API (fetches first 3–4 approved listings).
- **D-13:** Landlord CRUD uses a **modal form** (not a separate route). Reuse or extend the existing `AdminModal` component pattern.
- **D-14:** Guest browsing is **paginated** — 9 listings per page. API accepts `?page=1&limit=9`.

### Search & Filter
- **D-15:** **Single endpoint**: `GET /api/properties` accepts all query params — `search`, `type`, `minRent`, `maxRent`, `beds`, `page`, `limit`. Backend builds a dynamic MongoDB query from whichever params are present.
- **D-16:** Keyword search uses a **MongoDB text index** on `location` and `title` fields (`$text: { $search: keyword }`).
- **D-17:** Filter dimensions supported this phase: location keyword, property type, rent range (min/max), beds count.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project & Requirements
- `.planning/PROJECT.md` — roles (Guest/Landlord/Admin), core value, key decisions
- `.planning/REQUIREMENTS.md` — PROP-01 through PROP-06 acceptance criteria
- `.planning/ROADMAP.md` — Phase 2 success criteria (5 items)

### Phase 1 Patterns (carry forward)
- `server/index.js` — Express app structure, middleware mounting pattern
- `server/models/User.js` — Mongoose model pattern (schema, indexes, timestamps)
- `server/middleware/authMiddleware.js` — JWT auth middleware pattern
- `server/middleware/errorMiddleware.js` — Error handler pattern
- `server/controllers/authController.js` — Controller pattern (async/await, try/catch)
- `server/routes/authRoutes.js` — Router pattern

### Frontend Patterns
- `src/utils/api.js` — Axios instance with JWT header injection (reuse for property API calls)
- `src/context/WalletContext.jsx` — Auth state context (check role for route guards)
- `src/pages/Pages/latestproperty/LatestProperty.jsx` — Page to wire to real data
- `src/pages/Pages/propertydetail/PropertyDetail.jsx` — Page to wire to real data
- `src/pages/LandlordFlow/LandlordProperties.jsx` — Page to wire + add CRUD
- `src/pages/AdminFlow/PropertiesManagement.jsx` — Page to wire + approve/reject
- `src/components/AdminModal/AdminModal.jsx` — Modal component to reuse for landlord property form
- `src/constant/mockdata.js` — Mock data shape (reference for field alignment)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AdminModal` component: existing modal pattern — extend for the landlord property creation/edit form.
- `src/utils/api.js`: Axios instance already injects JWT — use for all property API calls.
- `src/constant/mockdata.js` `listings` array: defines the exact shape of data the UI already expects — align the MongoDB schema and API response to match these fields.
- `WalletContext`: exposes `user` (with `role`) — use to gate landlord/admin actions in the UI.

### Established Patterns
- All backend routes follow: `server/routes/*.js` → `server/controllers/*.js` → `server/models/*.js`.
- Auth middleware exported from `server/middleware/authMiddleware.js` — wrap protected property routes with it.
- MongoDB Atlas M0 free cluster already connected via `server/config/db.js`.
- Frontend API calls go through `src/utils/api.js` (Axios instance at `http://localhost:5000/api`).

### Integration Points
- New `server/models/Property.js` model connects to existing MongoDB Atlas cluster.
- New `server/routes/propertyRoutes.js` mounts at `/api/properties` in `server/index.js`.
- Cloudinary upload middleware slots in before the property controller — `multer` + `cloudinary` upload stream.
- Frontend pages swap `import { listings } from '../../constant/mockdata'` for `api.get('/properties')` calls.
- Admin `PropertiesManagement` page needs two extra endpoints: `PATCH /api/properties/:id/approve` and `PATCH /api/properties/:id/reject`.

</code_context>

<specifics>
## Specific Ideas

- The mock data `listings` array in `mockdata.js` is the ground truth for field names the UI already uses — the API response objects should align with those field names wherever possible to minimize UI changes.
- The admin dashboard pie chart uses property type labels: `Residential`, `Commercial`, `Luxury`, `Land` — the enum must match exactly.
- Paginate at 9 per page (fits a 3-column grid cleanly).

</specifics>

<deferred>
## Deferred Ideas

- GPS coordinates / geocoding for the location map — deferred to Phase 5+.
- SIWE (Sign-In with Ethereum) for wallet linking — already deferred from Phase 1 to Phase 3.
- Baths filter dimension — only beds, type, rent range, and keyword are in scope for Phase 2 search.

</deferred>

---

*Phase: 2-Property API*
*Context gathered: 2026-06-02*
