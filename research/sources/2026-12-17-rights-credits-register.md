# Rights, credits & licences register — 2026-12-17

**Owner:** Legal, Publishing & Licensing cell. **Status:** working register for the CEO; informational only, **not legal advice** — open questions are flagged for the CEO and real counsel. **Audit snapshot:** repo at HEAD `7e97838` plus working-tree changes observed 00:45–00:56 WET 2026-12-17 (portraits/photos/illustrations were still being added by other cells while this audit ran; pending items are marked).

**Method.** Read `package.json`, `package-lock.json`, `node_modules/*/package.json` + font `LICENSE`/`metadata.json`, `src/content/era1961/portraits.ts`, `places.ts`, `codex.ts`, `src/ui/Portrait.tsx`, `Archive.tsx`, `public/`, `src/audio/`, `src-tauri/Cargo.toml` + `Cargo.lock` (licences read from the local cargo registry cache, 367/378 crates matched), `research/sources/*manifest.json`, `research/assets/2026-12-17-portrait-photos.md`, `plan/decisions.md` (D16), RTP memos, `plan/a11y-audit.md`.

## 0. Free-first media policy (D16) and required credit format

- **Usable free (with credit where required):** public domain, CC0, CC BY, CC BY-SA material from sources outside RTP platforms (e.g. Wikimedia Commons), original house illustrations/SVG maps in code, procedural audio, own text/code, OFL/Apache fonts, MIT/Apache/BSD open-source dependencies.
- **Not used:** RTP video/audio/still embeds, downloads, frame captures, RTP Play hotlinks/players or RTP logo without a written commercial licence (`plan/decisions.md` D16; `research/sources/2026-12-16-rtp-licensing.md`). RTP pages are **credited outbound links only** (right of citation/quotation is not relied on for any media).
- **No asset enters `public/` without a manifest/source URL** (playbook §3, Research/Assets row). Current gap: source URLs live in manifests, not in-game.

| Asset type | Required credit format (in-game + credits screen) | Duties / caveats |
|---|---|---|
| Public domain | `Fotografia: {author/archive} · domínio público` (EN: `Photograph: … · public domain`) + source URL in registers/credits | Keep Commons file-page URL and PD rationale on file; PD status is jurisdiction-specific — verify per file |
| CC0 | `Fotografia: {author} · CC0` + licence/source URL in credits | Attribution not legally required but house rule credits; link CC0 deed |
| CC BY | `Fotografia: {author} · CC BY {ver}` + licence URL + source URL + indicate changes (crop/resize) | Attribution, licence link, modification notice |
| CC BY-SA | `Fotografia: {author} · CC BY-SA {ver}` + licence URL + source URL + indicate changes | As CC BY **plus** share-alike on adaptations of the photo — counsel question (4 photos) |
| Original illustration / SVG art | No photographer credit; caption `Ilustração` or `Personagem ficcional · ilustração` | Project-owned original art (SVG code); list under "Ilustrações originais" |
| RTP reference | `RTP · ligação externa, com crédito`; external link only | No RTP media, logo or player; no implication of endorsement |
| Fonts | Family, © holder, licence name + licence text | OFL: include copyright + OFL text; Apache-2.0: include licence + attribution notice |
| OSS dependencies | Component, version, licence short name; ship full licence texts in `THIRD-PARTY-NOTICES` | MIT/Apache/BSD/ISC notice texts; MPL-2.0 file-level source offer; Unicode-3.0 notice |

## 1. npm dependencies (`package.json`, verified in `node_modules`)

| Package | Range / installed | Licence | Shipped? | Attribution duty |
|---|---|---|---|---|
| `react` | ^19.2.0 / 19.3.1 | MIT | Yes (runtime) | Include copyright + MIT notice |
| `react-dom` | ^19.2.0 / 19.3.1 | MIT | Yes (runtime) | Include copyright + MIT notice |
| `@fontsource/barlow-condensed` | ^5.2.8 / 5.3.1 | OFL-1.1 (package/font) | Yes (latin 500/600 woff+woff2) | OFL copyright + licence text |
| `@fontsource/eb-garamond` | ^5.2.8 / 5.3.1 | OFL-1.1 | Yes (latin 400/400i/600/700 woff+woff2) | OFL copyright + licence text |
| `@fontsource/playfair-display` | ^5.2.8 / 5.3.1 | OFL-1.1 (Reserved Font Name "Playfair Display") | Yes (latin 700/900 woff+woff2) | OFL text; do not use reserved name on modified fonts |
| `@fontsource/special-elite` | ^5.2.8 / 5.3.1 | **Apache-2.0** (not OFL) | Yes (latin 400 woff+woff2) | Include Apache-2.0 licence + attribution: © 2010 Brian J. Bonislawsky DBA Astigmatic (AOETI) |
| `vite`, `vitest`, `typescript`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `globals`, `playwright`, `@vitejs/plugin-react`, `@types/*` | per `package.json` | MIT (TypeScript, Playwright: Apache-2.0) | No (dev/build/QA only; Playwright downloads browsers for proof) | Not in game runtime; credit build tools as courtesy / include if their output is redistributed |

