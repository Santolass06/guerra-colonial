# Visual historical & rights register — 2026-12-24 (revision 6)

Authoritative machine-readable source: `research/sources/visual-rights-register.json`. This mirror separates actual inventory, source/provenance checks, rights status/evidence/obligations, and open-item categories. No row is a legal clearance unless its explicit rights evidence and obligations satisfy the schema; no G6 closure is claimed.

**Owner:** Research/Assets + Legal/Publishing/Licensing cell · **Version:** 2026-12-24 · **Revision:** 6 · **Baseline:** `eb271f4` plus the shared working tree.

**Revision note:** Revision 6 closes only OI-11 for process/gate scope at exact product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`; the five older process closures retain legacy commit `8fad925b8e69eec1c53e4073f623544910e3a308` and OI-23 history is unchanged. Current-row summary metrics are unchanged from the structured revision-5 summary; the superseded revision-5 note used a different historical aggregate and is not a comparable baseline. Derived state: 59 inventory rows, 23 source-checked/36 source-open, 53 rights-open/6 licence-recorded/0 rights-cleared; 16 open = 14 asset-specific + 2 register-wide + 0 process; 7 resolved. OI-11 has 18 one-way manifest refs; those inventory/source/rights totals are unchanged and all external residuals remain open. No external clearance, G6/CC-1 closure, CEO acceptance or push authorisation is claimed.

**Working-tree baseline.** Revision 6 records exact product commit `eb271f445a4f02f11ea9064b02555cc4332894a7` for OI-11 only. OI-08/OI-15/OI-17/OI-18/OI-19 remain resolved for process/gate scope only at legacy commit `8fad925b8e69eec1c53e4073f623544910e3a308`; OI-23 historical evidence is unchanged. OI-11 is resolved for process/gate scope only using the existing cycle-9 implementation SHIP and green gate; OI-10 and every asset-specific/register-wide source/rights item remain open. Current totals: 16 open items and 7 resolved items (including OI-23). No external rights clearance, G6 closure, CC-1 sign-off, CEO acceptance or push authorisation is claimed. The removed Spínola JPEG is traceability-only and its RTP-origin issue is resolved by removal, not clearance. Preservation and coverage are not source/provenance closure, external verification or rights clearance.

**Distributed counts.** Actual product references and disk: 58 distributed-referenced assets = 49 referenced public files (43 portrait files + 6 place/document files) + 9 referenced map layers; 1 distributed-unwired asset (neto); 0 alternate-unreferenced public files. public/ contains 50 files (44 portraits + 6 places), comprising 49 referenced + 1 unwired. There are 44 PORTRAITS definitions (43 render-referenced), 17 current JPEGs (16 render-referenced), 27 wired illustration-backed definitions, and 23 credit rows (17 portrait + 6 place/document). Ten not-distributed traceability rows are separate: the removed spinola.jpg plus nine alternate illus_*.svg preserved byte-for-byte under research/assets/portraits-alternates/ (OI-10 preservation implementation/review is complete but remains formally open; OI-11 coverage implementation/review is SHIP and revision 6 closes only its process/gate scope at eb271f445a4f02f11ea9064b02555cc4332894a7; neither is external clearance).

## Semantic rules

- **Provenance `source-checked`:** Asset-specific source/date/label checks are recorded as closed. This says nothing about licence permission, likeness rights, obligations or rights clearance.
- **Provenance `source-open`:** One or more asset-specific source/provenance items are open in sourceOpenItemRefs or registerWideSourceRefs. Rights and process categories are independent.
- **Provenance `removed`:** Used only for notDistributed traceability rows; removed does not mean rights cleared.
- **Rights `rights-open`:** An asset-specific rights item, register-wide rights caveat, unverified/original-pending evidence, or open obligation exists. No rights clearance is claimed.
- **Rights `licence-recorded`:** Licence/source evidence is recorded and no known rights item or open obligation is present, but this is not a rights-cleared determination; release legal review and recorded obligations still apply.
- **Rights `rights-cleared`:** Reserved for an explicit verified licence/permission clearance reference, closed obligations and a clearanceReview whose repo-local JSON evidence record matches assetId/reference/reviewer/date and records clearanceVerified=true plus obligationsClosed=true. No current asset qualifies; the validator checks record consistency, not legal sufficiency.
- **Inventory `distributed-referenced`:** Actual product-referenced asset: referenced public file or referenced map layer.
- **Inventory `distributed-unwired`:** File/definition/credit exists but no render reference exists; currently neto only.
- **Inventory `alternate-unreferenced`:** Actual public file shipped but not referenced by product definitions/content; currently nine alternate SVGs.
- **Inventory `not-distributed`:** Removed traceability row only; expected not on disk and excluded from distributed totals.
- **Items `asset-specific`:** An open item tied to asset source/provenance or rights refs; counted as an item, not as an additional asset.
- **Items `register-wide`:** A cross-register caveat (currently OI-21/OI-22 rights); reported separately from asset-specific open assets.
- **Items `process`:** Gate/manifest/map-process work; OI-11 is resolved in revision 6 and no process item is currently open. Resolved process items remain in resolvedItems with one-way assetRefs; processRefs are open traceability links and never asset-status inputs.
- **Items `domainNote`:** domain further separates asset-specific source from asset-specific rights items; resolvedItems are not open items.

## Derived inventory — files and references, not open-item counts

| Measure | Value |
|---|---:|
| `registerRows` | 59 |
| `distributedReferencedAssets` | 58 |
| `distributedUnwiredAssets` | 1 |
| `alternateUnreferencedFiles` | 0 |
| `notDistributedRows` | 10 |
| `publicFilesOnDisk` | 50 |
| `referencedPublicFiles` | 49 |
| `unwiredPublicFiles` | 1 |
| `alternatePublicFiles` | 0 |
| `referencedMapLayers` | 9 |
| `referencedAssetsTotal` | 58 |
| `creditRows` | 23 |
| `currentJpegFiles` | 17 |
| `currentJpegRenderReferenced` | 16 |
| `spinolaSvgIllustrations` | 1 |
| `portraitsManifestEntries` | 18 |
| `portraitsManifestPhotoEntries` | 17 |
| `portraitsManifestIllustrationEntries` | 1 |
| `portraitsManifestCoverageComplete` | True |
| `portraitsManifestCoverageOpenItem` | — |

| Kind | Rows |
|---|---:|
| `map-layer` | 9 |
| `place-document` | 1 |
| `place-photo` | 5 |
| `portrait-illustration` | 27 |
| `portrait-photo` | 17 |

| Inventory class | Rows |
|---|---:|
| `distributed-referenced` | 58 |
| `distributed-unwired` | 1 |

## Current-inventory source/provenance and rights totals — distinct and non-additive

| Provenance measure | Value |
|---|---:|
| `sourceCheckedAssets` | 23 |
| `sourceOpenAssets` | 36 |
| `removedRows` | 10 |
| `byProvenanceStatus.source-checked` | 23 |
| `byProvenanceStatus.source-open` | 36 |

| Rights measure | Value |
|---|---:|
| `rightsOpenAssets` | 53 |
| `licenceRecordedAssets` | 6 |
| `rightsClearedAssets` | 0 |
| `assetSpecificRightsOpenAssets` | 10 |
| `registerWideRightsCaveatAssets` | 51 |
| `obligationsOpenAssets` | 53 |
| `byRightsStatus.licence-recorded` | 6 |
| `byRightsStatus.rights-open` | 53 |

Current-inventory totals above cover 59 rows. Separate not-distributed traceability rows: 10 (rights statuses: {'rights-open': 10}); they are excluded from these totals, reported separately below, and are not additional distributed assets.

**No rights-cleared row is inferred from a licence tag.** `licence-recorded` records evidence only; `rights-cleared` requires an explicit verified clearance reference, closed obligations and a matching repo-local JSON clearance record. Source-checked and licence-recorded are not synonyms for rights cleared.

## Open-item categories — items, not assets

| Measure | Value |
|---|---:|
| `totalOpen` | 16 |
| `assetSpecific` | 14 |
| `assetSpecificSource` | 7 |
| `assetSpecificRights` | 7 |
| `registerWide` | 2 |
| `process` | 0 |
| `resolved` | 7 |
| `assetSpecificOpenAssets` | 37 |
| `processLinkedAssets` | 0 |
| `note` | Item categories are not asset counts. assetSpecificOpenAssets, sourceOpenAssets, rightsOpenAssets, registerWideRightsCaveatAssets and processLinkedAssets overlap and must never be added together. |

Item categories are not asset counts. assetSpecificOpenAssets, sourceOpenAssets, rightsOpenAssets, registerWideRightsCaveatAssets and processLinkedAssets overlap and must never be added together.

## Asset-specific open items (14)

| ID | Domain | Owner | Item | Source | Asset refs (traceability) |
|---|---|---|---|---|---|
| OI-01 | rights | Legal/Research & Assets | Asset-specific rights category; recorded licence tags are not rights clearance. salazar: PD rationale/licence template URL marked [to verify]; open the Commons file page, archive the PD template/rationale and record the licence URL. | credits-final §3.1, §3.4 item 1; visual audit F7 | portrait-photo:salazar |
| OI-02 | rights | Legal/Research & Assets | Asset-specific rights category; recorded licence tags are not rights clearance. tomas: PD rationale/licence template URL marked [to verify]; archive the Commons PD rationale and record the licence URL. | credits-final §3.1, §3.4 item 1; visual audit F7 | portrait-photo:tomas |
| OI-03 | rights | Legal/Research & Assets | Asset-specific rights category; recorded licence tags are not rights clearance. galvao: PD rationale/licence template URL marked [to verify]; archive the Commons PD rationale and record the licence URL. | credits-final §3.1, §3.4 item 1; visual audit F7 | portrait-photo:galvao |
| OI-04 | rights | Legal/Research & Assets | Asset-specific rights category; recorded licence tags are not rights clearance. delgado: verify and archive the PD rationale on Commons (unknown author). The portraits-manifest.json author string was cleaned to the product-credit wording «unknown author» in register revision 3 (the previous manifest value was a scrape artifact); notices §3 row note updated accordingly. | credits-final §3.1; rights-credits-register §3; visual audit F7 | portrait-photo:delgado |
| OI-05 | rights | Legal/Research & Assets | Asset-specific rights category; recorded licence tags are not rights clearance. cabral: verify and archive the PD rationale on Commons (anonymous author) — this remains open. Local format is resolved as baseline JPEG 700×817 (file(1) re-check 2026-12-23 and tests/portraits.test.ts); format resolution is not PD or rights clearance. Manifest author wording is cleaned to «anonymous author». | credits-final §3.1, §3.4 item 3; visual audit F7/§8 item 7 | portrait-photo:cabral |
| OI-06 | rights | Legal/Research & Assets | Asset-specific rights category; recorded licence tags are not rights clearance. bissau (place photo): VOA/US-federal-government PD basis marked [to verify]; record the licence template URL and archive the Commons PD page before release. | credits-final §3.3, §3.4 item 1; visual audit F7 | place-photo:bissau |
| OI-07 | rights | counsel/CEO | Asset-specific rights category; recorded licence tags are not rights clearance. CC BY-SA share-alike approach: confirm with counsel the attribution/share-alike compliance approach and publication method for the adapted photos roberto (CC BY-SA 3.0 nl), soares (CC BY-SA 3.0), otelo (CC BY-SA 4.0) and goa (CC BY-SA 4.0). (pide-carimbo is unmodified and verified 2026-12-22; any future adaptation would also trigger share-alike.) | credits-final §3.4 item 4; rights-credits-register §0; visual audit F7 | portrait-photo:roberto, portrait-photo:soares, portrait-photo:otelo, place-photo:goa |
| OI-09 | source | CEO (content choice) + Lead | Asset-specific source/provenance category; rights status is tracked separately. neto.jpg ships in public/ with a PORTRAITS entry and a credits row but is referenced by no SPEAKER_PORTRAITS/CODEX_PORTRAITS entry — never rendered in-game, while the MPLA codex entry names Agostinho Neto without a portrait. Wire it into the codex entry or remove the asset + credit row. | visual audit F4/P4 | portrait-photo:neto |
| OI-10 | source | Lead | Asset-specific source/provenance category; rights status is tracked separately. Nine alternate illus_*.svg (caetano, calvao, deslandes, kaulza, moniz, nogueira, otelo, soares, vassalo) were unreferenced by any product path and previously shipped in public/ as build weight. Preservation implemented in the cycle-9 working tree 2026-12-23: the nine files moved byte-for-byte to research/assets/portraits-alternates/ (README records original paths and SHA-256), their rows moved to notDistributed with removal.preservedAt/sha256, and validator guards now reject any alternate-unreferenced public media file and verify each preserved path/hash. OI-10 preservation implementation and independent delta review are complete (SHIP); OI-10 remains formally OPEN for closure on an exact pinned green commit; preservation is not source/provenance closure and not rights clearance (OI-13/OI-21/OI-22 remain open). Inventory classification does not close source or rights items. | visual audit F4/P4; credits-final §3.2 | portrait-illustration-alt:caetano, portrait-illustration-alt:calvao, portrait-illustration-alt:deslandes, portrait-illustration-alt:kaulza, portrait-illustration-alt:moniz, portrait-illustration-alt:nogueira, portrait-illustration-alt:otelo, portrait-illustration-alt:soares, portrait-illustration-alt:vassalo |
| OI-12 | source | History Desk + Research/Assets | Asset-specific source/provenance category; rights status is tracked separately. Portrait image-date recording and date/role review: exact image dates are not recorded in repo docs for salazar, tomas, moreira, delgado, cabral, neto and roberto (record them from the Commons file pages); calvao is recorded only as the range «before 1965», not a closed exact date; explicit date/role review is open for galvao (1934 photo vs 1961 role), soares (1978 photo vs 1974–76 role) and otelo (1976 photo in a campaign ending 1976) — flagged by the core-closure audit §3.3 as needing review rather than silent reuse. | core-closure audit §3.3; research/assets/2026-12-17-portrait-photos.md | portrait-photo:salazar, portrait-photo:tomas, portrait-photo:moreira, portrait-photo:galvao, portrait-photo:delgado, portrait-photo:cabral, portrait-photo:neto, portrait-photo:roberto, portrait-photo:soares, portrait-photo:otelo, portrait-photo:calvao |
| OI-13 | source | History Desk + Art & Interface | Asset-specific source/provenance category; rights status is tracked separately. Real-person SVG illustrations are stylised interpretations, not forensic likenesses; uniforms, star counts and medal racks are indicative. History Desk verification of rank, uniform, decorations and facial hair is pending under the D25 documentary standard (explicit interpretive labels). Recorded interpretive choices include: silvino (no free reference; green beret is interpretation), illus_soares (full beard = 1974–76 reading; clean-shaven as PM 1976–78), illus_otelo (circle beard per 1974–75 depictions vs clean-shaven 1976 photo). Unsupported likenesses should be replaced or neutralised rather than presented as evidence. | core-closure audit §3.3; research/assets/2026-12-17-portrait-illustrations-real-a.md / -real-b.md; D25 | portrait-illustration:liborio, portrait-illustration:lopesalves, portrait-illustration:tavares, portrait-illustration:silvino, portrait-illustration:schulz, portrait-illustration:spinola, portrait-illustration:rebocho, portrait-illustration:almeida, portrait-illustration:vasco, portrait-illustration:costagomes, portrait-illustration:goncalves, portrait-illustration:eanes, portrait-illustration:cavaleiro, portrait-illustration-alt:caetano, portrait-illustration-alt:calvao, portrait-illustration-alt:deslandes, portrait-illustration-alt:kaulza, portrait-illustration-alt:moniz, portrait-illustration-alt:nogueira, portrait-illustration-alt:otelo, portrait-illustration-alt:soares, portrait-illustration-alt:vassalo |
| OI-14 | source | History Desk + Research/Assets | Asset-specific source/provenance category; rights status is tracked separately. Natural Earth admin-0 is a current (modern) dataset, not a dated 1961–76 political-boundary source: coastlines and physical geography are usable base material, but the data does not prove period-correct political borders (strategic outlines and theatre boundary lines). Label as modern base geography and source period political boundaries separately, or keep an explicit caveat; do not call the outlines period-authentic. | core-closure audit §3.3 and §8; research/assets/geo/README.md | map:strategic-outlines, map:theatre-base-geo |
| OI-16 | source | Research/Assets + History Desk | Asset-specific source/provenance category; rights status is tracked separately. Modern place-photo dates/labels: exact capture dates are not recorded in repo docs for lisboa, goa and maputo (credited only as «vista actual» / «current view»); record the exact dates from the Commons file pages and keep modern-reference labels explicit with the exact date in caption and alt text (luanda 2015 and bissau 2014 are already labelled with dates). | core-closure audit §3.3; D25; places.ts credits | place-photo:lisboa, place-photo:goa, place-photo:maputo |
| OI-20 | source | History Desk | Asset-specific source/provenance category; rights status is tracked separately. Authored theatre-map points, routes, annotations and strategic-map markers are schematic and sourced at dossier-section level; per-item primary-source verification is pending (a dossier-section label is not per-item primary-source proof). | core-closure audit §3.3 | map:theatre-angola_norte, map:theatre-guine, map:theatre-guine_como, map:theatre-cabo_delgado, map:theatre-tete_zambeze, map:theatre-conakry, map:strategic-markers |

## Register-wide open items (2)

| ID | Domain | Owner | Item | Source | Asset refs (traceability) |
|---|---|---|---|---|---|
| OI-21 | rights | counsel/CEO | Register-wide rights category; not counted as an asset-specific item or as an additional asset. Real-person likeness/personality rights: photographs and illustrations of real historical figures do not imply endorsement by the depicted persons or their estates; personality/likeness rights, moral rights and defamation questions for living and deceased persons remain a counsel question (register-level; applies to every real-person asset). | plan/publishing-readiness.md §2 item 4; credits disclaimer | portrait-photo:salazar, portrait-photo:tomas, portrait-photo:moreira, portrait-photo:galvao, portrait-photo:delgado, portrait-photo:cabral, portrait-photo:neto, portrait-photo:roberto, portrait-photo:moniz, portrait-photo:nogueira, portrait-photo:caetano, portrait-photo:vassalo, portrait-photo:deslandes, portrait-photo:soares, portrait-photo:otelo, portrait-photo:calvao, portrait-photo:kaulza, portrait-illustration:liborio, portrait-illustration:lopesalves, portrait-illustration:tavares, portrait-illustration:silvino, portrait-illustration:schulz, portrait-illustration:spinola, portrait-illustration:rebocho, portrait-illustration:almeida, portrait-illustration:vasco, portrait-illustration:costagomes, portrait-illustration:goncalves, portrait-illustration:eanes, portrait-illustration:cavaleiro, portrait-illustration-alt:caetano, portrait-illustration-alt:calvao, portrait-illustration-alt:deslandes, portrait-illustration-alt:kaulza, portrait-illustration-alt:moniz, portrait-illustration-alt:nogueira, portrait-illustration-alt:otelo, portrait-illustration-alt:soares, portrait-illustration-alt:vassalo |
| OI-22 | rights | CEO/counsel | Register-wide rights category; not counted as an asset-specific item or as an additional asset. No root LICENSE/EULA exists: project-original content (code, narrative, original SVG illustrations, maps, procedural audio) is all-rights-reserved pending the CEO/counsel licence and ownership decision (deferred for the GitHub release scope under D20; required before any commercial release). Explicitly applicable to the wired Spínola illustration (portrait-illustration:spinola) and all other original artwork. | THIRD-PARTY-NOTICES.md §9; plan/publishing-readiness.md §2; D20 | portrait-illustration:liborio, portrait-illustration:lopesalves, portrait-illustration:tavares, portrait-illustration:silvino, portrait-illustration:schulz, portrait-illustration:spinola, portrait-illustration:rebocho, portrait-illustration:almeida, portrait-illustration:vasco, portrait-illustration:costagomes, portrait-illustration:goncalves, portrait-illustration:eanes, portrait-illustration:cavaleiro, portrait-illustration:mendes, portrait-illustration:mbala, portrait-illustration:padre, portrait-illustration:anacleto, portrait-illustration:aida, portrait-illustration:lobo, portrait-illustration:amelia, portrait-illustration:emilia, portrait-illustration:guedes, portrait-illustration:rebelo, portrait-illustration:aide, portrait-illustration:secretary, portrait-illustration:retornados, portrait-illustration:colonos, portrait-illustration-alt:caetano, portrait-illustration-alt:calvao, portrait-illustration-alt:deslandes, portrait-illustration-alt:kaulza, portrait-illustration-alt:moniz, portrait-illustration-alt:nogueira, portrait-illustration-alt:otelo, portrait-illustration-alt:soares, portrait-illustration-alt:vassalo, map:theatre-angola_norte, map:theatre-guine, map:theatre-guine_como, map:theatre-cabo_delgado, map:theatre-tete_zambeze, map:theatre-conakry, map:strategic-markers |

## Process open items — excluded from asset status and asset totals (0)

| ID | Domain | Owner | Item | Source | Asset refs (traceability) |
|---|---|---|---|---|---|

## Working-tree source derivation

| Field | Value |
|---|---|
| `portraitsDefinitions` | 44 |
| `renderReferencedDefinitions` | 43 |
| `photoBackedDefinitions` | 17 |
| `photoBackedRenderReferenced` | 16 |
| `illustrationBackedDefinitions` | 27 |
| `illustrationBackedRenderReferenced` | 27 |
| `soleUnwiredDefinition` | ['neto'] |
| `unreferencedAlternateSvgFiles` | 0 |
| `placeEntries` | 6 |
| `theatreMaps` | 6 |
| `strategicMarkers` | 25 |
| `source` | Derived from current src/content/era1961/portraits.ts definitions and SPEAKER_PORTRAITS/CODEX_PORTRAITS plus direct portrait references, places.ts/CODEX_PLACES, theatre/maps.ts, strategicMapGeo.generated.ts, mapMarkers.ts, credits.ts, notices and public/ listings. The independent review report was not readable; values are independently derived, not copied from its conclusions. |

## Coverage check

- **`missingFromRegister`:** none
- **`notOnDisk`:** none
- **`expectedNotOnDiskNotDistributed`:** public/portraits/illus_caetano.svg, public/portraits/illus_calvao.svg, public/portraits/illus_deslandes.svg, public/portraits/illus_kaulza.svg, public/portraits/illus_moniz.svg, public/portraits/illus_nogueira.svg, public/portraits/illus_otelo.svg, public/portraits/illus_soares.svg, public/portraits/illus_vassalo.svg, public/portraits/spinola.jpg
- **`dupIds`:** none
- **`badRefs`:** none

## Assets — distributed-referenced (58)

### portrait-photo:salazar — António de Oliveira Salazar

- **File:** `public/portraits/salazar.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact image date not recorded in repo docs (Commons file: official portrait from General Directorate of Security HQ).
- **Period represented:** 1961–1974: Presidente do Conselho (head of government; player seat).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Official_portrait_of_Salazar_from_General_Directorate_of_Security_HQ_(no_watermark).jpg>
- **Recorded licence tag:** Public domain · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Official_portrait_of_Salazar_from_General_Directorate_of_Security_HQ_(no_watermark).jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-01; register-wide rights refs: OI-21; evidence status: unverified. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `unverified` · reference: https://commons.wikimedia.org/wiki/File:Official_portrait_of_Salazar_from_General_Directorate_of_Security_HQ_(no_watermark).jpg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4. PD rationale/permission evidence is explicitly unverified.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. PD rationale/permission evidence remains unverified.
- **Source open refs:** OI-12 · **Rights open refs:** OI-01
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:tomas — Américo Tomás

