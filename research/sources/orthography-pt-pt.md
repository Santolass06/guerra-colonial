# PT-PT orthography policy — D26 (2026-12-22)

## Decision

Product copy uses the **AO90 variant recommended for Portugal (PT-PT)**, as chosen by the CEO on 2026-12-22. Historical documents and direct historical quotations may retain their period orthography. Repository documentation and code identifiers remain English; English game values are not migrated.

This is not a blanket conversion to the forms used in Brazil. AO90 contains mandatory suppressions, retained consonants and dual spellings, and Priberam's Portugal/Brazil metadata differs by word.

## Source precedence

1. **Priberam, `Grafia em Portugal`**, for regional variants. The exact entry URL and a note sit beside every rule in [`orthography-pt-pt-rules.json`](./orthography-pt-pt-rules.json). Only the orthographic metadata is used; dictionary definitions may themselves use older spelling.
2. **The common post-AO90 form** where no Portugal-specific retention is marked. `heroico` is cross-checked against [FLiP Base IX](https://www.flip.pt/Acordo-Ortografico/Texto/Base-IX-Da-acentuacao-grafica-das-paroxitonas/); terminal `-êem` verb forms against the [Ciberdúvidas AO90 summary, Base K](https://ciberduvidas.iscte-iul.pt/artigos/rubricas/acordo/o-que-nao-muda-com-o-acordo-ortografico-1990/1507).
3. **[FLiP, AO90 Base IV](https://www.flip.pt/Acordo-Ortografico/Texto/Base-IV-Das-sequencias-consonanticas/)** for the legal framework of retained, suppressed and dual consonants.

Some older FLiP answers and the current Priberam Portugal metadata do not choose the same variant. D26 uses the current Priberam **Portugal** field for those regional choices rather than mixing variants within one word family. Examples: [detetar](https://dicionario.priberam.org/pt-pt/detetar) is marked for Portugal while Brazil retains detectar; [elétrica](https://dicionario.priberam.org/pt-pt/elétrica) has the Portugal metadata eléctrica.

## Authoritative rule register

`research/sources/orthography-pt-pt-rules.json` is the single rule source imported by `scripts/qa/orthography-policy.ts`. Every rule has a source URL and a note; `tests/orthography.test.ts` checks uniqueness and source presence.

The migration currently changes only these families:

| Family | PT-PT form applied | Important boundary |
|---|---|---|
| `excepc` → `excec` | `excecional`, `excecionais`, `excecionalmente` | Does **not** match `excepção`/`excepções`, retained in Portugal |
| `recep` → `rece` | `receção`, `recetivo` | Portugal metadata differs from Brazil |
| `concep` → `conce` | `conceção`, `concetual` | Portugal metadata differs from Brazil |
| `decep` → `dece` | `deceção`, `Dececionado` | The EN lookup key follows the PT source text |
| `intercep` → `interce` | `interceção`, `intercetar`/`intercetada` | Portugal metadata differs from Brazil |
| `percep` → `perce` | `perceção`, `percetível` | Portugal metadata differs from Brazil |
| `aspect` → `aspet` | `aspeto` | Portugal metadata differs from Brazil |
| `perspectiv` → `perspetiv` | `perspetiva` | Portugal metadata differs from Brazil |
| `respectiv` → `respetiv` | `respetivo`/`respetivos` | Portugal metadata differs from Brazil |
| `detect` → `detet` | `detetar`, `detetada`, `detetado` | Portugal metadata differs from Brazil |
| `óptic` → `ótic` | `ótico` | Does not alter `óptimo`, retained in Portugal |
| `heróic` → `heroic` | `heroico`/`heroica` | Common post-AO90 paroxytone form |
| terminal `-êem` | `veem`, `leem`, `deem`, `creem`, `releem`, `preveem` | Common accent rule |
| `sub-sector`/`sub-setor`/`subsetor` | `subsector`/`subsectores` | Portugal spelling and hyphenation |

## Forms that must not be bulk-converted

The following occur in PT-PT metadata as retained forms, or as accepted Portugal variants. Their presence is not a defect under D26:

`acção`, `activo`, `activista`, `acto`, `actual`, `actuar`, `adoptar`, `colectivo`, `contacto`, `direcção`, `directo`, `directiva`, `director`, `directório`, `efectivo`, `exacto`, `excepção`, `facto`, `factura`, `inspecção`, `inspector`, `objecção`, `objecto`, `objectivo`, `objector`, `óptimo`, `projectar`, `projecto`, `protecção`, `reacção`, `rebaptizar`, `redacção`, `sector`, `susceptível`, `transacção`, `abstracção`, `baptista`, `coacção`, `eléctrica`, `fractura`, `nocturno`, `optimismo`, `reactor`, `recta`, `reflectir`, `táctico`, `trajectória`, `anteprojecto`, `afectar`, `actividade`, `colecção`, `selecção`, `correcto`, `factor`, `espectacular`.

`sector`/`setor` is a dual-spelling case; the project preserves the existing Portugal form rather than rewriting it by default. `facto`/`fato` and `contacto`/`contato` must not be treated as interchangeable house-style targets without a new CEO decision.

## Historical exceptions

[`orthography-exceptions.json`](./orthography-exceptions.json) is empty at this decision point: the earlier exceptions are already PT-PT retained forms and need no special waiver. The exception engine remains for a future direct quotation whose period form would otherwise be migrated. Add an exact, sourced fragment, not a single common word; tests cover quotation-versus-narration behaviour with a synthetic register.

## Verification

- `npx vite-node scripts/qa/migrate-ao90.ts` — dry-run must report zero replacements, zero unexpected hits, zero warnings and zero unused exceptions.
- `npx vitest run tests/orthography.test.ts` — project scan, sourced rules, PT-PT mappings, retained forms, historical fragments, nested conditionals/dictionaries, EN/ID exclusion and JSX coverage.
- `npm test` — includes PT/EN lookup parity, private/bond fallback checks and all content tests.
- `npm run typecheck` and `npm run lint` — the scanner uses the installed TypeScript AST; no new dependency was added.

The final migration applied **54 replacements in 18 files**. AST comparison against the pre-migration snapshot found 53 changed literals and one intended PT lookup-key change (`Decepcionado` → `Dececionado`), with no structural, English-value or ID changes.