- **Transitive tree:** 199 packages in `node_modules`: MIT 159 · Apache-2.0 17 · ISC 10 · BSD-2-Clause 5 · OFL-1.1 3 · BlueOak-1.0.0 2 · BSD-3-Clause 2 · **CC-BY-4.0 1** (`caniuse-lite`, build-time browser data). No GPL/AGPL/SSPL found.
- **Gap:** no `THIRD-PARTY-NOTICES` / licence-text bundle in repo, `dist/` or desktop package; no in-game credits screen (grep of `src/` found no credits/about component).

## 2. Fonts (files bundled locally via `@fontsource`; no Google Fonts/CDN requests)

| Family | Use | Licence | © / attribution | Files in `dist/assets/` |
|---|---|---|---|---|
| Barlow Condensed | UI sans (`--sans`) | SIL OFL 1.1 | © 2017 The Barlow Project Authors (github.com/jpt/barlow) | 500, 600 (woff+woff2) |
| EB Garamond | serif body (`--serif`) | SIL OFL 1.1 | © 2017 The EB Garamond Project Authors | 400, 400i, 600, 700 (woff+woff2) |
| Playfair Display | display headings (`--display`) | SIL OFL 1.1, RFN "Playfair Display" | © 2017 The Playfair Display Project Authors (github.com/clauseggers/Playfair-Display) | 700, 900 (woff+woff2) |
| Special Elite | typewriter/documents (`--type`) | Apache License 2.0 | © 2010 Brian J. Bonislawsky DBA Astigmatic (AOETI) | 400 (woff+woff2) |

## 3. Historical portrait photographs (23 photos wired in `portraits.ts` at snapshot)

**Original 8** (`src/content/era1961/portraits.ts`, manifest `research/sources/portraits-manifest.json`, source URLs present in manifest):

| id | Person | In-game credit (`portraits.ts`) | Manifest licence / author | Source URL | Notes / duties |
|---|---|---|---|---|---|
| `salazar` | António de Oliveira Salazar | Manuel Alves de San Payo · domínio público | Public domain / Manuel Alves de San Payo | Commons file page | PD rationale on file; 579×800 |
| `tomas` | Américo Tomás | Manuel Alves de San Payo · domínio público | Public domain / Manuel Alves de San Payo | Commons file page | 960×1363 |
| `moreira` | Adriano Moreira | Instituto de Estudos Avançados em Catolicismo e Globalização · CC BY 2.0 | CC BY 2.0 / same | Commons file page | **CC BY:** add licence URL + source link + change note (thumbnail) |
| `galvao` | Henrique Galvão | Vida Gallega, 1934 · domínio público | Public domain / "Vida Gallega, 10-8-1934, p. 17" | Commons file page | In-game credit shortens manifest author/date (minor) |
| `delgado` | Humberto Delgado | autor desconhecido · domínio público | Public domain / `UnknownUnknown` | Commons file page | Manifest author string is a scrape artifact; **verify PD rationale on Commons** |
| `cabral` | Amílcar Cabral | autor anónimo · domínio público | Public domain / `AnonymousUnknown author` | Commons file page (`Cabral_2.png`) | **Verify PD rationale**; local `public/portraits/cabral.jpg` is actually a **PNG** (960×700 grayscale) with `.jpg` extension |
| `neto` | Agostinho Neto | Rob Mieremet / Anefo · CC0 | CC0 / Rob Mieremet / Anefo | Commons file page | 960×1281 |
| `roberto` | Holden Roberto | Rob Mieremet / Anefo · CC BY-SA 3.0 nl | CC BY-SA 3.0 nl / Mieremet, Rob / Anefo | Commons file page | **CC BY-SA:** attribution + licence URL + change note; adapted photo under same licence; SA scope = counsel question |

**New 15** (`research/assets/2026-12-17-portrait-photos.md`; photos written to `public/portraits/` ~00:52 and wired in `portraits.ts` ~00:53; credit strings match the manifest lines; Commons file-page URLs + licence URLs + author + crop notes are in that manifest only — **no JSON manifest and no in-game source/licence links**):