- **File:** `public/portraits/tomas.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact image date not recorded in repo docs (official portrait of the President of the Republic).
- **Period represented:** 1961–1974: Presidente da República.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Fotografia_oficial_do_Presidente_da_Rep%C3%BAblica_Am%C3%A9rico_Tom%C3%A1s.jpg>
- **Recorded licence tag:** Public domain · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Fotografia_oficial_do_Presidente_da_Rep%C3%BAblica_Am%C3%A9rico_Tom%C3%A1s.jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-02; register-wide rights refs: OI-21; evidence status: unverified. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `unverified` · reference: https://commons.wikimedia.org/wiki/File:Fotografia_oficial_do_Presidente_da_Rep%C3%BAblica_Am%C3%A9rico_Tom%C3%A1s.jpg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4. PD rationale/permission evidence is explicitly unverified.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. PD rationale/permission evidence remains unverified.
- **Source open refs:** OI-12 · **Rights open refs:** OI-02
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:moreira — Adriano Moreira

- **File:** `public/portraits/moreira.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact image date not recorded in repo docs.
- **Period represented:** 1961–1969: Ministro dos Negócios Estrangeiros / Ministro do Ultramar.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Adriano_Moreira_(Instituto_de_Estudos_Avan%C3%A7ados_em_Catolicismo_e_Globaliza%C3%A7%C3%A3o).jpg>
- **Recorded licence tag:** CC BY 2.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by/2.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Adriano_Moreira_(Instituto_de_Estudos_Avan%C3%A7ados_em_Catolicismo_e_Globaliza%C3%A7%C3%A3o).jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by/2.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: CC BY 2.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** OI-12 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:galvao — Henrique Galvão

