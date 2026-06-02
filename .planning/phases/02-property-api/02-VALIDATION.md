---
phase: 2
slug: property-api
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-02
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None installed in server/ — manual curl/Postman for this phase |
| **Config file** | none — see Wave 0 |
| **Quick run command** | `curl -s http://localhost:5000/api/properties | jq .` |
| **Full suite command** | Manual API sequence: create → approve → browse → verify UI |
| **Estimated runtime** | ~2 minutes (manual) |

---

## Sampling Rate

- **After every task commit:** Run quick curl against the endpoint added in that task
- **After every plan wave:** Run full API sequence: POST create property → PATCH approve → GET browse → verify in browser
- **Before `/gsd-verify-work`:** All 5 Phase 2 success criteria verified manually
- **Max feedback latency:** ~2 minutes

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | PROP-01 | T-landlord-status | Landlord cannot set status='active' | manual | `curl -X POST /api/properties` (check status=pending in response) | ❌ W0 | ⬜ pending |
| 02-01-02 | 01 | 1 | PROP-05 | T-file-upload | Only image MIME types accepted | manual | `curl -F images=@test.jpg /api/properties` (verify Cloudinary URL in response) | ❌ W0 | ⬜ pending |
| 02-02-01 | 02 | 1 | PROP-02 | — | Real properties returned, no mock data | manual | `curl /api/properties` (verify _id fields, not L001 format) | ❌ W0 | ⬜ pending |
| 02-02-02 | 02 | 1 | PROP-03 | — | Text search returns matching results | manual | `curl "/api/properties?search=Clifton"` | ❌ W0 | ⬜ pending |
| 02-02-03 | 02 | 1 | PROP-04 | — | Filter by type/rent/beds works | manual | `curl "/api/properties?type=Luxury&minRent=5000"` | ❌ W0 | ⬜ pending |
| 02-03-01 | 03 | 2 | PROP-06 | T-admin-auth | Only admin can approve/reject | manual | `curl -X PATCH /api/properties/:id/approve` without token → 401 | ❌ W0 | ⬜ pending |
| 02-04-01 | 04 | 2 | PROP-02 | — | Frontend shows real data, no mock imports | manual | Open browser, verify property IDs are MongoDB ObjectIds | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` to `server/.env`
- [ ] `npm install multer cloudinary` in `server/` directory
- [ ] Verify server starts without errors after package install

*No automated test framework being added this phase — manual integration testing via curl sequences.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Property images appear as Cloudinary URLs in browser | PROP-05 | Requires real Cloudinary account + live upload | 1. Create property via landlord form with images. 2. Check PropertyDetail shows images from res.cloudinary.com domain |
| Approved property appears in guest browse | PROP-06 | Requires browser UI + auth flow | 1. Admin approves listing. 2. Guest opens LatestProperty page. 3. Property appears in list |
| Landlord cannot self-approve | Security | Auth role check | 1. POST /api/properties as landlord with status:'active' in body. 2. Verify DB shows status:'pending' |
| Pagination works correctly | PROP-02 | Requires multiple properties in DB | Seed 10+ properties, verify page=1 returns 9, page=2 returns remaining |

---

## Validation Sign-Off

- [ ] All tasks have manual verify steps documented above
- [ ] Wave 0 Cloudinary credentials added before any upload test
- [ ] Security: landlord status bypass tested
- [ ] Security: unauthenticated mutation returns 401
- [ ] Frontend pages verified in browser (no mock data visible)
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