| id | Person | Author · licence | Source file / caveats |
|---|---|---|---|
| `moniz` | Júlio Botelho Moniz | autor desconhecido · domínio público (PD-Portugal-URAA) | Official EMGFA portrait, 1955; cropped 700×817 |
| `nogueira` | Alberto Franco Nogueira | Harry Pot / Anefo · CC0 | NATO conference, 1964; cropped |
| `caetano` | Marcelo Caetano | Anefo / Nationaal Archief · CC0 | 1968; cropped (photographer unknown, Anefo archive) |
| `vassalo` | Manuel Vassalo e Silva | autor desconhecido · domínio público (PD-Portugal-URAA) | *O Século*, 1960-12-09; cropped |
| `liborio` | Monteiro Libório | autor desconhecido · domínio público (PD-Portugal-URAA) | 1947 group photo, identity from Commons description; cropped (not 1960s) |
| `tavares` | Álvaro da Silva Tavares | autor desconhecido · domínio público (PD-Portugal-URAA) | c. 1960; **upscaled ×3.7** from 188×255 → 700×949 (soft) |
| `deslandes` | Venâncio Deslandes | autor desconhecido · domínio público (PD-Portugal-URAA) | Official EMGFA portrait, 1968; cropped |
| `schulz` | Arnaldo Schulz | Manuel Alves de San Payo · domínio público (PD-Portugal-URAA) | **Identity/date caveat:** Commons "Schultz", dated before 1950 by MatrizPix; used on pt/en Wikipedia + Wikidata; upscaled ×1.79 |
| `spinola` | António de Spínola | autor desconhecido · domínio público (PD-Portugal-URAA) | 1969-01-04 Bissau; **manifest names source as "RTP Arquivos"** — confirm against D16 (no RTP media) with CEO/counsel or replace |
| `costagomes` | Francisco da Costa Gomes | autor desconhecido · domínio público (PD-Portugal-URAA) | 1940s young officer (not 1960s–70s) |
| `soares` | Mário Soares | Claude Truong-Ngoc · CC BY-SA 3.0 | 1978; cropped; **SA + attribution/licence URL/change note required** |
| `otelo` | Otelo Saraiva de Carvalho | Manuelvbotelho · CC BY-SA 4.0 | 1976 (Commons user own work, TIFF→JPEG, cropped); **SA + attribution/licence URL/change note required** |
| `eanes` | António Ramalho Eanes | White House Photographic Collection · domínio público (PD-USGov) | 1983; Commons "restored" file (rotated/colour/AI-upscaled by user Sashi Suseshi); unenhanced DoD crop alternative exists |
| `calvao` | Alpoim Calvão | autor desconhecido · domínio público (PD-Portugal-photo) | Before 1965 (*Revista da Armada*); cropped |
| `kaulza` | Kaúlza de Arriaga | autor desconhecido · domínio público (PD-Portugal-URAA) | 1961; cropped |

- **No free photo found (7 ids keep monogram placeholders, per manifest):** `lopesalves`, `silvino`, `rebocho`, `almeida`, `vasco`, `goncalves`, `cavaleiro` (Gonçalves candidates were GFDL 1.2 or unclear `{{Attribution}}` — skipped).
- **Defects / gaps:** (a) `portraits.ts` line 84 comment `// Illustrations only (no photographer credit)` now precedes photo entries `moniz`…`deslandes` (stale); (b) `research/sources/portraits-manifest.json` still holds only the original 8 — the 15 new rows exist only as a Markdown table; (c) none of the CC BY/SA credits currently carries the licence URL, source link or change indication in-game; (d) 23 photos are historical images of real people — copyright clearance ≠ likeness/personality rights (counsel question); (e) `schulz`, `spinola`, `tavares`, `eanes`, `liborio`, `costagomes` need CEO keep/replace decisions (caveats above); (f) `delgado`/`cabral` PD basis should be archived from Commons.

## 4. Original illustrations, icons, maps (project-owned; no photographer credit)