- **File:** `public/portraits/galvao.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1934-08-10 — Vida Gallega, 10-8-1934, p. 17 (per manifest/credits).
- **Period represented:** 1961: Henrique Galvão (Santa Maria hijacking figure) — photo predates the represented role by 27 years.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Henrique_Galv%C3%A3o_1934.jpg>
- **Recorded licence tag:** Public domain · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Henrique_Galv%C3%A3o_1934.jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-03; register-wide rights refs: OI-21; evidence status: unverified. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `unverified` · reference: https://commons.wikimedia.org/wiki/File:Henrique_Galv%C3%A3o_1934.jpg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4. PD rationale/permission evidence is explicitly unverified.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. PD rationale/permission evidence remains unverified.
- **Source open refs:** OI-12 · **Rights open refs:** OI-03
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:delgado — Humberto Delgado

- **File:** `public/portraits/delgado.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact image date not recorded in repo docs.
- **Period represented:** 1958–1965: Humberto Delgado (opposition figure).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:General_Humberto_Delgado.jpg>
- **Recorded licence tag:** Public domain · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:General_Humberto_Delgado.jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-04; register-wide rights refs: OI-21; evidence status: unverified. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `unverified` · reference: https://commons.wikimedia.org/wiki/File:General_Humberto_Delgado.jpg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4. PD rationale/permission evidence is explicitly unverified.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. PD rationale/permission evidence remains unverified.
- **Source open refs:** OI-12 · **Rights open refs:** OI-04
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:cabral — Amílcar Cabral

- **File:** `public/portraits/cabral.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact image date not recorded in repo docs (Commons file Cabral_2.png, anonymous author).
- **Period represented:** 1961–1973: Amílcar Cabral (PAIGC leader).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Cabral_2.png>
- **Recorded licence tag:** Public domain · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Cabral_2.png.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-05; register-wide rights refs: OI-21; evidence status: unverified. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `unverified` · reference: https://commons.wikimedia.org/wiki/File:Cabral_2.png · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4. PD rationale/permission evidence is explicitly unverified.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. PD rationale/permission evidence remains unverified.
- **Source open refs:** OI-12 · **Rights open refs:** OI-05
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:roberto — Holden Roberto

- **File:** `public/portraits/roberto.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Mieremet/Anefo; exact date not recorded in repo docs.
- **Period represented:** 1961–1974: Holden Roberto (FNLA leader).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Holden_Roberto_(cropped).jpg>
- **Recorded licence tag:** CC BY-SA 3.0 nl · **Recorded licence URL:** <https://creativecommons.org/licenses/by-sa/3.0/nl/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Holden_Roberto_(cropped).jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-07; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by-sa/3.0/nl/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `open` · changeNotice `recorded` · permission `open` — Recorded licence: CC BY-SA 3.0 nl. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. Share-alike/publication obligations are open under OI-07.
- **Source open refs:** OI-12 · **Rights open refs:** OI-07
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:moniz — Júlio Botelho Moniz

- **File:** `public/portraits/moniz.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1955 — Official EMGFA portrait, 1955 (research doc 2026-12-17).
- **Period represented:** 1958–1961: Ministro da Defesa Nacional.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Official_portrait_of_General_J%C3%BAlio_Carlos_Alves_Dias_Botelho_Moniz.jpg>
- **Recorded licence tag:** Public domain (PD-Portugal-URAA) · **Recorded licence URL:** <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-21) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain (PD-Portugal-URAA). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:nogueira — Alberto Franco Nogueira

- **File:** `public/portraits/nogueira.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1964-05-12 — NATO conference, The Hague, 1964-05-12 (Anefo; research doc 2026-12-17).
- **Period represented:** 1961–1969: Ministro dos Negócios Estrangeiros.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Opening_NATO_conferentie_te_Den_Haag_,_Coure_de_Murville_(links)_in_gesprek_met_,_Bestanddeelnr_916-4273.jpg>
- **Recorded licence tag:** CC0 1.0 · **Recorded licence URL:** <https://creativecommons.org/publicdomain/zero/1.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-21) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/publicdomain/zero/1.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: CC0 1.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:caetano — Marcelo Caetano

- **File:** `public/portraits/caetano.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1968-10-04 — Anefo negative, 1968-10-04 (research doc 2026-12-17).
- **Period represented:** 1968–1974: Presidente do Conselho.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Prof._Marcello_Caetano,_minister-president_van_Portugal,_Bestanddeelnr_921-7402_(cropped).jpg>
- **Recorded licence tag:** CC0 1.0 · **Recorded licence URL:** <https://creativecommons.org/publicdomain/zero/1.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-21) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/publicdomain/zero/1.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: CC0 1.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:vassalo — Manuel Vassalo e Silva

- **File:** `public/portraits/vassalo.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1960-12-09 — O Século special supplement, 1960-12-09 (research doc 2026-12-17).
- **Period represented:** 1958–1961: Governador-General da Índia Portuguesa.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:General_Manuel_Ant%C3%B3nio_Vassalo_e_Silva_-_O_S%C3%A9culo_(9Dez1960).png>
- **Recorded licence tag:** Public domain (PD-Portugal-URAA) · **Recorded licence URL:** <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-21) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain (PD-Portugal-URAA). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:deslandes — Venâncio Deslandes

- **File:** `public/portraits/deslandes.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1968 — Official EMGFA portrait, 1968 (research doc 2026-12-17).
- **Period represented:** 1961–1962: Governador de Angola.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Official_portrait_of_General_Ven%C3%A2ncio_Augusto_Deslandes.jpg>
- **Recorded licence tag:** Public domain (PD-Portugal-URAA) · **Recorded licence URL:** <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-21) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain (PD-Portugal-URAA). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:soares — Mário Soares

- **File:** `public/portraits/soares.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1978 — Claude Truong-Ngoc, 1978 (research doc 2026-12-17).
- **Period represented:** 1974–1976: Mário Soares (PREC-era figure) — 1978 photo post-dates the campaign end (1976).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:M%C3%A1rio_Soares_-_Claude_Truong-Ngoc_1978_(cropped).jpg>
- **Recorded licence tag:** CC BY-SA 3.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by-sa/3.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:M%C3%A1rio_Soares_-_Claude_Truong-Ngoc_1978_(cropped).jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-07; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by-sa/3.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `open` · changeNotice `recorded` · permission `open` — Recorded licence: CC BY-SA 3.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. Share-alike/publication obligations are open under OI-07.
- **Source open refs:** OI-12 · **Rights open refs:** OI-07
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:otelo — Otelo Saraiva de Carvalho

- **File:** `public/portraits/otelo.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1976 — Manuelvbotelho (own work), 1976; TIFF converted to JPEG (research doc 2026-12-17).
- **Period represented:** 1974–1976: Otelo Saraiva de Carvalho (MFA figure) — 1976 photo used in a campaign ending in 1976.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Otelo_Saraiva_de_Carvalho_1976_b.tif>
- **Recorded licence tag:** CC BY-SA 4.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by-sa/4.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Otelo_Saraiva_de_Carvalho_1976_b.tif.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-07; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by-sa/4.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `open` · changeNotice `recorded` · permission `open` — Recorded licence: CC BY-SA 4.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. Share-alike/publication obligations are open under OI-07.
- **Source open refs:** OI-12 · **Rights open refs:** OI-07
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:calvao — Alpoim Calvão

- **File:** `public/portraits/calvao.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** before 1965 — Revista da Armada / Arquivo Histórico da Marinha, before 1965 (research doc 2026-12-17).
- **Period represented:** 1961: Tenente Alpoim Calvão (Angola; Mar Verde 1970 figure).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Primeiro_tenente_Alpoim_Calv%C3%A3o.jpg>
- **Recorded licence tag:** Public domain (PD-Portugal-photo) · **Recorded licence URL:** <https://commons.wikimedia.org/wiki/Template:PD-Portugal-photo>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-open` — Open source/provenance refs: OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Primeiro_tenente_Alpoim_Calv%C3%A3o.jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://commons.wikimedia.org/wiki/Template:PD-Portugal-photo · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain (PD-Portugal-photo). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** OI-12 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-photo:kaulza — Kaúlza de Arriaga

- **File:** `public/portraits/kaulza.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** 1961 — 1961 bust portrait (research doc 2026-12-17).
- **Period represented:** 1961–1969: Kaúlza de Arriaga (commanding general, Angola).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Ka%C3%BAlza_de_Arriaga.jpg>
- **Recorded licence tag:** Public domain (PD-Portugal-URAA) · **Recorded licence URL:** <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-21) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain (PD-Portugal-URAA). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

### portrait-illustration:liborio — General Monteiro Libório

- **File:** `public/portraits/illus_liborio.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1961: comandante em Angola.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_liborio.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_liborio.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** No free photo wired (1947 group-photo crop rejected for era/colour cast); illustration is the distributed portrait.

### portrait-illustration:lopesalves — Contra-almirante Vasco Lopes Alves

