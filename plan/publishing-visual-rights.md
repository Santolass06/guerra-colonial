# Publishing note — visual historical/rights register (revision 4)

**Date:** 2026-12-23 · **Owner:** Research/Assets + Legal/Publishing/Licensing cell · **Authoritative source:** `research/sources/visual-rights-register.json` · **Status:** informational, not legal advice. **No G6 closure, exact-commit or external rights-clearance claim. The Lead full gate is green; process items await that exact commit.**

Revision 4 addresses the independent revision-3 NO-SHIP findings and subsequently received independent **SHIP**. The implementing cell could not read the review report from its environment, so its counts were derived from current product references, credits, notices, manifests and disk; the Lead then obtained the independent hash-pinned review separately. A gate-state addendum records the later green full gate without closing any process item before the exact product commit.

## 1. Current state — derived inventory

- **58 distributed-referenced assets** = **49 referenced public files** (43 portrait files: 16 JPEGs + 27 wired SVGs; 6 place/document files) + **9 referenced map layers**.
- **1 distributed-unwired asset:** neto (OI-09). **9 alternate-unreferenced SVG files** (OI-10). **1 removed traceability row:** `spinola.jpg`, expected absent and not a coverage failure.
- **59 public media files** = 53 portrait files + 6 place files = 49 referenced + 1 unwired + 9 alternates. The 68 inventory rows comprise 58 referenced + 1 unwired + 9 alternates; the removed row is separate.
- **44 PORTRAITS definitions:** 43 render-referenced; neto sole unwired. **17 photo-backed definitions:** 16 render-referenced. **27 illustration-backed definitions:** all 27 render-referenced. **6 place entries, 6 theatre maps, 25 unique strategic-marker flags.**
- **23 actual credit rows:** 17 portrait JPEG credits + 6 place/document credits. **17 current JPEGs**, 16 render-referenced. The wired Spínola SVG has illustration labelling and no photographer credit/sourceUrl/licenceUrl/changeNote.
- `portraits-manifest.json` remains partial: **9 entries (8 photo + 1 Spínola illustration)**. OI-11 remains open; credits and notices are independently checked against all current files.

## 2. Rights and source semantics

Every asset now separates:

1. `provenanceStatus` / `provenanceNote` — source/date/label/historical checks only.
2. `rightsStatus` / `rightsNote` — rights-open, licence-recorded or rights-cleared.
3. `rightsEvidence` — recorded source/licence evidence plus explicit `clearanceReference`, `clearanceVerified` and `clearanceReview` (reviewer/date/evidenceFile/obligationsClosed) fields. A clearance claim also needs a repo-local JSON record matching assetId/reference/reviewer/date and recording verified/closed flags.
4. `obligations` — attribution, shareAlike, changeNotice and permission states with notes.
5. Separate source, rights, process and register-wide ref collections.

Current derived totals are **23 source-checked / 45 source-open** assets and **62 rights-open / 6 licence-recorded / 0 rights-cleared** assets across the 68 current inventory rows. The separate removed Spínola traceability row is excluded from those totals and is also removed/rights-open, not cleared. There are **10 assets with asset-specific rights refs**, **60 with register-wide rights caveats**, **62 with open obligations**, **46 with any asset-specific source/rights open ref**, and **10 process-linked distributed assets**. These metrics overlap and are not additive.

All current rows have `clearanceReference: null`, `clearanceVerified: false`, `clearanceReview: null` and `externalRecheck: false`. A recorded licence tag, source-checked status, original authorship, fictional label or absence of a photographer credit is **not** rights clearance. `licence-recorded` itself is not a clearance determination. The validator’s JSON clearance-record check proves internal consistency only, not legal sufficiency or external truth.

Examples: Bissau is source-checked but rights-open (OI-06); moniz is source-checked but rights-open under OI-21; fictional illustrations are source-checked where applicable but rights-open under OI-22; lisboa is source-open under OI-16 while remaining licence-recorded under its recorded CC BY evidence.