- **Original SVG illustrations (in progress, 00:51–01:01):** `public/portraits/illus_aida.svg`, `illus_amelia.svg`, `illus_anacleto.svg`, `illus_caetano.svg`, `illus_emilia.svg`, `illus_lobo.svg`, `illus_mbala.svg`, `illus_mendes.svg`, `illus_padre.svg` (9 files, 23–33 KB each; the set was still growing during this audit). All scanned: **0 external refs, 0 data URIs, 0 `<text>`, no `<image>`, no font imports** (pure vector). As of 01:01 **none is referenced in `portraits.ts`** (`src`/`illustration: true` not wired yet; `Portrait.tsx` already supports `illustration` + localized labels). Ownership: original artwork created for the project by the Art & Interface cell; no third-party photographer/artist credit.
- **Monogram portraits:** inline SVG in `src/ui/Portrait.tsx` (project code); fictional/illustrated portraits carry `Personagem ficcional · ilustração` / `Ilustração` labels, never a photographer credit.
- **Favicon & app icons:** `public/favicon.svg` (project original; 437 B) and `src-tauri/icons/*` generated from it via `cargo tauri icon` (README/desktop-packaging.md). No third-party icon set.
- **Theatre maps / UI:** `src/content/era1961/theatre/maps.ts` original schematic SVG base maps (comment: "Original schematic SVG base maps… simplified schematics, not survey maps"); `TheatreMap.tsx` renders SVG code; `TopBar.tsx` emblem SVG original. No map tiles, no OSM/Google data found.

## 5. Place photographs (`src/content/era1961/places.ts`, `research/sources/places-manifest.json`, `public/places/`)

| id | Place | In-game credit (`places.ts`) | Manifest author / licence | Source URL | Duties / notes |
|---|---|---|---|---|---|
| `lisboa` | Lisboa — Praça do Comércio e Baixa | Fotografia: Deensel · CC BY 2.0 · vista actual | Deensel / CC BY 2.0 | Commons file page | 960×640; CC BY (licence/source link + change note needed); manifest uses key `person` (others `place`) |
| `luanda` | Luanda — baía e cidade | Fotografia: David Stanley · CC BY 2.0 · vista de 2015 | David Stanley from Nanaimo, Canada / CC BY 2.0 | Commons file page | 960×720; modern photo labelled; CC BY |
| `goa` | Goa — Panaji (Nova Goa) | Fotografia: Fredericknoronha · CC BY-SA 4.0 · vista actual | Fredericknoronha / CC BY-SA 4.0 | Commons file page | 960×720; **CC BY-SA** (SA question) |
| `bissau` | Bissau — cidade, junto ao rio Geba | Fotografia: VOA Português · domínio público · vista de 2014 | VOA Português / Public domain | Commons file page | 960×540; PD (VOA/US federal government work per Commons — archive page) |
| `maputo` | Maputo (Lourenço Marques) — baía e cidade | Fotografia: Andrew Moir · CC BY 2.0 · vista actual | Andrew Moir from Cape Town, South Africa / CC BY 2.0 | Commons file page | 960×720; CC BY |

- `tests/places.test.ts` checks every place credit is non-empty, file exists and codex links resolve. **Gap:** all modern photos are explicitly labelled as modern in captions (good); licence/source URLs are manifest-only.

## 6. Audio — original procedural score & SFX

- `src/audio/engine.ts` + `policy.ts`: Web Audio synthesis of 10 cues (`title`, `prologue`, `briefing`, `scene`, `warroom`, `report`, 4 epilogues) + 9 SFX from oscillators/filters and a locally generated white-noise buffer; **no audio files, no samples, no third-party recordings, no lyrics/anthem** (repo-wide media-extension scan found 0 audio/video files). Original composition/arrangement by Sound & Atmosphere cell; README (audio v0) and `plan/sound-brief.md` confirm in-house synthesis. Credit: "Música e efeitos sonoros originais (síntese em tempo real)".
- **Future recorded score/voice (not started):** `plan/sound-brief.md` §6.2 requires written composer/player agreements (worldwide, perpetual, trailers/OST, moral-rights review), sample-library EULA check, CC0/foley source table with URLs, no AI voice cloning, and an audio licensing register before publish. Add to this register then.

## 7. RTP resources & media audit (D16 compliance)

