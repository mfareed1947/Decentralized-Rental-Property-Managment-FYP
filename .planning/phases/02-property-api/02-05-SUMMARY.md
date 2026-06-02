---
phase: 02-property-api
plan: "05"
subsystem: frontend-wiring
tags: [react, api-integration, property-listings, admin, browse, search, filter, pagination]
dependency_graph:
  requires: [02-03, 02-04]
  provides: [guest-browse-flow, admin-approve-reject-flow, property-detail-view, home-featured-section]
  affects: [PropertyListings, Home, LatestProperty, PropertyDetail, PropertiesManagement]
tech_stack:
  added: []
  patterns: [useEffect-fetch, URLSearchParams-query-builder, optimistic-UI-update, loading-guard]
key_files:
  created: []
  modified:
    - src/components/PropertyListings/PropertyListings.jsx
    - src/pages/MainFlow/Home/Home.jsx
    - src/pages/Pages/latestproperty/LatestProperty.jsx
    - src/pages/Pages/propertydetail/PropertyDetail.jsx
    - src/pages/AdminFlow/PropertiesManagement.jsx
decisions:
  - "PropertyListings accepts optional 'properties' prop (propData) with fallback to internal mock for backward compatibility"
  - "LatestProperty renders its own property grid directly instead of delegating to PropertyListings, enabling independent search/filter UI"
  - "PropertiesManagement removes all admin-create functionality — admin role limited to approve/reject/delete"
  - "PropertyDetail removes useLocation state-based lookup entirely; all data comes from API fetch by id"
  - "LocationMap receives empty string for mapUrl (GPS deferred per D-06); renders 'Map not available' placeholder"
metrics:
  duration: "~20 minutes"
  completed: "2026-06-02T18:43:27Z"
  tasks_completed: 3
  files_changed: 5
---

# Phase 2 Plan 5: Frontend API Wiring Summary

Wire all four guest/admin read-path pages to the real MongoDB backend, replacing mock data and local house image imports with live API calls using correct property field names (area/location/rent/landlordName/images[]).

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Update PropertyListings to accept real API data via props | fd0ac84 | PropertyListings.jsx |
| 2 | Wire Home featured section and LatestProperty browse page | 1d95825 | Home.jsx, LatestProperty.jsx |
| 3 | Wire PropertyDetail to API and add admin approve/reject | 5f35705 | PropertyDetail.jsx, PropertiesManagement.jsx |

## What Was Built

**PropertyListings.jsx** — Added optional `properties` prop (`propData`). Removed house1-6 local image imports. Fixed all field names: `item.address→item.location`, `item.price→PKR ${item.rent}/mo`, `item.sqft→item.area`, `item.image→item.images?.[0]`, `item.id→item._id ?? item.id`. Renders placeholder gradient div when no image URL present.

**Home.jsx** — Added `useState`/`useEffect` to fetch 4 active properties on mount via `api.get('/properties?limit=4&page=1')`. Passes `properties={featuredProperties}` to PropertyListings; falls back to internal mock while fetch is in-flight.

**LatestProperty.jsx** — Complete rewrite. Replaced PropertyListings delegation with own fetch loop and grid. State: `page`, `totalPages`, `search`, `filters` (type/minRent/maxRent/beds). Builds `URLSearchParams` on each `[page, search, filters]` change. Search input, type select, minRent/maxRent number inputs, beds select. Prev/Next pagination buttons. Renders loading/empty/grid states.

**PropertyDetail.jsx** — Removed 182-line `propertiesData` array, all house1-6 imports, `useLocation` state-based lookup. Fetches real property by URL param `id` via `api.get('/properties/${id}')`. Shows `landlordName`, `rent` as `PKR X/mo`, `area` as sqft. Loading and not-found guards before render. LocationMap receives empty `mapUrl` (GPS deferred).

**PropertiesManagement.jsx** — Removed mockdata import, `useRef`, `AdminModal`, Add Property button, edit/save functionality. Fetches all properties via `api.get('/properties?status=all&limit=100&page=1')`. `handleApprove` calls `api.patch('/properties/:id/approve')` with optimistic state update. `handleReject` calls `api.patch('/properties/:id/reject')`. Approve/Reject buttons appear only for `status === 'pending'` rows. `handleDelete` uses `api.delete`. Renamed "Price" column to "Rent", displays `PKR ${property.rent}/mo`.

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

**LocationMap** receives `mapUrl=""` in PropertyDetail — renders "Map not available" placeholder. GPS coordinates deferred to Phase 5+ per D-06 (accepted, intentional). This does not prevent the plan's goal (property data display) from being achieved.

**Landlord rating stars** in PropertyDetail — renders static grey stars and "—" text. Rating system deferred to Phase 5. Listed as "Coming soon" UI stub.

## Threat Surface Scan

No new network endpoints introduced by this plan. All API calls consume existing endpoints established in plan 02-03. Security enforcement for `PATCH /api/properties/:id/approve` and `PATCH /api/properties/:id/reject` is handled server-side by `protect + authorize('admin')` middleware (T-02-15 mitigated).

## Self-Check: PASSED

- src/components/PropertyListings/PropertyListings.jsx — FOUND
- src/pages/MainFlow/Home/Home.jsx — FOUND
- src/pages/Pages/latestproperty/LatestProperty.jsx — FOUND
- src/pages/Pages/propertydetail/PropertyDetail.jsx — FOUND
- src/pages/AdminFlow/PropertiesManagement.jsx — FOUND
- Commit fd0ac84 — FOUND
- Commit 1d95825 — FOUND
- Commit 5f35705 — FOUND
