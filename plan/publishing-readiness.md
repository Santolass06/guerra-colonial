# Publishing readiness — privacy, legal, ratings, store copy, IP, accessibility

**Date:** 2026-12-17. **Owner:** Legal, Publishing & Licensing cell (review-only). **Status:** pre-release preparation for the CEO; **informational only, not legal advice** — items marked **[counsel]** need a qualified lawyer, items marked **[CEO]** are the CEO's decision/completion. **Audit snapshot:** HEAD `7e97838` + working-tree changes observed 00:45–00:56 WET (portrait photos/illustrations still being added; see `research/sources/2026-12-17-rights-credits-register.md` and `research/sources/2026-12-17-credits-draft.md`). Product is currently the complete Lisbon seat, working title **1961 · O Ano Horrível**, Books I–VI (1961–1976).

## 1. Privacy & no-telemetry statement (verified in code)

**Public statement (draft, PT/EN):**
> **PT:** Este jogo não recolhe, transmite nem partilha dados pessoais. Não tem contas, publicidade, análises, telemetria, relatórios de erros nem ligações de rede automáticas. O progresso e as definições são guardados apenas localmente no seu dispositivo. As únicas ligações externas são referências creditadas à RTP no Arquivo, abertas apenas quando o jogador clica; esses sites externos regem-se pelas suas próprias políticas.
> **EN:** This game collects, transmits and shares no personal data. It has no accounts, ads, analytics, telemetry, crash reporting or automatic network requests. Progress and settings are stored only locally on your device. The only external links are credited RTP references in the Archive, opened only when the player clicks; those external sites are governed by their own policies.

**Where checked (2026-12-17):**

| Check | Evidence | Result |
|---|---|---|
| Network APIs in app code | grep `fetch(`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `serviceWorker`, `importScripts`, `new Worker`, `WebTransport`, `axios` across `src/` and `src-tauri/src/` | **0 hits** |
| External URLs in app code | grep `https?://` in `src/`, `index.html`, `src-tauri/`, `vite.config.ts` | Only 5 RTP link targets in `src/content/era1961/codex.ts` (lines 705, 719, 734–736); rendered as `<a target="_blank" rel="noopener noreferrer">` (`src/ui/Archive.tsx`) |
| Tauri network sandbox | `src-tauri/tauri.conf.json` CSP: `default-src 'self'; connect-src 'self' ipc: http://ipc.localhost`; `script-src 'self'`; no `unsafe-eval`; `src-tauri/capabilities/default.json`: only `core:default`; `Cargo.toml`: only `tauri`, `serde`, `serde_json` — no HTTP/fs/shell/updater plugins | **Restricted**; guarded by `tests/desktop.test.ts` |
| No telemetry/analytics SDKs | `package.json` dependencies: React, React DOM, 4 `@fontsource` font packages only; devDependencies are build/test tools | **None** |
| Local storage | grep `localStorage`/cookies/indexedDB: only `src/App.tsx` keys `guerra-colonial-save-v1` and `guerra-colonial-settings-v1` (local save + settings); `src/sim/persist.ts` validates JSON | **Local-only** |
| Bundled assets (no CDN/fonts) | `@fontsource` CSS fonts bundled into `dist/assets/*.woff*`; images under `dist/portraits`, `dist/places`; grep external URLs in `dist/` → only the 5 RTP links, W3C namespace strings (SVG), React error-decoder string | **No remote assets** |
| Built / packaged behaviour | `plan/desktop-packaging.md` ("no telemetry by design"; no auto-updater/crash reporting configured); `tests/desktop.test.ts` guards CSP/capability | **Consistent** |
| Outbound links in desktop app | `target="_blank"` anchors with no opener/shell plugin | **Pending verification** in the visible-window smoke test; links may not open the system browser (Engineering) |

**Limits of this statement:** covers the game build only. Hosting logs (if a web build is hosted), Steam/OS/launcher data, store-page newsletters or a future website are outside app code and need their own privacy notice **[counsel/CEO]**. Proof scripts use local Playwright and are not shipped. Re-verify if recorded audio, online features or crash reporting are ever added.

## 2. EULA / legal position — questions for CEO & counsel