- **File:** `public/portraits/illus_lopesalves.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1961: Ministro do Ultramar.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_lopesalves.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_lopesalves.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** No free photo exists (only a non-free pt.wikipedia local file); illustration is the distributed portrait.

### portrait-illustration:tavares — Álvaro da Silva Tavares

- **File:** `public/portraits/illus_tavares.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1960–1961: Governador-General de Angola.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_tavares.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_tavares.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** Free photo rejected (188×255 source, ×3.7 upscale); illustration is the distributed portrait.

### portrait-illustration:silvino — Coronel Silvino Silvério Marques

- **File:** `public/portraits/illus_silvino.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1962–1966: Governador de Angola.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_silvino.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_silvino.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** No known free reference portrait; facial details and green beret are a respectful period interpretation (real-a doc known limits).

### portrait-illustration:schulz — Brigadeiro Arnaldo Schulz

- **File:** `public/portraits/illus_schulz.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1964–1968: Governador da Guiné.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_schulz.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_schulz.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** Free photo rejected (Commons identity/date caveat: file spelled «Schultz», dated before 1950 by MatrizPix); illustration avoids the ambiguity.

### portrait-illustration:spinola — António de Spínola

- **File:** `public/portraits/illus_spinola.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1968–1973: Governador da Guiné; 1974: Presidente da República.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_spinola.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_spinola.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** Pre-existing original SVG (illus_spinola.svg), previously an unwired alternate; wired as the Spínola portrait in the working tree under the D25 swap. Monocle/moustache per public references; interpretation, not likeness.

### portrait-illustration:rebocho — Camilo Rebocho Vaz

- **File:** `public/portraits/illus_rebocho.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1961–1976 campaign figure (real person).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_rebocho.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_rebocho.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** No free photo exists; face is an original interpretation built from role, age and era-appropriate dress (real-b doc).

### portrait-illustration:almeida — José Augusto da Costa Almeida

- **File:** `public/portraits/illus_almeida.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1961–1976 campaign figure (real person).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_almeida.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_almeida.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** No free photo exists; original interpretation (real-b doc).

### portrait-illustration:vasco — Capitão-de-mar-guerra Vasco António Martins Rodrigues

- **File:** `public/portraits/illus_vasco.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1961–1974 campaign figure (naval officer).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_vasco.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_vasco.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** No free photo exists; original interpretation (real-b doc).

### portrait-illustration:costagomes — Francisco da Costa Gomes

- **File:** `public/portraits/illus_costagomes.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1974–1976: general/President figure.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_costagomes.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_costagomes.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** PD photo rejected (1940s young officer; 1975 Rome photo under Italian Presidency attribution, not an allowed licence); illustration shows the general of 1974–76.

### portrait-illustration:goncalves — Vasco Gonçalves

- **File:** `public/portraits/illus_goncalves.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1974–1975 PREC-era figure (real person).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_goncalves.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_goncalves.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** Only Commons portraits are GFDL 1.2 or unclear {{Attribution}} — both skipped; illustration is the distributed portrait.

### portrait-illustration:eanes — António Ramalho Eanes

- **File:** `public/portraits/illus_eanes.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1975–1976: officer figure.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_eanes.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_eanes.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** 1983 White House photo rejected (outside era preference; Commons restored/AI-upscaled derivative); illustration follows the documented clean-shaven look (real-b doc).

### portrait-illustration:cavaleiro — Tenente-Coronel Fernando Cavaleiro

- **File:** `public/portraits/illus_cavaleiro.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** 1974–1976 PREC-era figure (cavalry officer).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not a modern reference; an interpretive illustration of a real person.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-13. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21, OI-22) are excluded from this status. Recorded source: public/portraits/illus_cavaleiro.svg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_cavaleiro.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Notes:** No free photo exists; original interpretation with cavalry crossbelt silhouette (real-b doc).

### portrait-illustration:mendes — Capitão Álvaro Mendes (fictional)

- **File:** `public/portraits/illus_mendes.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_mendes.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:mbala — Dr. Joaquim Mbala (fictional)

- **File:** `public/portraits/illus_mbala.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_mbala.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:padre — Padre Manuel Torres (fictional)

- **File:** `public/portraits/illus_padre.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_padre.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:anacleto — Anacleto Bento (fictional)

- **File:** `public/portraits/illus_anacleto.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_anacleto.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:aida — D. Aida Ramalho (fictional)

- **File:** `public/portraits/illus_aida.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_aida.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:lobo — Dr. Armando Lobo (fictional)

- **File:** `public/portraits/illus_lobo.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_lobo.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:amelia — D. Amélia Mucavele (fictional)

- **File:** `public/portraits/illus_amelia.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_amelia.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:emilia — D. Emília Pais (fictional)

- **File:** `public/portraits/illus_emilia.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_emilia.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:guedes — Dr. Antero Guedes (fictional)

- **File:** `public/portraits/illus_guedes.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_guedes.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:rebelo — Sr. Joaquim Rebelo (fictional)

- **File:** `public/portraits/illus_rebelo.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_rebelo.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22
- **Notes:** Wired file is public/portraits/illus_rebelo.svg (39 359 bytes, identical artwork renamed from illus_rebola.svg in commit 9a0ed41); no illus_rebola.svg exists in public/portraits/.

### portrait-illustration:aide — Dr. Nuno de Vasconcelos (fictional)

- **File:** `public/portraits/illus_aide.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_aide.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:secretary — D. Helena de Sousa (fictional)

- **File:** `public/portraits/illus_secretary.svg` · **Kind:** portrait-illustration · **Subject type:** fictional-character · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_secretary.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:retornados — Comissão Nacional dos Retornados (collective voice, fictional)

- **File:** `public/portraits/illus_retornados.svg` · **Kind:** portrait-illustration · **Subject type:** collective-voice · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_retornados.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### portrait-illustration:colonos — Associações de colonos (collective voice, fictional)

- **File:** `public/portraits/illus_colonos.svg` · **Kind:** portrait-illustration · **Subject type:** collective-voice · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Fictional subject inside the 1961–1976 campaign frame.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Invented character/collective voice; face composed from period-plausible types, never from real persons (Art & Interface fictional doc 2026-12-17).
- **Modern reference:** no — Not applicable — fictional subject.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (OI-22) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; public/portraits/illus_colonos.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### place-photo:lisboa — Lisboa — Praça do Comércio e Baixa

- **File:** `public/places/lisboa.jpg` · **Kind:** place-photo · **Subject type:** place · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact capture date not recorded in repo docs; credited only as «vista actual».
- **Period represented:** Modern reference imagery for Lisboa codex entries (abrilada, estado-novo) — not a period view.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Aerial_view_of_Pra%C3%A7a_do_Com%C3%A9rcio_and_Baixa_Pombalina_(cropped_and_retouched).jpg>
- **Recorded licence tag:** CC BY 2.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by/2.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual.
- **Modern reference:** yes — Modern aerial photograph, labelled «vista actual» / «current view» in credits; exact date to be recorded (OI-16).
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-16. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (none) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Aerial_view_of_Pra%C3%A7a_do_Com%C3%A9rcio_and_Baixa_Pombalina_(cropped_and_retouched).jpg.
- **Rights status:** `licence-recorded` — Licence evidence is recorded at https://creativecommons.org/licenses/by/2.0/; no rights-cleared claim is made. Obligations are recorded or not applicable as listed, and source/process items remain separate.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by/2.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `not-required` — Recorded licence: CC BY 2.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** OI-16 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### place-photo:luanda — Luanda — baía e cidade

- **File:** `public/places/luanda.jpg` · **Kind:** place-photo · **Subject type:** place · **Inventory class:** `distributed-referenced`
- **Image date:** 2015 — Commons file «Luanda Skyline - Angola 2015».
- **Period represented:** Modern reference imagery for the Luanda codex entry (marco) — not a period view.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Luanda_Skyline_-_Angola_2015.jpg>
- **Recorded licence tag:** CC BY 2.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by/2.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual.
- **Modern reference:** yes — Modern 2015 skyline, explicitly labelled «vista de 2015» / «2015 view» in credits and places.ts.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23)
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (none) are separate.
- **Rights status:** `licence-recorded` — Licence evidence is recorded at https://creativecommons.org/licenses/by/2.0/; no rights-cleared claim is made. Obligations are recorded or not applicable as listed, and source/process items remain separate.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by/2.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `not-required` — Recorded licence: CC BY 2.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### place-photo:goa — Goa — Panaji (Nova Goa), vista da cidade

- **File:** `public/places/goa.jpg` · **Kind:** place-photo · **Subject type:** place · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact capture date not recorded in repo docs; credited only as «vista actual».
- **Period represented:** Modern reference imagery for the Goa codex entry — not a period view (Goa 1961 context).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Goa,_India._A_view_of_Panjim.jpg>
- **Recorded licence tag:** CC BY-SA 4.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by-sa/4.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual.
- **Modern reference:** yes — Modern photograph, labelled «vista actual» / «current view»; exact date to be recorded (OI-16).
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-16. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (none) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Goa,_India._A_view_of_Panjim.jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-07; register-wide rights refs: none; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by-sa/4.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `open` · changeNotice `recorded` · permission `open` — Recorded licence: CC BY-SA 4.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. Share-alike/publication obligations are open under OI-07.
- **Source open refs:** OI-16 · **Rights open refs:** OI-07
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### place-photo:bissau — Bissau — cidade, junto ao rio Geba

- **File:** `public/places/bissau.jpg` · **Kind:** place-photo · **Subject type:** place · **Inventory class:** `distributed-referenced`
- **Image date:** 2014-04-13 — Commons file name: «Cidade de Bissau, por altura das Eleições Gerais de 13 de Abril de 2014».
- **Period represented:** Modern reference imagery for the Guiné codex entry — not a period view.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Cidade_de_Bissau,_por_altura_das_Elei%C3%A7%C3%B5es_Gerais_de_13_de_Abril_de_2014.jpg>
- **Recorded licence tag:** Public domain (VOA / US federal government work per Commons) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual.
- **Modern reference:** yes — Modern 2014 photograph, explicitly labelled «vista de 2014» / «2014 view» in credits and places.ts.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (none) are separate.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: OI-06; register-wide rights refs: none; evidence status: unverified. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `unverified` · reference: https://commons.wikimedia.org/wiki/File:Cidade_de_Bissau,_por_altura_das_Elei%C3%A7%C3%B5es_Gerais_de_13_de_Abril_de_2014.jpg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4. PD rationale/permission evidence is explicitly unverified.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: Public domain (VOA / US federal government work per Commons). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed. PD rationale/permission evidence remains unverified.
- **Source open refs:** none · **Rights open refs:** OI-06
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### place-photo:maputo — Maputo (Lourenço Marques) — baía e cidade

- **File:** `public/places/maputo.jpg` · **Kind:** place-photo · **Subject type:** place · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Exact capture date not recorded in repo docs; credited only as «vista actual».
- **Period represented:** Modern reference imagery for the Moçambique codex entry — not a period view.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Maputo_skyline_from_cruiseship_East_Africa_-_Flickr_-_moron_noodle.jpg>
- **Recorded licence tag:** CC BY 2.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by/2.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual.
- **Modern reference:** yes — Modern photograph, labelled «vista actual» / «current view»; exact date to be recorded (OI-16).
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-16. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (none) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:Maputo_skyline_from_cruiseship_East_Africa_-_Flickr_-_moron_noodle.jpg.
- **Rights status:** `licence-recorded` — Licence evidence is recorded at https://creativecommons.org/licenses/by/2.0/; no rights-cleared claim is made. Obligations are recorded or not applicable as listed, and source/process items remain separate.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by/2.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `not-required` — Recorded licence: CC BY 2.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** OI-16 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### place-document:pide-carimbo — PIDE — carimbo de saída (exit stamp), Barca d'Alva

- **File:** `public/places/pide-carimbo.png` · **Kind:** place-document · **Subject type:** historical-document · **Inventory class:** `distributed-referenced`
- **Image date:** 1968-08-28 — Date on the stamped document (Barca d'Alva, 28 August 1968); the photograph capture date is not separately recorded.
- **Period represented:** Period document image (1968) shown in the PIDE codex entry — a historical document, not a modern place view.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:Carimbo_PIDE.png>
- **Recorded licence tag:** CC BY-SA 4.0 · **Recorded licence URL:** <https://creativecommons.org/licenses/by-sa/4.0/>
- **Fact vs interpretation:** fact — Unmodified photograph of a historical document; not a claim that the stamp is an official modern logo (THIRD-PARTY-NOTICES.md §4).
- **Modern reference:** no — Period document image (1968 stamp), not a modern reference photograph.
- **Reviewer:** Legal/Publishing/Licensing + Research/Assets (Commons verification 2026-12-22); register review 2026-12-23
- **Provenance status:** `source-checked` — No asset-specific source/provenance refs are open. Source/date/label evidence is recorded in this row and the cited repo documents; this is not rights clearance. Process refs (none) and register-wide rights refs (none) are separate.
- **Rights status:** `licence-recorded` — Licence evidence is recorded at https://creativecommons.org/licenses/by-sa/4.0/; no rights-cleared claim is made. Obligations are recorded or not applicable as listed, and source/process items remain separate.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/licenses/by-sa/4.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `recorded` · changeNotice `not-applicable` · permission `not-required` — Recorded licence: CC BY-SA 4.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### map:strategic-outlines — Strategic map national outlines: Portugal (mainland), Angola (mainland + Cabinda exclave), Guiné-Bissau (mainland + 11 Bijagós islands), Moçambique

- **File:** `src/content/era1961/strategicMapGeo.generated.ts (generated from research/assets/geo/ne_countries.geojson by scripts/build-strategic-map-geo.mjs)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** 2026-12-17 — Natural Earth 1:10m admin-0 dataset fetch date; the dataset itself is a current (modern) release, not a dated historical edition.
- **Period represented:** 1961–1976 theatres as schematic national cards (shared 120×80 viewBox).
- **Source URL:** <https://www.naturalearthdata.com/>
- **Recorded licence tag:** Public domain (Natural Earth) · **Recorded licence URL:** <https://www.naturalearthdata.com/about/terms-of-use/>
- **Fact vs interpretation:** mixed — Coastlines/physical geography come from a modern dataset (fact as modern geography); the outlines are NOT a dated 1961–76 political-boundary source, and each country panel uses an independent per-country scale (visual audit F5), so cross-panel size comparison misleads. Product commit `8fad925b8e69eec1c53e4073f623544910e3a308` explicitly labels that panels use different scales; OI-19 is resolved for process/gate scope only in revision 5. Independent scales remain disclosed and OI-14 source review remains open.
- **Modern reference:** yes — Modern admin-0 dataset — the modern-reference caveat must stay explicit (OI-14); credit line shown in Credits.tsx.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-14. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (none) are excluded from this status. Recorded source: https://www.naturalearthdata.com/.
- **Rights status:** `licence-recorded` — Licence evidence is recorded at https://www.naturalearthdata.com/about/terms-of-use/; no rights-cleared claim is made. Obligations are recorded or not applicable as listed, and source/process items remain separate.
- **Rights evidence:** status `recorded` · reference: https://www.naturalearthdata.com/about/terms-of-use/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `not-required` — Recorded licence: Public domain (Natural Earth). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** OI-14 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### map:theatre-base-geo — Theatre map base geography — land, coastline, land boundary lines, rivers, lakes — for angola_norte, guine, guine_como, cabo_delgado, tete_zambeze

