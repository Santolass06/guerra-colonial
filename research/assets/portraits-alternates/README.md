# Preserved alternate portrait illustrations (OI-10)

**Status:** preserved outside distributed assets · **not rights-cleared** · **OI-10 remains open** pending Lead and independent review.

These nine `illus_*.svg` files are **unreferenced alternate** original vector artwork for photographed figures. No product code path references them: each figure's `PORTRAITS` definition wires its JPEG (for example `caetano` → `/portraits/caetano.jpg`), and the `illus_<name>` stem appears nowhere under `src/`. They previously sat in `public/portraits/`, where they shipped as unused build weight. Under OI-10 they are **preserved here, byte-for-byte, outside the distributed `public/` tree** rather than deleted, so the artwork and its provenance remain available for review.

Preservation is **not** rights clearance and **not** source/provenance closure. These rows stay `rights-open` (register-wide OI-21/OI-22; real-person likeness review OI-13) and `provenanceStatus: removed` from the distributed inventory in `research/sources/visual-rights-register.json`. No root LICENSE/EULA or ownership/permission clearance exists. Do not redistribute, publish, or describe these files as rights-cleared.

The wired Spínola illustration `public/portraits/illus_spinola.svg` is **not** part of this set and remains a distributed, render-referenced asset.

## Preservation manifest

Bytes were preserved exactly; the SHA-256 of each preserved file matches its original `public/portraits/` bytes. The semantic validator (`scripts/qa/visual_rights_register.py`) re-checks every `notDistributed` row that carries `removal.preservedAt`: the path must be repo-local inside `research/assets`, the file must exist, and `removal.sha256` must match the actual SHA-256.

| # | Original public path (now absent) | Preservation path | SHA-256 |
|---:|---|---|---|
| 1 | `public/portraits/illus_caetano.svg` | `research/assets/portraits-alternates/illus_caetano.svg` | `c7e5252567e5c06d683cae0ce3acfc304b29e1468c0bfa77492c85130821e631` |
| 2 | `public/portraits/illus_calvao.svg` | `research/assets/portraits-alternates/illus_calvao.svg` | `e756873fbf481784c6df637b75b49634aaf2177069b752928cdcf26e2167a35d` |
| 3 | `public/portraits/illus_deslandes.svg` | `research/assets/portraits-alternates/illus_deslandes.svg` | `ad5a9b4e02706c52e65709e512332bbe185f72889310703e8f897aefd91050a4` |
| 4 | `public/portraits/illus_kaulza.svg` | `research/assets/portraits-alternates/illus_kaulza.svg` | `681b627dfcca2e75cdc366d602bb6bac1151b8b4fdb894ad79dbbbe71c082cb2` |
| 5 | `public/portraits/illus_moniz.svg` | `research/assets/portraits-alternates/illus_moniz.svg` | `10857fe0e6022bd279155dc0b344cda512b2aad58a7ab32cb59fa8a0dbbc0128` |
| 6 | `public/portraits/illus_nogueira.svg` | `research/assets/portraits-alternates/illus_nogueira.svg` | `7e4ca4f727813b3c32c2b4766ba4b6ba69d0582d89e65db67b8d5a077b28c273` |
| 7 | `public/portraits/illus_otelo.svg` | `research/assets/portraits-alternates/illus_otelo.svg` | `2eddfb9dfa296e12cce00093868a818d2a8d193c227f68f278b608020f5623d9` |
| 8 | `public/portraits/illus_soares.svg` | `research/assets/portraits-alternates/illus_soares.svg` | `7a2bedf93e621f2a5a40026408e1b91c8ec59e124566817aa64fa52fe045b348` |
| 9 | `public/portraits/illus_vassalo.svg` | `research/assets/portraits-alternates/illus_vassalo.svg` | `1cf56582ce31c0fc6a66e6ec61f8d577a6d333bc88a414f91b16c6c3b705db5b` |

Verify at any time:

```sh
sha256sum research/assets/portraits-alternates/illus_*.svg
npm run visual-rights:check   # includes the preservation path/hash guard
```