1. **Publisher identity & copyright line [CEO, counsel]:** is the licensor **André Santos** as an individual or a company? Current metadata disagrees: `src-tauri/Cargo.toml` `authors = ["Studio Director"]` (should not be an author identity), Tauri identifier `pt.estudio.anon-horrivel` and ASCII productName `1961 O Ano Horrivel` are placeholders; `package.json` name `guerra-colonial`, description still says "Livro I (1961–1962) Vertical slice" (outdated); Q16 final game name is open — needs trademark/name clearance before a store page.
2. **No root `LICENSE`, EULA or `THIRD-PARTY-NOTICES` file [counsel/CEO]:** the GitHub repo is public (`github.com/Santolass06/guerra-colonial`) with no licence file — default all-rights-reserved. Decide: proprietary EULA + public source visibility, or an open-source licence for code vs reserved IP for story/art/audio. EULA checklist: licence grant (personal, non-exclusive), restrictions (redistribution, commercial use, reverse engineering within mandatory law limits), ownership split (project vs third-party components), updates, no online services, privacy reference, termination, warranty disclaimer, limitation of liability, governing law/forum, **mandatory EU/Portuguese consumer rights**, language versions (PT authoritative or both), refunds handled by storefront.
3. **Third-party licence compliance [counsel + Engineering]:**
   - CC BY 2.0 (`moreira`, `lisboa`, `luanda`, `maputo`), CC BY-SA 3.0 NL (`roberto`), CC BY-SA 3.0 (`soares`), CC BY-SA 4.0 (`otelo`, `goa`): attribution, licence URL, source URL and change indication must be delivered in-game (not manifest-only); confirm SA obligations for the 4 adapted/cropped photos — release the adapted photo files under the same licence and keep them separable from the game's proprietary content; confirm game as a whole is not a derivative for SA purposes.
   - Public-domain photos (13): keep Commons file-page URL, PD template/rationale and download date on file; verify `delgado` and `cabral` (anonymous/unknown author) and file `cabral.jpg` is actually PNG; archive evidence PDFs/screenshots before release.
   - **`spinola.jpg`:** manifest says source "RTP Arquivos" (still hosted on Commons under PD-Portugal-URAA) — confirm it does not breach D16's no-RTP-media policy or RTP platform terms; otherwise drop to monogram/illustration or replace **[CEO/counsel]**.
   - `schulz` (identity/date caveat), `eanes` (Commons restored/AI-upscaled PD-USGov derivative), `tavares` (low-res upscale), `liborio`/`costagomes` (early-era photos): keep/replace decision **[CEO]**; record provenance note if kept.
   - Fonts: OFL 1.1 (Barlow Condensed, EB Garamond, Playfair Display — RFN) → include copyright + OFL text; Special Elite is **Apache-2.0** (not OFL) → include licence + attribution. OSS: MIT/Apache-2.0/BSD/ISC/Zlib/Unicode-3.0/MPL-2.0 (5 Rust crates) → generate and bundle `THIRD-PARTY-NOTICES.txt` (npm runtime + Cargo + fonts) with desktop/web builds.
4. **Real people, likeness and fictionalisation [counsel]:** the game depicts real historical figures as protagonists, includes fictionalised private lives (D12/D15, flagged as fiction), invented dialogue, and alternate-history outcomes; 23 historical photos + 5 place photos show real people/places. Questions: personality/likeness rights (Portugal/EU and store territories), moral rights, defamation/insult, depiction of deceased and living persons, required disclaimer wording, whether any estate/permission contact is prudent. Current mitigations: fiction flags in codex, both-sides editorial rule, "documented words only" for real people, no graphic exploitation, attribution caution, disclaimers drafted in the credits file.
5. **RTP [CEO/counsel]:** D16 policy = no paid licence, no embeds; credited outbound links only; no RTP logo/player/thumbnail; no endorsement implied. Confirm outbound linking is acceptable and add the RTP disclaimer to credits/store page; keep `research/sources/2026-12-16-rtp-licensing.md` and clip shortlist on file as record (shortlist contains draft quote email — do not send unless CEO reverses D16).
6. **AI-assisted development disclosure [CEO/counsel]:** code, text, SVG illustrations and audio are produced by an AI-assisted studio under the CEO's direction; platforms (e.g. Steam's AI content disclosure) and some ratings/store forms ask about AI-generated content. Prepare an accurate disclosure wording; confirm whether any platform requires pre-generated vs live-generated disclosure (assets are pre-generated; procedural audio is runtime synthesis).
7. **Content provenance [History Desk/Writing Room + Legal]:** confirm no long copied passages from copyrighted histories/Wikipedia/archives in scenes/codex; historical quotations are short and attributed; sources are listed in dossiers. Add a check before release.
8. **Future recorded audio / external contributors [CEO/Legal]:** any composer, musicians, translator or external playtester needs a written agreement (IP assignment/licence, credit, confidentiality where needed), and audio needs the licensing register in `plan/sound-brief.md` §6.2 before shipping cues.

