# Visual rights coverage notes — 2026-12-23 (revision 5)

**Owner:** Research/Assets + Legal/Publishing/Licensing cell. **Authoritative source:** `research/sources/visual-rights-register.json`; `research/sources/visual-rights-register.md` is its generated mirror. **Status:** informational, not legal advice. Exact product commit `8fad925b8e69eec1c53e4073f623544910e3a308` is recorded for five process/gate closures only; no G6 closure, external rights clearance, CC-1 sign-off or push is claimed. Current state: **17 open / 6 resolved**.

Revision 5 records exact product commit `8fad925b8e69eec1c53e4073f623544910e3a308` and closes only OI-08/OI-15/OI-17/OI-18/OI-19 for process/gate scope. Revision 4 responded to the independent revision-3 NO-SHIP review and subsequently received independent **SHIP**; its derivation and evidence remain below and in product commit `8fad925b8e69eec1c53e4073f623544910e3a308` as history. Revision 5 removes resolved IDs from open asset `processRefs`, preserves one-way `assetRefs` in `resolvedItems` following the OI-23 pattern, and synchronises the Spínola portrait manifest. No external right, source, history or CEO item is closed.

## Revision 5 exact-commit verification

- Derived current items: **17 open = 14 asset-specific (7 source + 7 rights) + 2 register-wide rights + 1 process (OI-11)**; **6 resolved = OI-08/OI-15/OI-17/OI-18/OI-19/OI-23**. Current open process-linked assets: **0**. Inventory remains 68 rows; source remains 23 checked/45 open; rights remain 62 open/6 licence-recorded/0 cleared.
- `npm run visual-rights:generate` rebuilt the mirror and `npm run visual-rights:check` passed **32/32**. The validator now requires revision 5, exact baseline `8fad925b8e69eec1c53e4073f623544910e3a308`, the expected open/resolved ID sets and commit evidence on every resolved process item.
- A session-only out-of-repo harness passed the valid control, **5/5 expected negative rejections** (missing hash evidence, wrong baseline, premature OI-11 closure, premature external-rights closure and a resolved process ref left open on an asset) and the restored valid control; current-session log: `/tmp/visual-rights-rev5-negative-results.log`. The real register was not mutated.
- Current generated MD: **226,815 bytes**, SHA-256 `47a5d80a8d6d9ceba04aee3954c2eb02f188182cb0a4b1b4250d1adf4b48ef23`. Product commit `8fad925b8e69eec1c53e4073f623544910e3a308` separately records **57 suites / 529 tests**, a11y **0/11**, visual-rights **32/32** and **360 capture events / 82 scenes / 0 errors / 0 overflow**. The fresh final-tree gate also exited **0** with the same counts; summary SHA-256 `d75c7cbd1f2012ecabd2f4cf6b5c646d0b1b564e374fdc8a3abfae0d14a2b7a8`, identical 168-file app manifest `02987e2124c06e16916c2330fc13f12d9798b5fce65bc659f4647af323954f6c`, one atomic **186-PNG + summary** set and independent register/docs, final-disclosure + artifact reviews **SHIP** with the capture disclosure, corrected notices units and **19 enumerated older PNGs** in cycle-5 report §9. These are process/gate facts, not external rights clearance or CC-1 acceptance.

## 1. Derivation method

`scripts/qa/visual_rights_register.py` reads the actual product graph:

- `src/content/era1961/portraits.ts`: PORTRAITS definitions, SPEAKER_PORTRAITS, CODEX_PORTRAITS and direct `portrait: '<id>'` references under `src/`.
- `src/content/era1961/places.ts`: PLACES and CODEX_PLACES references.
- `src/ui/StrategicMap.tsx`, `src/sim/strategicMap.ts`, `src/content/era1961/strategicMapGeo.generated.ts`, `theatre/maps.ts`, `theatre/geo.generated.ts` and `mapMarkers.ts`: referenced map layers and unique marker flags.
- `src/content/credits.ts`: actual PORTRAIT_CREDITS and PLACE_CREDITS rows.
- `THIRD-PARTY-NOTICES.md`: the §5 shipped-SVG list and the Spínola/RTP statements.
- `scripts/proof.mjs`: read-only inspection of the current credits, Conacry, collision and greyscale guards for revision 4; the Lead subsequently ran the full proof green and recorded it in `research/qa/2026-12-23-core-closure-cycle-5.md`.
- `public/portraits/` and `public/places/`: actual media files, including unwired and alternate files.
- `research/sources/places-manifest.json` and `portraits-manifest.json`: manifest agreement and the intentionally partial portrait-manifest coverage.