## 3. Open items and gate state

| Category | Count | IDs |
|---|---:|---|
| Asset-specific source/provenance | **7** | OI-09, OI-10, OI-12, OI-13, OI-14, OI-16, OI-20 |
| Asset-specific rights | **7** | OI-01…OI-07 |
| Register-wide rights | **2** | OI-21, OI-22 |
| Process/gate | **6** | OI-08, OI-11, OI-15, OI-17, OI-18, OI-19 |
| **Total open items** | **22** | OI-01…OI-22 |
| Resolved | **1** | OI-23 only |

Process refs are traceability links only and never asset-status inputs. Register-wide rights refs are caveats, not additional assets or asset-specific items. The summary reports affected-asset metrics separately and explicitly warns against adding them.

**OI-08 and OI-15/OI-17/OI-18/OI-19 remain open until the exact product commit is recorded after the Lead's green full gate.** OI-01…OI-07, OI-09…OI-14, OI-16 and OI-20…OI-22 also remain open. Only genuinely completed OI-23 remains resolved. D25 Spínola is resolved by removal, not RTP clearance; any future photograph requires D16 clearance.

The shared tree's Conacry dual-figure, overlap-test, scale-honesty and greyscale-proof changes subsequently passed the Lead full gate and independent map review **SHIP**. This register did not edit those product/proof files; the green gate does not close the four map process items before the exact product commit.

## 4. What can be claimed now

- The actual reference/file inventory and credit-row counts above, derived from current product source and disk.
- Recorded source/licence evidence and obligations are visible per asset; **zero** assets are represented as rights-cleared in this revision.
- All 17 current JPEGs have recorded baseline JPEG 700×817 format evidence and focused magic/dimension guards; 16 are render-referenced and neto is unwired.
- The Spínola SVG is wired as an original illustration with no photographer credit; the removed JPEG is traceability-only and D25 is removal, not RTP clearance.
- Notices §5 matches the 36 actual shipped SVG filenames; places-manifest covers all 6 place/document assets; portrait-manifest incompleteness remains explicit under OI-11.
- RTP statement is bounded to the current inventory: no RTP media file/embed was found and five credited outbound links remain; external pages were not re-fetched, so this is not fresh external provenance clearance.
- OI-23 alone is resolved, with the rebola/rebelo documentation correction and focused filename-guard evidence.

## 5. What must not be claimed

- No G6 closure, exact product commit, external rights clearance or release sign-off. The green full gate and independent SHIP reviews are recorded but do not close rights items.
- No “all rights cleared”, “all licences verified”, or inference of permission from a recorded PD/CC tag, source-checked row, original artwork or fictional label.
- No closure of OI-01…OI-07, OI-09…OI-14, OI-16 or OI-20…OI-22; no closure of OI-08/OI-15/OI-17/OI-18/OI-19 before the Lead gate and exact commit.
- No RTP clearance for Spínola or any future photograph; no fresh external provenance clearance from the repo inventory.
- No claim that 44 portraits are rendered (43 are render-referenced), that 17 JPEGs are all render-referenced (16 are), that the portrait manifest is complete, or that process/register-wide items are additional assets.
- This register made no map-product/proof edit. The Lead's subsequent greyscale/Conacry/scale/collision gate evidence is recorded in `research/qa/2026-12-23-core-closure-cycle-5.md`; process items still await the exact product commit.

## 6. Owner table

