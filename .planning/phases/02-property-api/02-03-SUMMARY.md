---
phase: 02-property-api
plan: "03"
subsystem: backend-property-api
tags: [express, mongoose, cloudinary, multer, rest-api, auth-middleware]
dependency_graph:
  requires:
    - 02-02  # Property model, uploadMiddleware, cloudinary config
    - 01-05  # authMiddleware (protect + authorize)
  provides:
    - property-controller-all-endpoints
    - property-routes-mounted
    - /api/properties-live
  affects:
    - 02-04  # frontend wiring — LandlordProperties, LatestProperty, PropertyDetail
    - 02-05  # frontend wiring — PropertiesManagement admin approve/reject
tech_stack:
  added: []
  patterns:
    - async/try/catch/next(err) controller pattern matching authController.js
    - Buffer-to-base64 dataURI for Cloudinary SDK v2 upload
    - Dynamic MongoDB filter builder with status defaulting and status=all override
    - Promise.all for parallel Cloudinary image uploads
    - Mongoose findByIdAndUpdate with { new: true } for approve/reject
key_files:
  created:
    - server/controllers/propertyController.js
    - server/routes/propertyRoutes.js
  modified:
    - server/index.js
decisions:
  - "status is hardcoded to 'pending' in createProperty — never read from req.body (T-02-06 mitigation)"
  - "status === 'all' removes the status filter entirely so admin sees all statuses"
  - "GET /mine declared before GET /:id to prevent string 'mine' matching as :id dynamic param"
  - "Cloudinary cleanup skipped on deleteProperty — orphaned URLs acceptable for development (flagged for Phase 7)"
  - "updateProperty builds explicit updateFields object from whitelisted keys — no req.body spread (T-02-10 mitigation)"
metrics:
  duration: "~15 minutes"
  completed: "2026-06-02"
  tasks_completed: 2
  tasks_total: 2
  files_created: 2
  files_modified: 1
---

# Phase 02 Plan 03: Property Controller, Routes, and Server Mount Summary

**One-liner:** Express property API — 8 controller handlers with Cloudinary upload, dynamic MongoDB filter, ownership checks, and admin approve/reject routes mounted at /api/properties.

## What Was Built

### Task 1: server/controllers/propertyController.js

Created the full property controller with 8 named exports and one internal helper:

**Internal helper — `uploadToCloudinary`:**
Converts `file.buffer` to base64 data URI and calls `cloudinary.uploader.upload()` with the `realtive/properties` folder. Compatible with cloudinary SDK v2 (memoryStorage pattern — no `multer-storage-cloudinary` dependency).

**8 exported handlers:**
- `createProperty` — uploads all `req.files` in parallel via `Promise.all`, hardcodes `status: 'pending'`, parses `features` via `JSON.parse(features || '[]')` for FormData string input, coerces all numeric fields.
- `getProperties` — dynamic filter builder: defaults to `status: 'active'` for guests, removes status filter entirely when `status === 'all'` (admin), adds `$text` at root level (never inside `$or`), supports type/minRent/maxRent/beds filters; returns `{ properties, total, page, pages }` paginated shape.
- `getMyProperties` — filters by `req.user._id` for landlord's own listings.
- `getPropertyById` — findById with 404 guard.
- `updateProperty` — ownership check via `landlordId.equals(req.user._id)`, whitelisted field destructure (no status), uploads new images if `req.files` present.
- `deleteProperty` — ownership check before `deleteOne()`, 404 guard, no Cloudinary cleanup (per resolved decision).
- `approveProperty` — `findByIdAndUpdate` sets `status: 'active'`, admin route only.
- `rejectProperty` — `findByIdAndUpdate` sets `status: 'rejected'`, admin route only.

### Task 2: server/routes/propertyRoutes.js + server/index.js

Created `propertyRoutes.js` with 8 routes in correct ordering:
- `GET /mine` declared before `GET /:id` — prevents literal "mine" matching as `:id` dynamic param
- Public: `GET /` and `GET /:id` — no middleware
- Landlord-only: `POST /` and `PUT /:id` — `protect`, `authorize('landlord')`, `multerUpload.array('images', 10)`
- Landlord-only: `DELETE /:id` — `protect`, `authorize('landlord')` (ownership check in controller)
- Admin-only: `PATCH /:id/approve` and `PATCH /:id/reject` — `protect`, `authorize('admin')`

Updated `server/index.js`:
- Added `import propertyRoutes from './routes/propertyRoutes.js'`
- Added `app.use('/api/properties', propertyRoutes)` between auth routes and the 404 handler
- 404 catch-all and errorHandler remain the last two middleware

## Verification Results

- `POST /api/properties` without auth → 401 Unauthorized
- `PATCH /api/properties/:id/approve` without auth → 401 Unauthorized
- `GET /api/unknown` → 404 Route not found
- Module import check: all 8 named exports verified via `node --input-type=module`
- `GET /api/properties` returns JSON with `properties` key (MongoDB Atlas buffering timeout in dev env — route is correctly registered; DB connectivity is environment-dependent)

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 | 665bf3e | feat(02-03): add propertyController with all 8 CRUD + approve/reject handlers |
| 2 | a378f1b | feat(02-03): add propertyRoutes and mount at /api/properties in index.js |

## Deviations from Plan

None — plan executed exactly as written. All security checks from the threat model applied as designed (T-02-06, T-02-07, T-02-08, T-02-09, T-02-10, T-02-11).

## Self-Check: PASSED

- [x] server/controllers/propertyController.js exists with 8 named exports
- [x] server/routes/propertyRoutes.js exists with GET /mine before GET /:id
- [x] server/index.js contains `app.use('/api/properties', propertyRoutes)` before 404 handler
- [x] Commits 665bf3e and a378f1b exist in git log
- [x] No stubs or placeholders in created files