No map, audio, product-code or `scripts/proof.mjs` file was edited for this register revision. No external page was re-fetched and no historical fact or permission was invented.

## 2. Derived inventory — files and references, not item counts

| Measure | Derived value | Meaning |
|---|---:|---|
| Register inventory rows | **68** | 58 referenced + 1 distributed-unwired + 9 alternate-unreferenced |
| Distributed-referenced assets | **58** | 49 referenced public files + 9 referenced map layers |
| Referenced public files | **49** | 43 referenced portrait files + 6 place/document files |
| Referenced portrait files | **43** | 16 JPEGs + 27 wired SVG illustrations |
| Referenced place/document files | **6** | 5 place photos + 1 period document |
| Referenced map layers | **9** | Strategic outlines, theatre base geo, 6 theatre maps, strategic markers |
| Distributed-unwired assets | **1** | neto: file/definition/credit exists, no render reference (OI-09) |
| Alternate-unreferenced files | **9** | Alternate SVGs shipped in `public/portraits/` (OI-10) |
| Public media files on disk | **59** | 53 portrait files + 6 place files = 49 referenced + 1 unwired + 9 alternates |
| Portrait files on disk | **53** | 17 JPEGs + 36 SVGs |
| Place files on disk | **6** | All 6 are CODEX_PLACES-referenced |
| Not-distributed traceability rows | **1** | Removed `public/portraits/spinola.jpg`; expected absent, not a coverage failure |
| PORTRAITS definitions | **44** | 43 render-referenced + neto sole unwired |
| Photo-backed definitions | **17** | 16 render-referenced + neto |
| Illustration-backed definitions | **27** | All 27 render-referenced |
| Place entries / theatre maps / strategic markers | **6 / 6 / 25** | Derived from PLACES, THEATRE_MAPS and unique MAP_MARKERS flags |
| Credit rows | **23** | 17 portrait JPEG credit rows + 6 place/document credit rows |
| Current JPEGs / render-referenced JPEGs | **17 / 16** | Neto is the sole unwired JPEG |
| Wired Spínola SVG illustrations | **1** | `illus_spinola.svg`; illustration label and no photographer credit/sourceUrl/licenceUrl/changeNote |
| Portrait manifest entries | **9** | 8 photo entries + 1 Spínola illustration; coverage is incomplete and OI-11 remains open |

The 68 inventory rows are not 68 render-referenced assets, and the 17 open items are not 17 assets; the 6 resolved items are not assets either. The removed Spínola JPEG is outside the 68 distributed-inventory rows.

## 3. Source/provenance is separate from rights and obligations

Every asset row now has `inventoryClass`, `provenanceStatus`, `provenanceNote`, `rightsStatus`, `rightsNote`, `rightsEvidence`, `obligations`, `sourceOpenItemRefs`, `rightsOpenItemRefs`, `processRefs`, `registerWideSourceRefs` and `registerWideRightsRefs`.

| Measure | Derived value | Interpretation |
|---|---:|---|
| Source-checked assets | **23** | No asset-specific source/provenance refs are open; this is not rights clearance |
| Source-open assets | **45** | Asset-specific source/date/label/historical refs are open |
| Removed provenance rows | **1** | Traceability only; removal is not clearance |
| Rights-open assets | **62** | Rights refs, register-wide rights caveats, unverified/original-pending evidence or open obligations exist |
| Licence-recorded assets | **6** | Recorded licence evidence with no known open rights item/obligation, but **not** a rights-cleared determination |
| Rights-cleared assets | **0** | No row has an explicit verified clearance reference and closed obligations |
| Assets with asset-specific rights-open refs | **10** | OI-01…OI-07 links; distinct from register-wide caveats |
| Assets with register-wide rights caveats | **60** | OI-21 and/or OI-22 links; not additional assets and not added to the 10 |
| Assets with open obligations | **62** | Attribution/shareAlike/changeNotice/permission states are recorded per row |
| Assets with any asset-specific source/rights open ref | **46** | Union of source and rights refs; overlaps the metrics above |
| Process-linked distributed assets | **10** | 9 map layers + Spínola illustration; process links are excluded from asset status/totals |

These measures overlap and **must not be added together**. In particular, 62 rights-open assets is not 62 open items, and 60 register-wide-caveat assets is not 60 register-wide items.

Concrete semantic checks:

- `place-photo:bissau` is **source-checked** but **rights-open**: its modern date/label evidence is recorded, while OI-06 PD permission evidence remains unverified.
- `portrait-photo:moniz` is **source-checked** but **rights-open** under register-wide OI-21; a recorded PD tag is not likeness/permission clearance.
- `portrait-illustration:mendes` is **source-checked** but **rights-open** under OI-22; fictional labelling and original authorship do not clear root-LICENSE/ownership rights.
- `place-photo:lisboa` is **source-open** under OI-16 but **licence-recorded** under its recorded CC BY 2.0 evidence; the date issue and rights status are independent.
- `map:strategic-outlines` is **source-open** under OI-14 and **licence-recorded** for Natural Earth evidence; OI-17/OI-19 are resolved process traceability links in `resolvedItems` and do not change its source or rights status.

For every current inventory row, `rightsEvidence.clearanceReference` is `null`, `clearanceVerified` is `false`, `clearanceReview` is `null`, and `externalRecheck` is `false`. The separate not-distributed Spínola row has the same empty clearance fields and is excluded from the 23/45 source and 62/6/0 rights totals. `rights-cleared` requires explicit verified licence/permission evidence, no open rights refs, closed obligations, and a clearanceReview whose repo-local UTF-8 JSON evidence record matches assetId/reference/reviewer/date and records clearanceVerified=true plus obligationsClosed=true. The validator checks record presence and internal consistency, not legal sufficiency or external truth. No such evidence was invented for revision 4 or revision 5.

## 4. Open-item categories and honest gate state

| Category | Count | IDs | Treatment |
|---|---:|---|---|
| Asset-specific source/provenance | **7** | OI-09, OI-10, OI-12, OI-13, OI-14, OI-16, OI-20 | Asset source refs; rights tracked separately |
| Asset-specific rights | **7** | OI-01, OI-02, OI-03, OI-04, OI-05, OI-06, OI-07 | Asset rights refs and obligations; recorded tags are not clearance |
| Register-wide rights | **2** | OI-21, OI-22 | Cross-register caveats; reported separately from asset-specific items |
| Process/gate | **1** | OI-11 | Open `processRefs` are traceability only and never asset-status inputs |
| **Total open items** | **17** | OI-01…OI-07, OI-09…OI-14, OI-16, OI-20…OI-22 | Item total, not an asset total |
| Resolved | **6** | OI-08, OI-15, OI-17, OI-18, OI-19, OI-23 | Five process/gate-only exact-commit closures plus the rebola/rebelo documentation correction |

OI-08/OI-15/OI-17/OI-18/OI-19 are resolved for process/gate scope only at **exact product commit `8fad925b8e69eec1c53e4073f623544910e3a308`**. OI-01…OI-07, OI-09…OI-14, OI-16 and OI-20…OI-22 remain open, including OI-11. No external clearance was inferred and no external item was closed by relabelling it.

D25 Spínola is resolved **by removal, not RTP clearance**. The distributed replacement is the original `illus_spinola.svg` illustration with no photographer credit; OI-08 is resolved for process/gate scope only at product commit `8fad925b8e69eec1c53e4073f623544910e3a308` and OI-13/OI-21/OI-22 remain open. Any future Spínola photograph requires D16 CEO/counsel clearance.

Shared-tree inspection found the Conacry dual-figure annotation, operation-annotation/furniture and pairwise overlap assertions, scale-honesty expectations, and greyscale proof helpers/captures in other cells’ working-tree files. This register did not edit those files. They subsequently passed the Lead full gate and independent map review **SHIP** in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; OI-15/OI-17/OI-18/OI-19 are resolved for process/gate scope only, with their documented residuals still open.

## 5. Credits, notices and manifest verification

- Actual `PORTRAIT_CREDITS` IDs match the 17 photo-backed definitions and the 17 current JPEG files; actual `PLACE_CREDITS` IDs match the 6 PLACES definitions/files. There are 23 credit rows, not 23 rights-cleared assets.
- The Spínola definition has `illustration: true`, `src: '/portraits/illus_spinola.svg'`, and no `credit`, `sourceUrl`, `licenseUrl` or `changeNote`; Spínola is absent from PORTRAIT_CREDITS. The SVG is present and render-referenced.
- The notices §5 Files list matches the 36 actual shipped SVG filenames, including `illus_spinola.svg`. The existing focused guard remains in `tests/credits.test.ts`.
- All 17 current JPEGs are baseline JPEG 700×817 by the final independent file(1) re-check and the focused `tests/portraits.test.ts` dimension/magic guard. The local cabral file is verified JPEG; its PD rationale remains open under OI-05 and format is not rights clearance.
- `portraits-manifest.json` remains partial (8 photo entries + 1 Spínola illustration), so OI-11 stays open. Revision 5 synchronised the Spínola entry with the resolved process state and empty open `processRefs`; manifest completeness is still not claimed. `places-manifest.json` covers all 6 place/document assets and uses `place` for lisboa.
- RTP bound preserved verbatim: **In the current working-tree inventory, no RTP media file/embed was found; five credited outbound RTP links remain. External pages were not re-fetched for this register, so this is not fresh external provenance clearance.** The RTP-described Spínola is removed by D25, not cleared.