- **File:** `src/content/era1961/theatre/geo.generated.ts (generated from research/assets/geo/ne_extract.geojson by scripts/build-theatre-maps.mjs)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** 2026-12-17 — Natural Earth 1:10m extract fetch date; current (modern) dataset release.
- **Period represented:** 1961–1974 operations theatres (schematic base geometry behind authored overlays).
- **Source URL:** <https://www.naturalearthdata.com/>
- **Recorded licence tag:** Public domain (Natural Earth) · **Recorded licence URL:** <https://www.naturalearthdata.com/about/terms-of-use/>
- **Fact vs interpretation:** mixed — Physical base geography is fact as modern dataset; admin-0 boundary lines are current borders, not period frontiers (OI-14). The Conacri inset is hand-authored and uses no Natural Earth geometry (research/assets/geo/README.md).
- **Modern reference:** yes — Modern dataset used as base cartography; credited in Credits.tsx and THIRD-PARTY-NOTICES.md §7a.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-14. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (none) are excluded from this status. Recorded source: https://www.naturalearthdata.com/.
- **Rights status:** `licence-recorded` — Licence evidence is recorded at https://www.naturalearthdata.com/about/terms-of-use/; no rights-cleared claim is made. Obligations are recorded or not applicable as listed, and source/process items remain separate.
- **Rights evidence:** status `recorded` · reference: https://www.naturalearthdata.com/about/terms-of-use/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `not-required` — Recorded licence: Public domain (Natural Earth). Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** OI-14 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none

### map:theatre-angola_norte — Authored schematic overlay — Angola · Norte e Dembos (points, routes, relief hachures, annotations)

- **File:** `src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — authored vector schematic (2026-12), no source image.
- **Period represented:** 1961–1962: Viriato, Sanzalas, Comandos, Aldeamentos, Fronteira operations (Angola Norte).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** mixed — Place-names/figures cross-checked against the project history dossiers (visual audit S3); positions, routes and annotations are schematic («Esquema · sem escala» cartouches); a dossier-section label is not per-item primary-source proof (audit §3.3, OI-20).
- **Modern reference:** no — Authored period schematic, not a modern reference image.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-20. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-22) are excluded from this status. Recorded source: src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable).
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable) · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-20 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### map:theatre-guine — Authored schematic overlay — Guiné (Bissau) theatre

- **File:** `src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — authored vector schematic (2026-12), no source image.
- **Period represented:** 1963–1974: PAIGC war in Guiné-Bissau (operations dossier).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** mixed — Place-names/figures cross-checked against the project history dossiers (visual audit S3); positions, routes and annotations are schematic («Esquema · sem escala» cartouches); a dossier-section label is not per-item primary-source proof (audit §3.3, OI-20).
- **Modern reference:** no — Authored period schematic, not a modern reference image.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-20. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-22) are excluded from this status. Recorded source: src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable).
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable) · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-20 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### map:theatre-guine_como — Authored schematic overlay — Guiné · Como islands (Operação Tridente)

- **File:** `src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — authored vector schematic (2026-12), no source image.
- **Period represented:** 1970–1973: Operação Tridente (Como islands).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** mixed — Place-names/figures cross-checked against the project history dossiers (visual audit S3); positions, routes and annotations are schematic («Esquema · sem escala» cartouches); a dossier-section label is not per-item primary-source proof (audit §3.3, OI-20).
- **Modern reference:** no — Authored period schematic, not a modern reference image.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-20. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-22) are excluded from this status. Recorded source: src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable).
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable) · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-20 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### map:theatre-cabo_delgado — Authored schematic overlay — Cabo Delgado (Operação Nó Górdio)

- **File:** `src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — authored vector schematic (2026-12), no source image.
- **Period represented:** 1964–1974: Nó Górdio bases A Gungunhana / B Moçambique / C Nampula + Mueda/Nangololo/Miteda (dossier v2:504–506).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** mixed — Place-names/figures cross-checked against the project history dossiers (visual audit S3); positions, routes and annotations are schematic («Esquema · sem escala» cartouches); a dossier-section label is not per-item primary-source proof (audit §3.3, OI-20).
- **Modern reference:** no — Authored period schematic, not a modern reference image.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-20. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-22) are excluded from this status. Recorded source: src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable).
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable) · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-20 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### map:theatre-tete_zambeze — Authored schematic overlay — Tete / Zambeze (Wiriyamu area)

- **File:** `src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — authored vector schematic (2026-12), no source image.
- **Period represented:** 1968–1974: Tete district operations; Wiriyamu/Marosca rendered documentarily — no graphic detail, no invented casualty counts (visual audit S5; content test forbids «baixas» callouts).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** mixed — Place-names/figures cross-checked against the project history dossiers (visual audit S3); positions, routes and annotations are schematic («Esquema · sem escala» cartouches); a dossier-section label is not per-item primary-source proof (audit §3.3, OI-20).
- **Modern reference:** no — Authored period schematic, not a modern reference image.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-20. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-22) are excluded from this status. Recorded source: src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable).
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; src/content/era1961/theatre/maps.ts (authored overlay; base geometry from geo.generated.ts where applicable) · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-20 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### map:theatre-conakry — Hand-authored Conacri inset — Operação Mar Verde (Ilha de Soga staging, landing beaches, city objectives)

- **File:** `src/content/era1961/theatre/maps.ts (CONAKRY_* — hand-authored; no Natural Earth geometry)` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — authored vector schematic (2026-12), no source image.
- **Period represented:** 1970-11-21/22: Operação Mar Verde (Conacry raid).
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** mixed — Hand-authored schematic. The original staging annotation «a ~300 km NW» silently picked the higher figure of a documented source conflict: IUM ~220 km vs Memória Comum «pouco mais de 300 km» (operations dossier §5.4). Product commit `8fad925b8e69eec1c53e4073f623544910e3a308` carries «a ~220–300 km NO» next to Ilha de Soga with focused test/proof expectations and the green full gate; OI-15 is resolved for process/gate scope only in revision 5. The exact distance basis remains historically unresolved (D31). Other points/routes remain schematic (OI-20).
- **Modern reference:** no — Authored period schematic, not a modern reference image.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-20. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-22) are excluded from this status. Recorded source: src/content/era1961/theatre/maps.ts (CONAKRY_* — hand-authored; no Natural Earth geometry).
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; src/content/era1961/theatre/maps.ts (CONAKRY_* — hand-authored; no Natural Earth geometry) · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-20 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22

### map:strategic-markers — Strategic map flag markers — 25 markers with PT/EN labels and details (25 unique flag keys in MAP_MARKERS)

- **File:** `src/content/era1961/mapMarkers.ts` · **Kind:** map-layer · **Subject type:** geography · **Inventory class:** `distributed-referenced`
- **Image date:** not recorded in repo docs — Not applicable — authored data/code (2026-12), no source image.
- **Period represented:** 1961–1976 campaign flags/events shown on the strategic map.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project data/code — all rights reserved pending root LICENSE/EULA · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** mixed — Authored summaries of dossier-documented events; schematic markers, not per-item primary-source citations (OI-20). Guarded by tests/strategic-map.test.ts (PT+EN labels, valid theatre, phase/exposure rules).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Research/Assets (data + register 2026-12-23); History Desk period review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-20. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-22) are excluded from this status. Recorded source: src/content/era1961/mapMarkers.ts.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; src/content/era1961/mapMarkers.ts · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; no rights clearance is claimed.
- **Source open refs:** OI-20 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-22
- **Notes:** Count origin: revision 1 of this register counted the TypeScript interface line `flag: string` as a 26th marker; direct unique MAP_MARKERS flag keys = 25. The interface line is not a marker. No product change.

## Assets — distributed-unwired (1)

### portrait-photo:neto — Agostinho Neto