| Owner | Open items | Category |
|---|---|---|
| Legal/Research & Assets | OI-01…OI-06 | Asset-specific rights |
| counsel/CEO | OI-07; OI-21/OI-22 | Asset-specific rights; register-wide rights |
| Lead; CEO/counsel if a future Spínola photo is proposed | OI-08 | Process/gate — full gate + exact commit |
| CEO (content choice) + Lead | OI-09 | Asset-specific source/inventory |
| Lead | OI-10; OI-18/OI-19 | Asset-specific source; process/gate |
| Research/Assets + Lead | OI-11 | Process/manifest coverage |
| History Desk + Research/Assets | OI-12/OI-14 | Asset-specific source |
| History Desk + Art & Interface | OI-13 | Asset-specific source/interpretive review |
| History Desk + Lead | OI-15 | Process/gate — Conacry annotation |
| Research/Assets + History Desk | OI-16 | Asset-specific source/date labels |
| Lead + Engineering | OI-17 | Process/gate — greyscale/patterns proof |
| History Desk | OI-20 | Asset-specific source citations |
| Art & Interface + Legal documentation owners | **Resolved OI-23 only** | Resolved documentation naming item |

Current-state rows in `plan/release-checklist.md`, `plan/publishing-readiness.md` and `plan/production-log.md` were corrected directly rather than relying on top addenda. Unrelated dated history was not rewritten.

## 7. Release-gating rule

Do not publish, declare G6 closure, or describe any asset as rights-cleared while the applicable open items stand. Before a release claim: (a) the Lead must record a green full gate and exact product commit for OI-08 and the map process items; (b) counsel/CEO must record decisions and actual licence/permission evidence for rights items; (c) attribution/share-alike/change/permission obligations must be closed with evidence and any rights-cleared row must have a verified clearanceReview plus a repo-local JSON evidence record matching assetId/reference/reviewer/date and recording clearanceVerified=true and obligationsClosed=true; and (d) the generated mirror and semantic validator must pass on that exact tree. A recorded licence tag alone never satisfies these conditions.

## 8. Reproduction and verification

```sh
npm run visual-rights:generate
npm run visual-rights:check
npx vitest run tests/credits.test.ts tests/portraits.test.ts tests/credit-text.test.ts
npx vitest run tests/places.test.ts tests/theatre-maps.test.ts tests/strategic-map.test.ts
file public/portraits/*.jpg
```

`generate` is deterministic and rebuilds the MD mirror from the authoritative JSON. `validate` is read-only and derives inventory, item categories and rights/provenance expectations from current product references, credits, notices, manifests and disk.

Final revision-4 results before the gate-state addendum: two generates were byte-identical (`cmp` clean); `npm run visual-rights:check` passed **32/32** with unchanged read-only hashes and no `__pycache__`; focused core tests passed **15/15** and relevant place/map tests **30/30**; `file(1)` confirmed **17/17 baseline JPEG 700×817** files. The session-only out-of-repo harness confirmed **14/14 expected negative failures** across rights/clearance semantics, process-as-asset, missing/extra inventory, counts, stale mirror, provenance, manifests, mandated open items and register-wide caveats. The real register was not mutated. Full evidence and fixture names are in `research/assets/2026-12-23-visual-rights-coverage-notes.md` §6. After the addendum, the generated MD was 217,020 bytes with SHA-256 `8884d903185f9e98d6ffa7968c92b30959f314cd6fb260bdfb446aa3b2d68e7e`. After the docs-review source-name correction, the current mirror remains 217,020 bytes with SHA-256 `72afc46b41c6b34e9f8e55cc9d135e93d80513fd0b4a7d19c51755daa9686976`, and validation passes **32/32**. The Lead subsequently ran the full gate green: **57 suites / 529 tests** and **360 proof shots / 82 scenes / 0 errors / 0 overflow**; exact product commit remains pending.

## 9. Files changed in revision 4

- `research/sources/visual-rights-register.json` and generated `visual-rights-register.md`.
- `scripts/qa/visual_rights_register.py`.
- `research/sources/places-manifest.json` and `research/sources/portraits-manifest.json`.
- `research/assets/2026-12-23-visual-rights-coverage-notes.md`.
- `THIRD-PARTY-NOTICES.md`.
- `plan/publishing-visual-rights.md`.
- Current-state rows in `plan/release-checklist.md`, `plan/publishing-readiness.md` and `plan/production-log.md`.

No map/audio/product code, `scripts/proof.mjs`, tests, dated snapshots or other cells’ files were edited for this revision. No commit or push was made.
