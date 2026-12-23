# Conacry distance verification — OI-15 (2026-12-23)

## Finding

The annotation in `src/content/era1961/theatre/maps.ts` (`CONAKRY_ANNOTATIONS`, currently around line 418) concerns the sea approach from **Ilha de Soga**, the staging base in the Bijagós, to **Conacry**, the objective. It does not describe a distance between two points inside the city inset.

The sources genuinely conflict:

- `research/history/2026-12-16-operations-dossier.md` §5.4 (around line 350) records «~220–300 km to Conakry» and explicitly marks «distance conflict»: IUM «~220 km» versus Memorial/Memória Comum «pouco mais de 300 km».
- IUM, **Cadernos n.º 32**, p. 117, says the base was established on Ilha de Soga «a cerca de 220 km do objetivo» (citing Marinho, 2006, p. 70): <https://www.ium.pt/files/publicacoes/Cadernos/32/Cadernos_IUM_32_Teatro_Operacoes_Guine_1963_1974.pdf>.
- **Memória Comum**, «Ataque a Conacri: não só», says «Da ilha de Soga a Conacri distavam pouco mais de 300 quilómetros»: <https://www.memoriacomum.org/dossier/amilcar-cabral/ataque-conacri-nao-so>.

Both external passages were fetched and checked on 2026-12-23. The A25A page contains no distance figure and is not the source of either number. Marinho (2006) itself was not read; the measurement basis (straight line versus sailed route and exact reference point) remains unresolved.

## Direction

NW is supported. The dossier spec calls for an off-map NW arrow (around lines 571 and 685–691), and the map places Soga up-left of the city points. An independent haversine sanity check using Conakry (9.538°N, 13.677°W) and Mapcarta's tertiary Ilha de Sogá location (approximately 11.35°N, 15.867°W) gives about 313 km and a NW bearing. This is consistent with the 300+ figure but does not disprove the 220 km figure; the exact island location and measurement basis are not conclusively sourced. Mapcarta was used only as a tertiary direction sanity check: <https://mapcarta.com/17084088>.

## Recommended product treatment

Use the dossier's dual-figure synthesis rather than silently selecting one source:

- PT annotation: `a ~220–300 km NO`.
- Keep the association with operations dossier §5.4, whose source label is already rendered publicly through `publicSourceRef` on the scene callouts. Do not add another callout solely for this fact; that would increase reading density.
- The existing annotation model has one verbatim `text` value, not a PT/EN pair. «NO» corrects the current English «NW» abbreviation in PT product copy. Annotation-level EN localisation remains part of the already-open EN theatre tail; this fix does not claim to close it.

The Lead can implement this dual-source range without a CEO historical-claim decision because it preserves the documented disagreement. Keeping or choosing one figure alone would require the CEO/History Desk claim gate.

## Related documentation findings

- The dossier body said «Memorial Comum» in six places, while its source register and the site itself say **«Memória Comum»**. The Lead corrected all six body occurrences on 2026-12-23; dated QA snapshots were not altered.
- The dossier spec already carried the 220–300 km range, but implementation reduced it to ~300 km. This verification restores the documented uncertainty rather than introducing a new claim.
- No other product-code occurrence of the contested distance was found in `src/` during the History Desk scan.

## Limits

This is source verification, not a determination of which distance is historically correct. Exact island coordinates, Marinho's underlying measurement and straight-line versus route distance remain open. No product file was edited by the History Desk cell; implementation and browser evidence belong to the Lead/map cell.