- **File:** `public/portraits/neto.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `distributed-unwired`
- **Image date:** not recorded in repo docs — Anefo/Nationaal Archief negative; exact date not recorded in repo docs.
- **Period represented:** 1961–1976: Agostinho Neto (MPLA leader).
- **Source URL:** <https://commons.wikimedia.org/wiki/File:President_MPLA,_heer_Neto_door_Den_Uyl_ontvangen_premier_Den_Uyl_en_A_Neto_(r),_Bestanddeelnr_927-8518_(cropped).jpg>
- **Recorded licence tag:** CC0 1.0 · **Recorded licence URL:** <https://creativecommons.org/publicdomain/zero/1.0/>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `source-open` — Open source/provenance refs: OI-09, OI-12. See the cited item rows for the exact source/date/label/historical questions. Process refs (none) and register-wide rights refs (OI-21) are excluded from this status. Recorded source: https://commons.wikimedia.org/wiki/File:President_MPLA,_heer_Neto_door_Den_Uyl_ontvangen_premier_Den_Uyl_en_A_Neto_(r),_Bestanddeelnr_927-8518_(cropped).jpg.
- **Rights status:** `rights-open` — Rights clearance is not claimed. Asset-specific rights refs: none; register-wide rights refs: OI-21; evidence status: recorded. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `recorded` · reference: https://creativecommons.org/publicdomain/zero/1.0/ · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Repo-recorded licence/source evidence only; external pages were not re-fetched for revision 4.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Recorded licence: CC0 1.0. Attribution and change notices are tracked in product credits/notices; no external re-fetch or rights clearance is claimed.
- **Source open refs:** OI-09, OI-12 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21

## Assets — alternate-unreferenced (0)

## Not distributed — traceability only (10)

### portrait-photo:spinola — António de Spínola

- **File:** `public/portraits/spinola.jpg` · **Kind:** portrait-photo · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** 1969-01-04 — Bissau, New Year reception as Governor-General of Guinea, 1969-01-04 (research doc 2026-12-17).
- **Period represented:** 1968–1973: Governador da Guiné; 1974: Presidente da República.
- **Source URL:** <https://commons.wikimedia.org/wiki/File:General_Ant%C3%B3nio_de_Sp%C3%ADnola,_Governador-Geral_de_Guin%C3%A9-Bissau,_cumprimentos_de_Ano_Novo_1969.png>
- **Recorded licence tag:** Public domain (PD-Portugal-URAA tag on Commons) · **Recorded licence URL:** <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA>
- **Fact vs interpretation:** fact — Documentary photograph; credit and caption are factual; the game frame around it is historical fiction (credits disclaimer).
- **Modern reference:** no — Period/historical photograph, not a present-day reference image.
- **Reviewer:** Research/Assets + Legal/Publishing/Licensing (register review 2026-12-23); History Desk review pending
- **Provenance status:** `removed` — Removed traceability row only; not distributed and not rights cleared. D25 removal does not resolve RTP-origin, PD, likeness or future-photo permission provenance.
- **Rights status:** `rights-open` — Removed under D25; RTP-origin and rights clearance are not claimed. Any future Spínola photograph requires separate D16/CEO/counsel clearance.
- **Rights evidence:** status `unverified` · reference: https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Removed under D25; RTP-origin/permission provenance was never cleared. Removal is not rights clearance and no external re-fetch was performed.
- **Obligations:** attribution `recorded` · shareAlike `not-applicable` · changeNotice `recorded` · permission `open` — Removed Spínola JPEG retained only for traceability. D25 removal does not clear RTP-origin, PD, likeness or future-photo permission questions.
- **Source open refs:** none · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** none
- **Removal:** D25 (plan/decisions.md, CEO 2026-12-19) · integrated by Lead, shared working tree 2026-12-23 (uncommitted at register revision time) · replaced by portrait-illustration:spinola (public/portraits/illus_spinola.svg)

### portrait-illustration-alt:caetano — Marcelo Caetano — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_caetano.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_caetano.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_caetano.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_caetano.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_caetano.svg` (sha256 `c7e5252567e5c06d683cae0ce3acfc304b29e1468c0bfa77492c85130821e631`)

### portrait-illustration-alt:calvao — Alpoim Calvão — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_calvao.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_calvao.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_calvao.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_calvao.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_calvao.svg` (sha256 `e756873fbf481784c6df637b75b49634aaf2177069b752928cdcf26e2167a35d`)

### portrait-illustration-alt:deslandes — Venâncio Deslandes — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_deslandes.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_deslandes.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_deslandes.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_deslandes.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_deslandes.svg` (sha256 `ad5a9b4e02706c52e65709e512332bbe185f72889310703e8f897aefd91050a4`)

### portrait-illustration-alt:kaulza — Kaúlza de Arriaga — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_kaulza.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_kaulza.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_kaulza.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_kaulza.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_kaulza.svg` (sha256 `681b627dfcca2e75cdc366d602bb6bac1151b8b4fdb894ad79dbbbe71c082cb2`)

### portrait-illustration-alt:moniz — Júlio Botelho Moniz — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_moniz.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_moniz.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_moniz.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_moniz.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_moniz.svg` (sha256 `10857fe0e6022bd279155dc0b344cda512b2aad58a7ab32cb59fa8a0dbbc0128`)

### portrait-illustration-alt:nogueira — Alberto Franco Nogueira — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_nogueira.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_nogueira.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_nogueira.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_nogueira.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_nogueira.svg` (sha256 `7e4ca4f727813b3c32c2b4766ba4b6ba69d0582d89e65db67b8d5a077b28c273`)

### portrait-illustration-alt:otelo — Otelo Saraiva de Carvalho — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_otelo.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_otelo.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_otelo.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_otelo.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_otelo.svg` (sha256 `2eddfb9dfa296e12cce00093868a818d2a8d193c227f68f278b608020f5623d9`)

### portrait-illustration-alt:soares — Mário Soares — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_soares.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_soares.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_soares.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_soares.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_soares.svg` (sha256 `7a2bedf93e621f2a5a40026408e1b91c8ec59e124566817aa64fa52fe045b348`)

### portrait-illustration-alt:vassalo — Manuel Vassalo e Silva — alternate illustration (preserved alternate; not distributed)

- **File:** `public/portraits/illus_vassalo.svg` · **Kind:** portrait-illustration · **Subject type:** real-person · **Inventory class:** `not-distributed`
- **Image date:** not recorded in repo docs — Not applicable — original vector artwork authored 2026-12-17; no source image.
- **Period represented:** Alternate art for a photographed figure; not referenced by any portrait entry.
- **Source URL:** — (original project artwork/data; no external source)
- **Recorded licence tag:** Original project artwork (SVG/code) — all rights reserved pending root LICENSE/EULA (THIRD-PARTY-NOTICES.md §9) · **Recorded licence URL:** not recorded
- **Fact vs interpretation:** interpretation — Stylised editorial interpretation, not a forensic likeness; uniforms/decorations indicative (Art & Interface research docs 2026-12-17).
- **Modern reference:** no — Not applicable.
- **Reviewer:** Art & Interface (original artwork 2026-12-17) + Research/Assets (register 2026-12-23); History Desk likeness review pending
- **Provenance status:** `removed` — Removed from the distributed inventory under OI-10 and preserved byte-for-byte at research/assets/portraits-alternates/illus_vassalo.svg; not distributed and not rights cleared. Preservation is not source/provenance closure: open source refs OI-10/OI-13 and register-wide rights refs OI-21/OI-22 remain on the cited item rows. Recorded original source path: public/portraits/illus_vassalo.svg (now absent from public/).
- **Rights status:** `rights-open` — Rights clearance is not claimed; OI-10 preservation is not rights clearance. Asset-specific rights refs: none; register-wide rights refs: OI-21, OI-22; evidence status: original-pending. Open obligations and process refs are tracked separately.
- **Rights evidence:** status `original-pending` · reference: THIRD-PARTY-NOTICES.md §9; research/assets/portraits-alternates/illus_vassalo.svg · clearanceReference: None · clearanceVerified: False · clearanceReview: None · externalRecheck: False — Original project artwork/data is recorded, but no root LICENSE/EULA or ownership/permission clearance exists; external pages were not re-fetched. Preserved under OI-10 outside distributed assets; preservation is not clearance.
- **Obligations:** attribution `not-applicable` · shareAlike `not-applicable` · changeNotice `not-applicable` · permission `open` — Original project artwork/data; no third-party licence grant is inferred. Root LICENSE/EULA, ownership and any referenced likeness review remain open; preserved under OI-10 and no rights clearance is claimed.
- **Source open refs:** OI-10, OI-13 · **Rights open refs:** none
- **Process refs (traceability only; not asset-status inputs):** none
- **Register-wide source refs:** none · **Register-wide rights refs:** OI-21, OI-22
- **Removal:** OI-10 (open): preserve-as-documented-alternates option implemented in the cycle-9 shared working tree 2026-12-23; no CEO delete/preserve decision is recorded — pending Lead/independent review · integrated by Research/Assets + Engineering cell, shared working tree 2026-12-23 (uncommitted at register revision time) · preserved at `research/assets/portraits-alternates/illus_vassalo.svg` (sha256 `1cf56582ce31c0fc6a66e6ec61f8d577a6d333bc88a414f91b16c6c3b705db5b`)

## Resolved items (7)

### OI-08 — RESOLVED (resolved for process/gate scope only in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; residuals named in the resolution remain open)