## 3. IARC / PEGI age-rating pre-questionnaire (publisher pre-answers; **not a rating**)

The IARC questionnaire is completed by the publisher (CEO) in each platform portal; questions vary by territory. Pre-answers below are evidence-based for the current build (PT content files scanned, 27 files / ~751k chars; visuals = portraits, modern place photos, SVG maps/UI; no recorded audio/voice/video). Estimated descriptors are internal pre-read only, not a rating decision.

| IARC topic | Pre-answer (evidence) | Descriptor risk |
|---|---|---|
| Violence | **Yes — non-graphic.** Textual/stylised depiction of Colonial War (1961–74: attacks, battles, casualties, operations) and PREC political violence (bombings, deaths, 25 Nov attempted coup). No gore, no graphic imagery, no violent video/animation; theatre maps are abstract schematics (`theatre/maps.ts`); deaths as figures/ranges; torture/rape terms: 0 content hits; "massacre" 2 hits; editorial rule "no graphic exploitation" (playbook §6). | PEGI **Violence** likely; realistic setting may land at PEGI 12 or 16 — let IARC decide |
| Fear / horror | **Mild** — tense atmosphere, coup risk, war reports, illness/death in private-life scenes; no jump scares or horror imagery. | PEGI Fear possible (minor) |
| Bad language | **None / very mild** — strong-language grep 0 hits; formal period register. | Low risk |
| Discrimination | **Historical context only** — colonial-era terms appear in historical/analytical context (e.g. "indígenas" 3, "negros" 1, "selvagens" 1, "negro" 1 hits); no slurs found; both sides authored seriously; no hate speech. | Low–moderate; CEO should review context in IARC form |
| Sex / nudity | **Mild romantic/private themes** — no nudity or sexual acts; intimacy off-page (D15); private scenes centre on dinners, rest, family, friendship; 1 mention of "sexo" (in a codex line about equality), "cama" only in illness context. | Low risk |
| Drugs, alcohol, tobacco | **Mild** — wine with meals/Christmas (12 mentions); no drug use, no smoking depiction found, no glamorisation. | Low risk |
| Gambling | **No** — no gambling mechanics, casino, lottery or betting; "aposta" hits are figurative/political (e.g. "a população é a verdadeira aposta"). | None |
| Online / user-generated content / chat | **No** — offline single-player; no chat, UGC, uploads, accounts, ads, in-app purchases, location sharing. | None |
| Data collection / sharing | **No** — see §1; external RTP links user-initiated only. | None (privacy notice still advised) |
| In-app purchases / ads | **No** | None |
| Age pre-read | Likely **teen/adolescent** audience: PEGI **12–16** (Violence descriptor) / ESRB **T–M**; do not publish an estimated rating as fact — official IARC outcome governs; complete per platform/territory (e.g. USK/GRAC/Brazil ClassInd via IARC). | Confirm with IARC |

## 4. Store-page copy guardrails

