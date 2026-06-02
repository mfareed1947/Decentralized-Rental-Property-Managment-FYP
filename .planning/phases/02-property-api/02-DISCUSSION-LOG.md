# Phase 2: Property API — Discussion Log

**Date:** 2026-06-02
**Mode:** --chain (interactive discuss → auto plan+execute)

---

## Area 1: Image Storage

| Question | Options | Selected |
|----------|---------|----------|
| Where should property images be stored? | Cloudinary / Local disk / AWS S3 | **Cloudinary** |
| How many images per property listing? | Up to 5 / Up to 10 / No limit | **Up to 10** |
| Upload timing | On form submit / Instant upload on pick | **On form submit** |

---

## Area 2: Property Model Fields

| Question | Options | Selected |
|----------|---------|----------|
| Add description field? | Yes / No | **Yes** |
| GPS coordinates for map? | No — text string only / Yes — lat/lng | **No — text string only** |
| Features/amenities array? | Yes — string array / No | **Yes** |
| Status when landlord creates listing | pending (admin must approve) / active immediately | **pending** |
| Landlord name storage | Denormalize name + userId / Store only userId | **Denormalize name + userId** |
| price vs rent fields | Both price + rent / Rent only | **Rent only** |
| Property types | Residential, Commercial, Luxury, Land / Residential + Commercial / Freeform | **Residential, Commercial, Luxury, Land** |

---

## Area 3: Frontend Wiring Scope

| Question | Options | Selected |
|----------|---------|----------|
| Which pages get wired? | LatestProperty / PropertyDetail / LandlordProperties / PropertiesManagement | **All 4** |
| Landlord CRUD form style | Modal / Dedicated page | **Modal** |
| Pagination | Paginate 9–12/page / Load all | **Paginate** |
| Wire Home featured section? | Yes / No | **Yes** |

---

## Area 4: Search & Filter Approach

| Question | Options | Selected |
|----------|---------|----------|
| Keyword search implementation | MongoDB text index / Regex / Elasticsearch | **MongoDB text index** |
| Single vs separate endpoints | One GET /api/properties with params / Separate search + filter | **One endpoint** |
| Filter dimensions | Location keyword + Type + Rent range + Beds | **All 4** |

---

## Claude's Discretion Items

None — all decisions were made by the user.

---

## Deferred Ideas

- GPS coordinates / map geocoding → Phase 5+
- Baths filter dimension → not in scope for Phase 2