- **Owner:** Lead (exact product commit); CEO/counsel if a Spínola photo is ever reintroduced · **Resolved:** 2026-12-23 · **By:** Lead, using the exact product commit and independent SHIP reviews; process/gate scope only
- **Original item:** Process/gate category; not counted as an asset-specific source or rights item. Spínola swap (D25): spinola.jpg is deleted, illus_spinola.svg is wired with illustration labels and no photographer credit, credits/notices/manifest/tests are updated, and scripts/proof.mjs verifies 23 credit rows = 17 portrait photos + 6 place/document images plus distinct Archive entry/lightbox captures and focus restore. Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit. RTP-origin is resolved by removal, not clearance; any future Spínola photograph needs D16 CEO/counsel clearance. The legacy scripts/qa/gc-part3-ui-mobile-en.mjs QA script is historical and is not the current proof. The wired illustration remains subject to OI-13/OI-21/OI-22 — not all rights cleared.
- **Resolution:** Process/gate closure only: product commit `8fad925b8e69eec1c53e4073f623544910e3a308` contains the D25 Spínola JPEG removal, wired original SVG, credits/notices/manifest updates and distinct Archive entry/lightbox proof. The green gate was 57 suites/529 tests, a11y 0/11, visual-rights 32/32 and proof 360 shots/82 scenes/0 errors/0 overflow. Removal is not RTP clearance; OI-13/OI-21/OI-22 and any future photograph decision remain open.
- **Source:** D25 (plan/decisions.md); research/sources/2026-12-23-spinola-replacement.md; independent-review NO-SHIP follow-up 2026-12-23; product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; research/qa/2026-12-23-core-closure-cycle-5.md §8
- **Asset refs:** portrait-illustration:spinola
  - public/portraits/spinola.jpg absent from disk (git status shows D)
  - src/content/era1961/portraits.ts spinola definition wires /portraits/illus_spinola.svg with illustration: true and no photographer credit/sourceUrl/licenseUrl/changeNote
  - src/content/credits.ts: PORTRAIT_CREDITS has 17 rows; spinola row removed; António de Spínola listed in illustrationsHistorical PT+EN; CREDITS_VERSION 2026-12-23
  - scripts/proof.mjs credits guard expects 23 rows = 17 portrait photos + 6 place/document images
  - THIRD-PARTY-NOTICES.md §3 heading «Historical portrait photographs (17 distributed)»; spinola row moved to the not-distributed note; §5 wired 27 / alternates 9; §6 RTP-described-still sentence updated
  - research/sources/portraits-manifest.json spinola entry records the illustration and the removed JPEG provenance
  - focused tests baseline reproduced independently at 14/14 (tests/portraits.test.ts, tests/credits.test.ts, tests/credit-text.test.ts) before the new notices guard; 15/15 after
  - Lead follow-up 2026-12-23 records direct focused tests 14/14 passed before this revision; baseline reproduced independently (14/14), 15/15 after adding the notices §5 guard
  - Archive SVG entry/lightbox/no-photographer-credit/focus guards in scripts/proof.mjs per Lead report; not re-verified by this register (proof.mjs not edited by this task)
  - revision 3 (independent-review NO-SHIP follow-up): OI-08 returned from resolvedItems to openItems because the full gate + commit are still pending
  - revision 4 focused core run: npx vitest run tests/credits.test.ts tests/portraits.test.ts tests/credit-text.test.ts → 15/15 passed (credits 7, portraits 4, credit-text 4); relevant places/theatre-maps/strategic-map run → 30/30 passed; no full check/proof run
  - revision 4 independent file(1) recheck: all 17 current portrait JPEGs are baseline JPEG 700×817; spinola.jpg is absent and illus_spinola.svg is present
  - revision 4 semantic validator baseline: 32 PASS / 0 FAIL; 14 temporary out-of-repo negative fixtures all failed for their intended semantic/count/mirror reasons, including a deleted distributed file with recomputed summary
  - Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit. Independent audio, visual-register, map/proof and telemetry-summary reviews are SHIP.
  - Exact product commit: `8fad925b8e69eec1c53e4073f623544910e3a308` (`Add core-closure cycle 5 audio, visual and trust fixes`). Evidence: `research/qa/2026-12-23-core-closure-cycle-5.md`; independent audio/visual/map/proof/telemetry/docs reviews SHIP. Revision 5 closes process/gate scope only; no external rights clearance or CC-1 sign-off.

### OI-11 — RESOLVED (resolved for process/gate scope only in product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`; OI-10 and all asset-specific/register-wide source/rights residuals remain open)

- **Owner:** Research/Assets + Lead (exact product commit; existing independent cycle-9 implementation review SHIP) · **Resolved:** 2026-12-24 · **By:** Lead, using exact product commit eb271f445a4f02f11ea9064b02555cc4332894a7 and the existing independent cycle-9 OI-11 implementation review SHIP; process/gate scope only
- **Original item:** Process/gate category; not counted as an asset-specific source or rights item. portraits-manifest.json coverage was extended on 2026-12-23 to all 17 distributed photo-backed definitions plus the wired Spínola illustration (18 entries), with generator synchronisation and coverage/core-field guards. Credits, notices and the visual-rights register independently cover all 17 current JPEGs. Implementation and the existing independent cycle-9 review are SHIP; revision 6 closes only this process/gate item at the exact pinned commit. Coverage is not external source verification or rights clearance.
- **Resolution:** Process/gate closure only at product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`: the completed portrait manifest has exactly 18 one-way refs (17 current portrait-photo assets including distributed-unwired neto, plus portrait-illustration:spinola). The Lead's existing cycle-9 gate at that commit was 68 suites/687 tests, 25 Python tests + 37/37 visual-rights checks, and proof 375 events/82 scenes/35 turns/1 natural alternative/0 console errors/0 overflow. OI-10 and every asset-specific/register-wide source/rights item remain open; no external rights clearance, G6/CC-1 closure, CEO acceptance or push authorisation is claimed.
- **Source:** visual audit F7/R4; rights-credits-register §3 gap (b); product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`; research/qa/2026-12-23-core-closure-cycle-9.md §§1–2, 7–8
- **Asset refs:** portrait-photo:salazar, portrait-photo:tomas, portrait-photo:moreira, portrait-photo:galvao, portrait-photo:delgado, portrait-photo:cabral, portrait-photo:neto, portrait-photo:roberto, portrait-photo:moniz, portrait-photo:nogueira, portrait-photo:caetano, portrait-photo:vassalo, portrait-photo:deslandes, portrait-photo:soares, portrait-photo:otelo, portrait-photo:calvao, portrait-photo:kaulza, portrait-illustration:spinola
  - Exact product commit: `eb271f445a4f02f11ea9064b02555cc4332894a7` (`Add core-closure cycle 9 audio and platform evidence`). Evidence: research/qa/2026-12-23-core-closure-cycle-9.md §§1–2 and research/qa/2026-12-24-final-verification-review.md.
  - Lead final governed gate at that commit: 68 suites/687 tests, a11y 0/11, 25 Python tests + 37/37 visual-rights checks; proof 375 events/82 scenes/35 turns/1 natural alternative/0 console errors/0 overflow.
  - research/sources/portraits-manifest.json contains 18 entries: 17 current portrait-photo assets (including distributed-unwired neto) plus portrait-illustration:spinola; removed spinola.jpg, all nine alternate illustration rows, places and maps are excluded.
  - Existing independent cycle-9 OI-11 implementation review: SHIP (research/qa/2026-12-23-core-closure-cycle-9.md §8); separate revision-6 review remains with the Lead, and no CEO acceptance is claimed. Generator determinism and coverage/core-field guards are retained.

### OI-15 — RESOLVED (resolved for process/gate scope only in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; residuals named in the resolution remain open)

- **Owner:** History Desk + Lead · **Resolved:** 2026-12-23 · **By:** Lead, using the exact product commit and independent SHIP reviews; process/gate scope only
- **Original item:** Process/gate category; not counted as an asset-specific source or rights item. Conacry distance conflict: the original conakry map annotation «a ~300 km NW» (Ilha de Soga staging) silently picked the higher figure of a documented conflict — IUM ~220 km vs Memória Comum «pouco mais de 300 km» (operations dossier §5.4, flagged «distance conflict»). Resolve by noting the 220 km alternative or keeping «~300 km» with a sourceRef; do not silently select one figure. Current state 2026-12-23: the Conacry annotation is «a ~220–300 km NO», preserving the documented IUM ~220 km versus Memória Comum >300 km conflict. The exact unit expectation and full-flow visible/inside/no-overlap proof passed; independent map review is SHIP. Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit. The exact distance basis remains historically unresolved; the dual range does not select a winner.
- **Resolution:** Process/gate closure only: product commit `8fad925b8e69eec1c53e4073f623544910e3a308` contains «a ~220–300 km NO» and the focused/full-flow visibility proof. This preserves the IUM/Memória Comum source conflict; D31's exact distance basis and OI-20 source work remain open.
- **Source:** research/history/2026-12-16-operations-dossier.md §5.4; visual audit S3/P6; src/content/era1961/theatre/maps.ts conakry annotation; tests/theatre-maps.test.ts; scripts/proof.mjs Conacry check; product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; research/qa/2026-12-23-core-closure-cycle-5.md §8
- **Asset refs:** map:theatre-conakry
  - Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit.
  - Exact product commit: `8fad925b8e69eec1c53e4073f623544910e3a308` (`Add core-closure cycle 5 audio, visual and trust fixes`). Evidence: `research/qa/2026-12-23-core-closure-cycle-5.md`; independent audio/visual/map/proof/telemetry/docs reviews SHIP. Revision 5 closes process/gate scope only; no external rights clearance or CC-1 sign-off.

### OI-17 — RESOLVED (resolved for process/gate scope only in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; residuals named in the resolution remain open)

- **Owner:** Lead + Engineering · **Resolved:** 2026-12-23 · **By:** Lead, using the exact product commit and independent SHIP reviews; process/gate scope only
- **Original item:** Process/gate category; not counted as an asset-specific source or rights item. The greyscale/patterns proof gate was absent in the revision-3 snapshot. Current state 2026-12-23: checkGreyscaleMapOn and the strategic + Viriato captures passed in the full proof with computed filter restoration; patterns, text labels, numbers and glyphs remain visible non-colour alternatives. Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit. Coverage of the other theatre maps and an in-proof negative control remain explicit residuals, not claimed closures.
- **Resolution:** Process/gate closure only: product commit `8fad925b8e69eec1c53e4073f623544910e3a308` contains the strategic + Viriato greyscale/pattern captures with computed filter restoration and the green full proof. Broader theatre-map coverage and an in-proof negative control remain explicit residuals; no rights clearance is inferred.
- **Source:** plan/v04-visual-map-journal.md §7 evidence gates; visual audit F8/P7; scripts/proof.mjs checkGreyscaleMapOn and current capture call sites; product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; research/qa/2026-12-23-core-closure-cycle-5.md §8
- **Asset refs:** map:strategic-outlines, map:theatre-base-geo, map:theatre-angola_norte, map:theatre-guine, map:theatre-guine_como, map:theatre-cabo_delgado, map:theatre-tete_zambeze, map:theatre-conakry, map:strategic-markers
  - Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit.
  - Exact product commit: `8fad925b8e69eec1c53e4073f623544910e3a308` (`Add core-closure cycle 5 audio, visual and trust fixes`). Evidence: `research/qa/2026-12-23-core-closure-cycle-5.md`; independent audio/visual/map/proof/telemetry/docs reviews SHIP. Revision 5 closes process/gate scope only; no external rights clearance or CC-1 sign-off.

### OI-18 — RESOLVED (resolved for process/gate scope only in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; residuals named in the resolution remain open)

- **Owner:** Lead · **Resolved:** 2026-12-23 · **By:** Lead, using the exact product commit and independent SHIP reviews; process/gate scope only
- **Original item:** Process/gate category; not counted as an asset-specific source or rights item. guine_como annotation collision (visual audit F2): the map cell moved «a noroeste, fora da carta» from y 344 to y 430. Current state 2026-12-23: «a noroeste, fora da carta» moved from y 344 to y 430. Pairwise unit assertions and full-flow visible/inside/no-overlap/no-occluder proof passed; old-position mutations fail (529.2 heuristic unit area and 2073.036 px² full-world browser area), while the new browser overlap is 0. Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit. The unit rectangle model remains heuristic and the default-camera clipping limitation is documented separately.
- **Resolution:** Process/gate closure only: product commit `8fad925b8e69eec1c53e4073f623544910e3a308` contains the y=430 annotation move, pairwise regressions and browser proof reducing the measured overlap to 0. The heuristic unit model and default-camera decorative-clipping limitation remain documented.
- **Source:** visual audit F2/P2; src/content/era1961/theatre/maps.ts guine_como annotations; tests/theatre-maps.test.ts overlap assertions; scripts/proof.mjs guine_como separation checks; product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; research/qa/2026-12-23-core-closure-cycle-5.md §8
- **Asset refs:** map:theatre-guine_como
  - Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit.
  - Exact product commit: `8fad925b8e69eec1c53e4073f623544910e3a308` (`Add core-closure cycle 5 audio, visual and trust fixes`). Evidence: `research/qa/2026-12-23-core-closure-cycle-5.md`; independent audio/visual/map/proof/telemetry/docs reviews SHIP. Revision 5 closes process/gate scope only; no external rights clearance or CC-1 sign-off.

### OI-19 — RESOLVED (resolved for process/gate scope only in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; residuals named in the resolution remain open)