- **Never mention other games:** no "Suzerain", "Hearts of Iron", "HOI4", "Suzerain meets HOI4" or other game names in store copy, tags, trailer, screenshots or press text (product rule; playbook §6). Note: public repo `README.md` and internal `plan/` docs still contain these names — do not paste them into store copy; Lead may decide whether to sanitise public README before store launch.
- **PT pre-AO90 orthography:** all PT store copy must use pre-1990 spelling (e.g. `objectivo`, `acção`, `actual`, `projecto`, `excepção`, `contacto`, `perspectiva`, `colectivo`, `direcção`, `selecção`, `facto`). `tests/orthography.test.ts` scans `src/` only, so store text needs its own read/proof pass. PT-PT, not PT-BR; EN parallel copy.
- **Title & metadata:** working title only until Q16; keep Tauri bundle name/identifier, `package.json` description and store title aligned at release; do not ship placeholder "estudio"/"anon-horrivel" identifiers.
- **Required/advised disclaimers on store page (PT & EN):** historical fiction and simplified game model; both-sides editorial note; content note (colonial war, political violence, death, fictionalised private life of real people); fictional/illustrated portraits have no photographer credit, real photos credited; no affiliation with RTP, Wikimedia Commons, photographers, estates or institutions; AI-assisted development disclosure per platform rules; credits link (in-game Credits screen) and licences.
- **Media in store assets:** no RTP footage/stills/logo/thumbnails; no uncredited third-party photos or music; if CC BY/SA photos or a soundtrack are used in capsules/trailer, add full attribution + licence links and log in the register; trailer must show real gameplay (one gameplay trailer per Steam guidance in `research/drafts/2026-12-17-game-studio-departments.md`); no fake "official archive" or "real voices"/"recorded score" claims (procedural audio only).
- **Accessibility claims:** only state verified features (§6); avoid "fully accessible", "screen-reader tested" or certification claims until manual testing is done.
- **Pricing/status:** price, release date, Early Access/DLC/OST and wishlist messaging are CEO decisions; no "official history"/"educational" claims without review.
- **Copy checklist before publishing:** no other-game names · PT pre-AO90 · title/entity final · disclaimers present · credits accurate · no unlicensed media · a11y claims match §6 · content warning · links verified.

## 5. Copyright / IP ownership note

| Category | Items | Ownership / status |
|---|---|---|
| Project IP (original) | TypeScript/React/Tauri code & tests, 82 codex entries, 81 scenes, briefings/requests/endings/alt events, original SVG illustrations (`public/portraits/illus_*.svg`), monogram portraits, schematic theatre maps, favicon, Tauri icons derived from it, UI, procedural audio engine/composition, dossiers | Created for the project by the CEO-directed AI studio; **no root LICENSE or assignment document**; confirm copyright holder line (André Santos vs legal entity) **[CEO/counsel]** |
| Third-party photos | 23 portraits + 5 places | PD/CC0/CC BY/CC BY-SA per register (source URLs + licences in manifests); share-alike on 4 photos; provenance check pending on `spinola`, `schulz`, `delgado`, `cabral` |
| Fonts | Barlow Condensed, EB Garamond, Playfair Display (OFL 1.1), Special Elite (Apache-2.0) | Licence texts must ship with the game |
| Open-source software | npm runtime (React, React DOM MIT; @fontsource) + 199-package tree; 378 Cargo packages (MIT/Apache-2.0/MPL-2.0/Unicode-3.0/etc.) | Notices + licence texts to bundle; MPL-2.0 source availability |
| RTP | 3 codex entries / 5 outbound links | Links and credited references only; no RTP IP reproduced; no licence or endorsement claimed |
| Historical quotes / names | Speeches/documents quoted briefly; real people and institutions named | Short quotations with attribution; personality/trademark questions flagged for counsel |
| External contributors | None engaged yet (no human composer/translator/playtester credited) | Future contributors need written agreements/credits before contributing |

## 6. Accessibility features for the store page

**Verified in code + automated audit** (`plan/a11y-audit.md`, `scripts/a11y-audit.mjs`; `npm run a11y` 0 failures across 11 checks per `plan/CONTEXT.md`; design details in `src/ui/` and `src/i18n.tsx`):

- **Full keyboard play:** all controls reachable and operable by keyboard; visible 2px+ focus indicators on light and dark surfaces; **skip link** «Saltar para o conteúdo principal» first in tab order; Escape closes dialogs; M mutes.
- **Screen-reader semantics:** landmarks (`main`), single `h1`, ordered headings, labelled buttons/inputs/switches/tabs, `aria-checked` switches, live region announcements, `document.title` updates on screen changes, modal `role="dialog"`/`aria-modal` with focus trap, focus move and focus restore; descriptive `alt` text and visible credit captions for photos/portraits.
- **Contrast:** WCAG AA (4.5:1 normal, 3:1 large) verified across start, prologue, scene and briefing; dark-surface focus rings and solid colour fallbacks.
- **Text size & zoom:** text-size setting in Settings; 200% text reflow (no horizontal overflow on briefing at 1440px); mobile 390×844 at 132% text has zero overflow in proof.
- **Motion:** «Reduzir animações» setting + `prefers-reduced-motion` media query collapse animation/transition durations; theatre scenes offer skip and accessible text timeline.
- **Sound:** independent master/music/SFX volume, mute (button + M), «Sons reduzidos» option; **no audio-only information** (procedural score/SFX are non-essential); no recorded voice.
- **Cognitive / pacing:** turn-based reading game, no timers, no quick-time events, clear labelled choices, help/legend modal («Como ler o gabinete»), autosave and explicit Save/Menu confirmation.
- **Language:** PT-PT and EN interface with language switch (some long-form narrative still falls back to PT with a visible notice).
- **Offline single-player:** no account, no network dependency.