- **Outbound links only — 3 codex entries, 5 links** (`src/content/era1961/codex.ts`, rendered in `Archive.tsx` «Fontes externas creditadas» with `target="_blank" rel="noopener noreferrer"`): `25-abril` → `https://ensina.rtp.pt/`; `declaracao-1963` → `https://media.rtp.pt/descolonizacaoportuguesa/pecas/as-razoes-de-uma-politica-ultramarina-dois-discursos/`; `rtp-arquivos` → `https://arquivos.rtp.pt/`, `…/tabela-de-precos/`, `…/termos-condicoes-gerais/`. Each `credit` contains `RTP`; `rtp-arquivos` text states licensing/citation rules and that no RTP video/audio is embedded. EN codex (`enCodex.ts`) has all 3 entries + `nota`, and `codexInLang` spreads `media` through. Guard: `tests/places.test.ts` ("credits every RTP outbound reference…": ≥3 media entries, https + `rtp.pt`, credit contains `RTP`).
- **Media file verification:** repo-wide scan (excluding `node_modules`, `.git`, `src-tauri/target`) for `.mp4/.webm/.mov/.mkv/.avi/.mp3/.wav/.ogg/.m4a/.flac/.aac` → **0 files**; `public/` contains only 23 JPGs (photos), 5+ SVG illustrations, `favicon.svg`; no `iframe`/`<video>`/`<audio>`/`youtube`/`vimeo`/data-URI media in `src/` or `index.html`; `dist/` external URLs are only the 5 RTP links + W3C namespaces + React error-decoder strings. **Result: D16 no-media rule holds for video/audio.**
- **Flags:** (1) `spinola.jpg` (new, from Commons, PD-Portugal-URAA tag) is described in the manifest as source "RTP Arquivos" — a still on Commons, not an RTP embed, but **confirm with CEO/counsel that this is acceptable under D16** or drop/replace it; (2) no RTP logo/player/thumbnail used; (3) outbound links in the Tauri desktop build: no opener/shell plugin is installed (capability `core:default` only) — verify links actually open the system browser in the visible-window smoke test (Engineering).

## 8. Tauri / Rust crates (`src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`)

- Direct: `tauri 2.13.1`, `tauri-build 2.8.1`, `serde 1.0.230`, `serde_json 1.0.157`; key transitive: `wry 0.58.2`, `tao 0.38.0`, `webkit2gtk 3.1.0`, `gtk 0.19.0`, `objc2 0.6.5`, `windows-sys` (3 versions). `Cargo.lock` has **378 packages** (377 crates.io + local `guerra-colonial`).
- **Licence mix (367 matched in local cargo registry cache; 11 not cached, incl. platform crates):** MIT OR Apache-2.0 (163) · MIT (88) · Apache-2.0 OR MIT (33) · Unicode-3.0 (18) · Zlib/Apache/MIT (15) · MIT/Apache-2.0 (10) · **MPL-2.0 (5: `cssparser`, `cssparser-macros`, `dtoa-short`, `option-ext`, `selectors`)** · Unlicense/MIT (4) · Apache-2.0/MIT (3) · Apache-2.0 WITH LLVM-exception/MIT (3) · BSD-3-Clause (2) · Zlib (2) · and small counts of BSD/MIT/Apache/Zlib combos, ISC (1), CC0/MIT-0/Apache (1), `r-efi` "MIT OR Apache-2.0 OR LGPL-2.1-or-later" (2, alternative not selected). No GPL-only crates found.
- **Duties:** MIT/Apache-2.0/BSD/ISC/Zlib notice texts and Unicode-3.0 notice in desktop distribution; MPL-2.0 crates are unmodified dependencies — include licence + source reference/offer (Cargo.lock/checksums); Apache-2.0 NOTICE if present.
- **Gaps / discrepancies:** no third-party notice file or licence bundle in the `.deb`/AppImage/Tauri config; `src-tauri/Cargo.toml` line 5 `authors = ["Studio Director"]` conflicts with the rule that Studio Director is never an author identity (and no legal entity is named); `tauri.conf.json` identifier `pt.estudio.anon-horrivel` / productName `1961 O Ano Horrivel` are placeholders (see `plan/publishing-readiness.md`).

## 9. Other third-party assets & general gaps

- **No** copied web images, icon packs, CDN scripts, webfonts from Google, stock audio or embedded third-party media found. All UI icons/SVGs are original code. Text/content is authored in-house from research dossiers (not verified against every source for quotation/plagiarism — History Desk/Writing Room check recommended).
- **Top gaps (priority):** (1) no root `LICENSE`/EULA/`THIRD-PARTY-NOTICES` and no in-game Credits screen (P0, CEO + Engineering + Legal); (2) CC BY/SA credits lack licence/source URLs + change indication (P0, Legal + Engineering); (3) `spinola.jpg` RTP-origin question, `schulz` identity, `eanes` AI-upscaled derivative, `tavares` low-res, `delgado`/`cabral` PD proof, `cabral.jpg` PNG-in-JPG (P1, CEO/counsel + Research/Assets); (4) 4 share-alike photos (`roberto`, `soares`, `otelo`, `goa`) — counsel to confirm compliance approach (P1); (5) illustration set in progress — wire `illus_*.svg`, add manifest, fix stale `portraits.ts` comment (P1, Art & Interface); (6) update `portraits-manifest.json`/new JSON manifest for 15 photos (P2, Research/Assets); (7) desktop links + visible-window smoke test (P1, Engineering); (8) AI-assistance disclosure and likeness/personality-rights questions for real people (P1, CEO/counsel — `plan/publishing-readiness.md` §2).