- **Owner:** Lead · **Resolved:** 2026-12-23 · **By:** Lead, using the exact product commit and independent SHIP reviews; process/gate scope only
- **Original item:** Process/gate category; not counted as an asset-specific source or rights item. Strategic-map panels use independent per-country scales (each country fitted to the shared 120×80 card), so cross-panel size comparison misleads; add the honesty note «painéis em escalas diferentes» to map.honesty/map.legendNote or implement a common cross-panel scale. Current state 2026-12-23: map.honesty now states «painéis em escalas diferentes» / «panels use different scales»; the bilingual unit expectation and full-proof honesty check passed. Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit. Independent per-country scales remain unchanged and are now disclosed rather than presented as directly comparable.
- **Resolution:** Process/gate closure only: product commit `8fad925b8e69eec1c53e4073f623544910e3a308` contains the PT+EN different-panel-scale honesty copy and proof. Independent per-country scales remain unchanged and disclosed; OI-14 period-boundary sourcing remains open.
- **Source:** visual audit F5/P6; scripts/build-strategic-map-geo.mjs:178; product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; research/qa/2026-12-23-core-closure-cycle-5.md §8
- **Asset refs:** map:strategic-outlines
  - Lead full gate 2026-12-23: npm run check && npm run proof exit 0 — 57 suites/529 tests, a11y 0/11, visual-rights 32/32; proof 360 shots/82 scenes/1 natural alternative/0 console errors/0 overflow. Revision 4 kept this process item open pending the exact product commit.
  - Exact product commit: `8fad925b8e69eec1c53e4073f623544910e3a308` (`Add core-closure cycle 5 audio, visual and trust fixes`). Evidence: `research/qa/2026-12-23-core-closure-cycle-5.md`; independent audio/visual/map/proof/telemetry/docs reviews SHIP. Revision 5 closes process/gate scope only; no external rights clearance or CC-1 sign-off.

### OI-23 — RESOLVED (corrected and included in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; revision 5 retains resolved status)

- **Owner:** Art & Interface + Legal documentation owners; documentation correction recorded by Research/Assets + Legal/Publishing/Licensing under Lead follow-up; product IDs unchanged · **Resolved:** 2026-12-23 · **By:** Research/Assets + Legal/Publishing/Licensing (this register task), per Lead follow-up
- **Original item:** Naming discrepancy «rebola» vs «rebelo»: the fictional-illustration research doc and the THIRD-PARTY-NOTICES.md §5 file list name illus_rebola.svg, but no such file exists — the shipped/wired file is public/portraits/illus_rebelo.svg and the product id/credits use «rebelo» / «Sr. Joaquim Rebelo». Correct the documentation (the notices §5 list also thereby names 36 files with one wrong name).
- **Resolution:** research/assets/2026-12-17-portrait-illustrations-fictional.md corrected (id rebola→rebelo, file illus_rebola.svg→illus_rebelo.svg, display name «Sr. Joaquim Rebola»→«Sr. Joaquim Rebelo», errata note added) and THIRD-PARTY-NOTICES.md §5 file list corrected (illus_rebola→illus_rebelo), matching the product rename in commit 9a0ed41 and the actual shipped file public/portraits/illus_rebelo.svg (39 359 bytes, identical artwork). Legacy scene/proof IDs (scripts/proof.mjs scene ID «28-scene-ultimo-servico-rebola») and dated QA history (research/qa/2026-12-17-game-tester-part3.md, research/qa/2026-12-18-external-playtest-feedback.md, plan/CONTEXT.md) intentionally preserved; product IDs not renamed. Dated pre-rename snapshots that still show the old name (research/sources/2026-12-17-credits-final.md PT/EN lists) are left unchanged as dated history. Focused guard added in tests/credits.test.ts and hardened in revision 3: harvests only the notices §5 Files: list line (not whole-section prose), supports letters/digits/hyphens case-insensitively, and keeps set equality + duplicate detection against actual public/portraits SVG filenames; the punctuation-sensitive prose-count assertion was removed; a wrong or missing filename fails. Existing §3/§4 tests cover photo/place counts — this guard does not prove wired/alternate splits. Product commit `8fad925b8e69eec1c53e4073f623544910e3a308` includes the correction; revision 5 records that exact baseline.
- **Source:** research/assets/2026-12-17-portrait-illustrations-fictional.md; THIRD-PARTY-NOTICES.md §5; src/content/era1961/portraits.ts
- **Asset refs:** portrait-illustration:rebelo
  - public/portraits/illus_rebelo.svg exists (39 359 bytes); no illus_rebola.svg on disk
  - research/qa/2026-12-18-external-playtest-feedback.md:8 records the accepted rename to Sr. Joaquim Rebelo in commit 9a0ed41
  - git diff of the two corrected docs shows only the naming tokens plus the errata note
  - npx vitest run tests/credits.test.ts tests/portraits.test.ts tests/credit-text.test.ts → 15/15 passed (credits 7, portraits 4, credit-text 4)
  - negative check: the same comparison fails on the legacy illus_rebola name and on a list missing one file
  - revision 3: hardened guard re-run — 15/15 focused tests passed; negative checks fail on the legacy illus_rebola name and on a missing name; case-insensitive harvest verified
  - revision 4 final focused re-run: tests/credits.test.ts, tests/portraits.test.ts and tests/credit-text.test.ts → 15/15 passed; notices §5 still matches all 36 actual SVG filenames
  - Product commit `8fad925b8e69eec1c53e4073f623544910e3a308` contains the corrected documentation and notices; revision 5 retains OI-23 as resolved without inferring rights clearance.

## Method and limits

- Register derived from current product references and repo evidence: src/content/era1961/portraits.ts, places.ts, credits.ts, theatre/maps.ts, mapMarkers.ts, strategicMapGeo.generated.ts, theatre/geo.generated.ts, src/ui/StrategicMap.tsx, src/sim/strategicMap.ts, research/sources manifests, THIRD-PARTY-NOTICES.md and public/ listings. generate adds only missing distributed portrait-photo entries, synchronises manifest semantics/file fields and rebuilds the derived summary; existing core credit fields and notes are preserved. validate remains read-only.
- No network verification or external page re-fetch was performed for revision 4. Repo-recorded Commons checks (2026-12-17 and the pide-carimbo check of 2026-12-22) are evidence of what repo docs record, not fresh external clearance; no historical fact was asserted from memory.
- Informational only, not legal advice. G6 and external rights clearance remain open; this register does not claim G6 closure, external rights clearance or release sign-off. Exact product commit `eb271f445a4f02f11ea9064b02555cc4332894a7` is recorded only for OI-11, while legacy `8fad925b8e69eec1c53e4073f623544910e3a308` remains the anchor for the five older process/gate closures and historical OI-23 evidence, with evidence in research/qa/2026-12-23-core-closure-cycle-9.md and research/qa/2026-12-23-core-closure-cycle-5.md.
- provenanceStatus is source/provenance only. rightsStatus, rightsEvidence and obligations are separate: source-checked can be rights-open, and licence-recorded is not rights-cleared. Every current clearanceReference is null, clearanceVerified is false and clearanceReview is null, so no asset is marked rights-cleared.
- Clearance validation checks the presence and internal consistency of a matching repo-local JSON clearance record; it cannot prove legal sufficiency, authorship, permission or external truth. Actual licence/permission evidence and CEO/counsel review remain necessary before any rights-cleared claim.
- Provenance/rights totals cover only current inventory rows in assets; notDistributed traceability rows are excluded from those totals and reported separately. The removed Spínola JPEG is separately removed/rights-open and is never counted as distributed or rights-cleared.
- Inventory is derived from actual product references and public media files. Referenced public files and referenced map layers are reported separately from distributed-unwired files, alternate-unreferenced files and notDistributed traceability rows. Item categories and affected-asset metrics overlap and are never added together.
- Open items are classified as 14 asset-specific (7 source + 7 rights), 2 register-wide rights and 0 process items. Seven resolved items comprise OI-23 and six exact-commit process items (five legacy anchors plus OI-11 at cycle 9). processRefs on current asset rows are open traceability links only; resolvedItems retain one-way assetRefs for history. These links are not additional assets and not inputs to asset-specific totals.
- OI-08, OI-15, OI-17, OI-18 and OI-19 remain resolved for process/gate scope only at legacy exact product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; OI-11 is resolved for process/gate scope only at cycle-9 exact product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`. OI-01…OI-07, OI-09, OI-10, OI-12…OI-14, OI-16 and OI-20…OI-22 remain open; seven items are resolved in total. No external rights or history item is closed by these process checkpoints.
- RTP bound (re-checked 2026-12-23): In the current working-tree inventory, no RTP media file/embed was found; five credited outbound RTP links remain. External pages were not re-fetched for this register, so this is not fresh external provenance clearance. The known RTP-described Spínola still is removed by D25, not cleared.
- D25 Spínola: spinola.jpg is absent and illus_spinola.svg is the wired original illustration with no photographer credit, sourceUrl, licenceUrl or changeNote. Removal is not RTP clearance; any future photograph requires D16 CEO/counsel clearance. OI-08 is resolved for process/gate scope only at product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; OI-13/OI-21/OI-22 remain open.
- Latest shared-tree map/proof changes (Conacry dual figure, overlap assertions, scale-honesty expectations and greyscale helpers/captures) passed the Lead full gate and independent map review SHIP; this register revision did not edit those product files. OI-15/OI-17/OI-18/OI-19 are resolved for process/gate scope only at product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; their documented residuals remain open.
- Natural Earth admin-0 is a modern dataset, not a dated 1961–1976 political-boundary source (OI-14). Map process items OI-15/OI-17/OI-18/OI-19 are resolved for process/gate scope only at product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; no map/product file was edited by this register revision.
- Modern place-photo dates/labels remain explicit where recorded; lisboa/goa/maputo exact dates remain open under OI-16. pide-carimbo remains a period document image with its recorded CC BY-SA 4.0 evidence and obligations, not a rights-cleared declaration.
- Real-person SVG illustrations are stylised interpretations, not forensic likenesses (OI-13); likeness/no-endorsement (OI-21) and root LICENSE/EULA/original-artwork rights (OI-22) remain open. Fictional/collective labels do not clear rights.
- neto remains the sole distributed-unwired definition (OI-09); nine alternate SVGs remain unreferenced (OI-10); portraits-manifest.json now covers all 17 current photo-backed definitions plus the wired Spínola illustration (18 entries), and OI-11 is resolved for process/gate scope only at eb271f445a4f02f11ea9064b02555cc4332894a7. The validator checks actual credits/notices/files and the exact one-way refs; coverage is not external source verification or rights clearance, and OI-10 and the other source/rights residuals remain open.
- The strategic-marker count is derived from unique MAP_MARKERS flag keys (25). Revision 1 historically counted the TypeScript interface line `flag: string` as a 26th marker; that interface line is not a marker.
- Code-drawn bands/patterns/glyphs, monograms, emblem, favicon and UI icons are original project code/art covered by THIRD-PARTY-NOTICES.md §5/§9 and are outside this visual asset inventory; no rights clearance is inferred. The Lead full-gate greyscale/patterns proof is green; OI-17 is resolved for process/gate scope only at product commit `8fad925b8e69eec1c53e4073f623544910e3a308`, while broader coverage and negative-control residuals remain open.

## Reproduction

`npm run visual-rights:generate` runs `python3 scripts/qa/visual_rights_register.py generate`, synchronising missing portrait-manifest entries and the derived summary before rebuilding this mirror. `npm run visual-rights:check` runs the Python regression tests and the read-only validator. The validator derives inventory and semantic expectations from current product references, credits, notices, manifests and disk, and compares this mirror with an in-memory render.