**Not yet claimable / pending:** manual screen-reader playthrough (NVDA/VoiceOver) and keyboard-only pass by a human; testing with disabled players (heuristic/AI review is not a substitute); colour-blindness/non-colour-only audit beyond contrast; chart alternative beyond text labels (meters expose values via text/`aria-label`, decorative bars `aria-hidden`); captions/transcripts if recorded audio/voice is added later; Linux visible-window desktop smoke test. Store copy must reflect only the verified list above until these close.

## 7. Gap list with owners

| # | Gap | Owner | Priority | Next step / evidence |
|---|---|---|---|---|
| 1 | No root `LICENSE`/EULA, publisher entity, placeholder Tauri identifier/`authors = ["Studio Director"]`, stale `package.json` description | **CEO** (+ counsel) | P0 (blocks sale/store) | Decide entity, EULA/repo licence, final title; clean metadata |
| 2 | No in-game Credits screen (PT/EN, accessible, scrollable, licences + source links) | **Engineering** + Lead; copy by **Legal cell** | P0 | Build from `research/sources/2026-12-17-credits-draft.md`; prove in proof |
| 3 | No `THIRD-PARTY-NOTICES.txt` bundled (npm + Cargo + fonts + photos) | **Engineering** (Legal verifies) | P0 | Generate notices, include in web/desktop packages and Credits |
| 4 | CC BY/SA credits lack licence URL, source URL, change note (all 8 CC photos) | **Legal cell** + **Engineering** | P0 | Extend credit data/manifest links; confirm SA approach with counsel |
| 5 | `spinola.jpg` RTP-origin, `schulz` identity, `eanes` AI-upscaled, `tavares` low-res, `delgado`/`cabral` PD proof, `cabral.jpg` PNG-in-JPG | **CEO/counsel** + Research/Assets | P1 | Keep/replace decision; archive Commons evidence; fix file/extension |
| 6 | Illustrations `illus_*.svg` not wired; stale `portraits.ts` comment; no illustration manifest; 7 monogram ids | **Art & Interface** (Legal checks labels) | P1 | Wire SVGs, manifest, fix comment, keep `Ilustração` labels |
| 7 | Outbound RTP links in Tauri desktop (no opener plugin) unverified | **Engineering** | P1 | Test in visible window; add opener capability only if needed |
| 8 | IARC/PEGI questionnaire not completed; AI disclosure wording; ratings per platform | **CEO** (Legal prepares) | P1 (before store submission) | Complete IARC forms; record rating; add to store page |
| 9 | Store copy not drafted/finalised; Q16 title clearance; README still names other games publicly | **CEO** + Lead (Marketing later) + Legal check | P1 | Draft PT pre-AO90/EN copy from §4; sanitise public-facing text |
| 10 | Privacy notice for store page/website + EULA publication | **CEO/counsel** | P2 | Publish alongside store page |
| 11 | Manual screen-reader/keyboard-only pass and disabled-player testing; a11y claims review | **UX & Accessibility** (+ Game Tester) | P1 | Manual report; then add to store features |
| 12 | Content provenance check (no copied copyrighted text; quotes attributed) | **History Desk/Writing Room** + Legal cell | P2 | Sampling audit + citation list |
| 13 | Recorded score/voice agreements & audio licensing register (future) | **Sound & Atmosphere** + CEO/Legal | Triggered | Sound brief §6.2 register before any recorded cue ships |
| 14 | Update `portraits-manifest.json`/new JSON manifest for 15 new photos; `lisboa` key `person`→`place` | **Research/Assets** | P2 | Keep manifests consistent with register |