## 6. Reproduction and semantic validation

```sh
npm run visual-rights:generate
npm run visual-rights:check
npx vitest run tests/credits.test.ts tests/portraits.test.ts tests/credit-text.test.ts
npx vitest run tests/places.test.ts tests/theatre-maps.test.ts tests/strategic-map.test.ts
file public/portraits/*.jpg
```

`generate` deterministically rebuilds the MD mirror from the JSON. `validate` writes no files and independently derives inventory, item categories and rights/provenance expectations. It rejects legacy ambiguous fields, wrong rights status or clearance evidence, process items placed in asset source/rights refs, missing/extra inventory rows, manifest/credit/notices mismatches, bad summary counts, stale generated mirrors, and derived missing/extra/on-disk coverage even when a fixture recomputes its summary.

Final revision-4 historical results on 2026-12-23 (current revision-5 results are in the addendum above):

- `npm run visual-rights:generate` was run twice before the gate-state addendum. `cmp` found no difference and both SHA-256 values were `f395853aebea3ee53ab0e9183b36d0c006624ef8445c66f748f9865696bc7389` for the 216,707-byte MD mirror. After the addendum, regeneration produced a 217,020-byte mirror with SHA-256 `8884d903185f9e98d6ffa7968c92b30959f314cd6fb260bdfb446aa3b2d68e7e`; validation again passed **32/32**. After the docs-review source-name correction, regeneration produced the then-current 217,020-byte mirror with SHA-256 `72afc46b41c6b34e9f8e55cc9d135e93d80513fd0b4a7d19c51755daa9686976`; validation passed **32/32** again.
- `npm run visual-rights:check` passed **32 PASS / 0 FAIL**. Before/after hashes were identical for the register JSON/MD, both manifests, notices and validator script; no `__pycache__` directory was created.
- Focused core tests passed **15/15**: credits 7, portraits 4, credit-text 4. Relevant place/map tests passed **30/30**: places 5, theatre-maps 13, strategic-map 12. These are focused results, not the full check/proof.
- Independent `file(1)` inspection returned **17/17 baseline JPEG 700×817** files. Disk contained 17 portrait JPEGs + 36 portrait SVGs + 6 place files; `spinola.jpg` was absent and `illus_spinola.svg` present.
- The session-only out-of-repo negative harness started from **32 PASS / 0 FAIL** and confirmed **14/14 expected failures**: wrong rights status; process-as-asset; missing register asset; missing distributed disk file with recomputed summary; extra asset; bad count; stale mirror; wrong provenance; manifest drift; removed OI-21 caveat; closed mandated OI-01; nonexistent clearance file; unrelated existing JSON as clearance evidence; and mismatched clearance assetId. Regenerated mirrors passed in every applicable fixture, isolating the intended failures; the real register was never mutated.
- The validator parsed successfully with zero comment tokens, zero docstrings and no hardcoded `/home/andresantos` root.

The negative harness and logs are temporary session evidence under `/tmp`, not durable repo commands or new product tests. The durable reproduction commands are the npm commands above.

## 7. Files and remaining limits

Revision 4 historically changed the register JSON/generated MD, durable generator/validator, both research/sources manifests, this note, `THIRD-PARTY-NOTICES.md`, `plan/publishing-visual-rights.md`, and current-state owner rows. Revision 5 changes the register JSON/generated MD, validator, `portraits-manifest.json`, this note, `THIRD-PARTY-NOTICES.md`, publishing/release owner docs and current checkpoint docs. Dated historical snapshots and unrelated owner-doc history were not rewritten. Product commit `8fad925b8e69eec1c53e4073f623544910e3a308` preserves the revision-4 state.

Remaining limits: no external licence/permission re-fetch; no legal advice or rights-cleared determination; clearance validation checks JSON consistency rather than legal sufficiency; product commit `8fad925b8e69eec1c53e4073f623544910e3a308` is recorded and the five map/Spínola process items are resolved for process/gate scope only, while their historical/rights residuals remain open; the revision-4 implementing cell could not access the independent report, although the Lead subsequently obtained independent SHIP; the source parser targets the current TypeScript layout; and the portrait manifest remains intentionally incomplete under OI-11.
