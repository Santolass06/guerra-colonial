# Release readiness checklist — v1.0 Lisbon seat (1961–1976) and v0.2 preview

Date: 2026-12-17. Owner: Production & Release Management. Status: working baseline from read-only inspection; `npm run check` / `npm run proof` were **not** re-run by Production.
Scope: **v1.0** = Lisbon seat, Livros I–VI (35 turns, 1961–1976), 14 operations, EN, Linux/Windows/macOS desktop + web as chosen by CEO. **G6 seats/eras are post-v1.0** and not a v1.0 gate.
Evidence baseline: HEAD `7e97838` plus uncommitted parallel G1 work (dirty `src/`, `tests/`, `README.md`, `plan/CONTEXT.md`); last independently audited snapshot `2f2e90f` (`plan/verification-plan-2026-12-17.md`). Status legend: **done / partial / missing / not started**. **BLOCKER** = must clear before v1.0 sign-off.

## Blockers at a glance
1. **G1 fixes not closed/re-audited**: T1, T2, T4–T7, Tridente funding are in progress/uncommitted; Game Tester Part III pending (`research/qa/2026-12-16-game-tester-report.md` Part II; `plan/verification-plan-2026-12-17.md` §5–6).
2. **Balance/PREC (G2) misses targets**: `democracia1976` 4/300 random runs, 62.6% last-period flips, 300/300 random runs hit negative reserves (`plan/verification-plan-2026-12-17.md` §4; Game Tester Part I/II).
3. **Teatro rollout incomplete**: 4/14 profiles shipped; 10 operations + 2 base maps pending (`plan/teatro-de-operacoes.md`; verification plan G3).
4. **EN incomplete**: 30/81 scenes at HEAD `7e97838`; alt events, private scenes, theatre scenes, bond notes and archive (uncommitted `enCodex.ts` in progress) remain; `en.ts` 4,016 lines not split (`src/content/era1961/en.ts`; commits `e4128e9`, `c3d04a2`).
5. **Manual a11y + desktop smoke unverified**: no real screen-reader pass, no visible Tauri window test, no Windows/macOS builds/signing (`plan/a11y-audit.md`; `plan/desktop-packaging.md`).
6. **Release engineering absent**: no CI (`.github/` absent), no version stamping/reproducibility proof, bundle 1,173 kB JS / 341 kB gzip warning (`package.json`; verification plan §1, §4 #12).
7. **Legal/store blockers untouched**: rights/credits register, credits screen, privacy statement, EULA, IARC/PEGI pre-work, store page/trailer/Coming Soon, Q16 final name (`plan/decisions.md`; no `plan/publishing-*.md` or `marketing/`).

## 1. Content lock
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| Lisbon seat Books I–VI content present (35 turns, 81 scripted scenes, 75 requests/217 options, 14 ops, 7 final families) | done | `scripts/qa/inventory.ts`; `README.md`; verification plan §2 | Writing Room / Game Design | Not locked |
| PT content lock / freeze per corpus (scenes, alt events, theatre, private, archive, bond notes) | not started | G1/G2/G3 still change text; verification plan G4 entry | Lead / Writing Room | **BLOCKER** (G1–G3) |
| History Desk sourcing/fact-check closed (PREC dossier §7 open items; dossier §9 archive checks for theatre) | partial | verification plan §5 “History Desk §7”; `research/history/` | History Desk | **BLOCKER** for G3/content lock |
| Docs truth pass (README/AGENTS/CONTEXT/teatro status/counts/distributions) | partial | verification plan §3; dirty docs; stale `plan/teatro-de-operacoes.md` L3/§5/§7 | Lead | **BLOCKER** G1 exit |
| Source-text stability for EN (keys/flags/glossary frozen; PT fixes only) | partial | `tests/i18n*.test.ts`; `plan/verification-plan-2026-12-17.md` G4 | Writing Room / Localisation & LQA | G4 entry |

## 2. Simulation & tests
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| `npm run check` green on clean pinned commit (typecheck, ESLint 0 warnings, Vitest, build, a11y 0 failures) | partial | baseline `2f2e90f` 77/77 tests, 15 suites (verification plan §1); dirty README claims 93/93, 17 suites incl. untracked `tests/i18n-codex.test.ts` — unverified | Engineering; Verification & Planning | **BLOCKER** |
| G1 Part II High/Medium fixes with failing-without-fix tests (T1, T2, T4–T7, Tridente funding; T3 done `2f2e90f`) | partial | Part II §II.3; uncommitted edits in `src/sim/theatre.ts`, `src/content/era1961/endings.ts`, `src/ui/WarRoom.tsx`, `tests/prec.test.ts`, `tests/theatre.test.ts` | Engineering | **BLOCKER** G1 |
| Remaining T-items/H1/H2 closed (T8–T13; war/Treasury/politics coupling; PREC coherence) | missing | Part I §3, Part II §II.3–4; verification plan §5 | Engineering / Game Design | **BLOCKER** (G1–G2) |
| Ending reachability + balance table tests (report family == ending family; 7 families reachable) | partial | reachability verified (`scripts/qa/reach-endings.ts` in QA report); balance fails targets: `democracia1976` 4/300, 62.6% last-period flips, 300/300 negative-reserve runs | Game Design / Engineering; Game Tester | **BLOCKER** G2 |
| Determinism, invariants, save v4 validation + v3→v4 migration tests | done | `tests/sim.test.ts`, `tests/persist.test.ts`, `tests/theatre.test.ts`; QA 300-run 0 invariant failures | Engineering | Keep `STATE_VERSION` bump + migration test on any schema change |
| Proof green on release commit (0 console errors, 0 overflow, expected counts, fresh `proof/summary.json`) | partial | `proof/summary.json`: 255 shots / 82 scenes / 35 turns / 0 errors / 0 overflow at `f7cf709`/`2f2e90f`; not re-run after fixes | Engineering; Game Tester | **BLOCKER** |
| Proof coverage gaps closed (PREC 390×844@132%, hidden/excepcional Mar Verde text, reload cue, `falha` grade UI, malformed save) | partial | verification plan §4 #10; Part II §II.3 T1/T7/T8/T9; `scripts/proof.mjs` | Engineering; Game Tester | **BLOCKER** G1 |
| Independent Game Tester release audit + Part III re-audit on fixed commit; metrics baseline | partial | Part I `d70f78d`, Part II `6e4e5cc`; Part III pending | Game Tester | **BLOCKER** |
| Dead-flag scan clean/no unexplained dead flags (`scripts/qa/flags-scan.ts`) | partial | 86–89 written-never-read flags at Part II T12; theatre flags/op metadata dead | Engineering | **BLOCKER** G1 |
| Count-consistency guard across README/AGENTS/CONTEXT/tests | missing | no guard in `tests/`; drift documented in verification plan §3 | Engineering / Lead | G1/G5 |

## 3. UI / accessibility (automated + manual)
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| Automated a11y audit 0 failures / 11 checks in `npm run check` | done | `scripts/a11y-audit.mjs`; `plan/a11y-audit.md`; `proof/a11y-report.json`; re-run on release commit | Engineering; UX & Accessibility | Re-run required |
| Keyboard-only full playthrough recorded (no pointer) | partial | proof/a11y cover focus, skip link, modal trap; full manual keyboard-only session not recorded | UX & Accessibility; Game Tester | G5 exit |
| Manual screen-reader pass (NVDA/VoiceOver/orca) + walkthrough script | not started | `plan/a11y-audit.md` remaining limits; verification plan §4 #14 | UX & Accessibility (script) + CEO (manual) | **BLOCKER** |
| UX heuristic review (first 15 min, consequence clarity, legibility, cognitive load, colour not sole carrier) | missing | no `research/ux/` report yet | UX & Accessibility | **BLOCKER** G5 |
| 390×844@132% mobile + 200% reflow + reduced motion | partial | proof mobile overflow `[]`; audit 200% reflow; PREC 390×132 fixed upstream `efe6c38` by diff, proof check still pending (M1) | Art & Interface; Engineering | Proof gap |
| PXI scorecard / new-player test recorded for v1.0 | not started | `plan/quality-bar.md` §5; `research/qa/playtest-kit-slice.md` exists for slice only | UX & Accessibility; Game Tester; CEO | **BLOCKER** G5 exit |
| Performance/compatibility budgets measured (<100 ms response, 60 fps, cold start <5 s desktop; non-Chromium; low-end hardware) | missing | `plan/quality-bar.md` §2; verification plan §4 #14 | Engineering; Game Tester | **BLOCKER** G5 technical layer |

## 4. Localisation EN complete / fallback
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| EN chrome, 35 briefings, 75 requests/151 delayed letters, 10 endings, 4 successors, 14 operation cards, 10 PREC scenes | partial | `scripts/qa/lang-coverage.ts` at `2f2e90f` verified 35/35, 75/75, 10/10, 4/4, 14/14; T10 gaps: plan-panel notes/commander/cover labels, prologue outcome PT, save toast/some aria-labels | Localisation & LQA; Engineering | G1 plumbing |
| EN remaining narrative: 51 scripted scenes (81−30), 10 alt events, 8+ new theatre scenes, 24 private scenes+notes, 82 archive entries, bond notes | partial | commits `e4128e9`, `c3d04a2` (30/81 scenes); working tree has untracked `src/content/era1961/enCodex.ts` + `tests/i18n-codex.test.ts`; verification plan §5 | Localisation & LQA | **BLOCKER** G4 |
| `en.ts` split into corpus modules before mass translation | not started | `src/content/era1961/en.ts` 4,016 lines; untracked `enCodex.ts` 684 lines | Engineering; Localisation & LQA | **BLOCKER** G4 |
| Parity/fallback tests + visible `en-note` per untranslated item; PT orthography green | partial | `tests/i18n.test.ts`, `i18n-prec`, `i18n-scenes`, untracked `i18n-codex`; `tests/orthography.test.ts`; T10 prologue bug open at `2f2e90f` | Localisation & LQA; Engineering | G4 |
| EN in-context LQA sign-off, EN full natural run, EN proof screenshots, EN a11y | missing | verification plan G4 exit/evidence | Localisation & LQA; Game Tester | **BLOCKER** G4 |
| EN register (British English, PT terms italics/glossary) and archive scope (full EN vs summary+PT) | not started | open CEO decision in verification plan G4 | CEO + Localisation & LQA | **BLOCKER** G4 if full-EN rule kept |

## 5. Media rights & credits
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| 8 free-licence portrait photos + manifest + credit rule enforced | done | `public/portraits/`; `research/sources/portraits-manifest.json`; `src/ui/Portrait.tsx`; proof/e2e credit checks | Research/Assets; Art & Interface | Re-verify on release |
| 5 place photos + manifest + date/current-view labels + credits | done | `public/places/`; `research/sources/places-manifest.json`; `tests/places.test.ts`; `proof/summary.json` place-photo checks | Research/Assets; Art & Interface | Re-verify on release |
| Original SVG maps/illustrations/portraits; fiction flagged; G3 adds 2 base maps | partial | 3 maps (`guine_como`, `conakry`, `cabo_delgado`), illustrated portraits, fiction flags; G3 maps/scenes pending | Art & Interface | Image generation unavailable → SVG house style |
| RTP D16 free-first compliance: credited outbound links only; no RTP media/embeds/paid quote | done | `plan/decisions.md` D16; `research/sources/2026-12-16-rtp-licensing.md`; `2026-12-17-rtp-clip-shortlist.md` (record only); codex credit/link tests; proof | Research/Assets; Legal, Publishing & Licensing | Audit all public assets before release |
| Central rights/credits register (photos, fonts, dependencies, audio, writing, third-party licences) | missing | no `plan/publishing-*.md`; playbook Legal cell deliverable not yet produced | Legal, Publishing & Licensing | **BLOCKER** |
| In-game credits list/screen (people/cells, photographers, fonts, audio, licence notices) | missing | only inline photo credits and Archive “Fontes externas creditadas” | Legal, Publishing & Licensing; Art & Interface; Engineering | **BLOCKER** |
| Third-party dependency/font licence audit (`@fontsource` etc.) | missing | `package.json`; no licence register | Legal, Publishing & Licensing; Engineering | **BLOCKER** |

## 6. Audio
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| Procedural audio v0 (score/SFX, mute/M, volumes, reduced sound) + policy tests | done | `src/audio/`; `tests/audio-policy.test.ts`; `plan/sound-brief.md`; README | Sound & Atmosphere | — |
| Listening pass (procedural v0 or recorded cues) with findings | not started | verification plan §4 #13; Part I/II explicitly not tested | Sound & Atmosphere | **BLOCKER** G5 |
| Recorded score/SFX decision + production (11 cues/stems/ambience/stings/SFX; OGG+M4A; loudness targets; CSP-safe; update brief from 4 slice endings to 10 endings) | not started | `plan/sound-brief.md` still slice-era cue IDs (L13, L92); verification plan G5 | Sound & Atmosphere; CEO budget | **BLOCKER** G5 (CEO decision: recorded vs signed-off procedural) |
| Audio rights/credits/cue sheet if recorded (composer agreement, foley/CC0 source table, sample-library EULA, releases) | missing | `plan/sound-brief.md` rights section; no register | Legal, Publishing & Licensing; Sound & Atmosphere | **BLOCKER** if recorded audio ships |
| No audio-only information; captions/transcript policy for future recorded media | partial | mute-safe design + audit (`plan/a11y-audit.md`); captions/transcript policy missing | Sound & Atmosphere; UX & Accessibility | G5 |

## 7. Platform / packaging (Tauri Linux/Windows/macOS + web)
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| Web production build + preview (strict port 4173) | done | `npm run build`, `npm run preview`; `dist/`; `README.md` | Engineering | Bundle warning below |
| Bundle size/performance optimisation (JS chunk 1,173 kB / 341 kB gzip >500 kB warning) | missing | verification plan §1, §4 #12; Vite chunk warning | Engineering; Art & Interface | **BLOCKER** for quality bar/performance evidence |
| Tauri v2 Linux config/CSP/capability/icons/desktop tests | done | `src-tauri/tauri.conf.json`; `src-tauri/capabilities/default.json`; `tests/desktop.test.ts` (3 tests) | Engineering | — |
| Linux release build (optimised deb/AppImage) + visible-window smoke test | partial | debug `.deb` 48.93 MiB built (`plan/desktop-packaging.md`); no visible-window launch (no display); no release artifact recorded | Engineering; CEO (manual smoke) | **BLOCKER** |
| Windows MSI/NSIS + macOS DMG builds on native runners, code signing/notarisation | not started | `plan/desktop-packaging.md` known limits; no CI/runners/keys | Engineering; CEO | **BLOCKER** (decide shipping platforms) |
| Web/store distribution channel decision + hosted build | not started | no `marketing/` or store page; CEO decision pending | CEO; Production & Release | **BLOCKER** G5 |
| Product name Q16, identifier, version (`0.1.0` in `package.json`/`src-tauri/tauri.conf.json` vs docs “v1.0”; placeholder `pt.estudio.anon-horrivel`; Tauri descriptions still say 1961–1974/five endings) | partial | `plan/decisions.md` Q16 open; `package.json`; `src-tauri/tauri.conf.json` | CEO; Engineering | **BLOCKER** storefront/installers |
| CSP/offline verification after recorded audio and outbound links; final artifact from clean tagged commit | partial | strict CSP + `core:default`; no network requests at runtime today (`plan/desktop-packaging.md`); verify at G5 | Engineering | G5 |

## 8. Storefront / Steam
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| Marketing & Community cell spawned; store owner assigned | not started | later trigger-based cell (`plan/agent-playbook.md` §3; research draft §3.2) | Lead; CEO | Trigger when CEO approves public page |
| Steam Coming Soon live **≥2 weeks** before release; page review 3–5 business days, submit **≥7 days** ahead | not started | playbook §3; research draft §3.2/§6 [S22–S26]; verification plan G5 | Marketing & Community; CEO | **BLOCKER** for dated launch |
| One real-gameplay trailer (no unlicensed/RTP media) | not started | playbook §3; research draft [S24–S26] | Marketing & Community; Art & Interface | **BLOCKER** for store page |
| Wishlist campaign, devlogs, press/creator outreach | not started | research draft §3.2 | Marketing & Community | Commercial launch |
| Store copy (PT/EN, features, a11y features list, system requirements) + capsule/key art | missing | current Tauri descriptions stale (1961–1974 / cinco finais); no store copy or capsule | Marketing & Community; Legal | **BLOCKER** |
| Store page content/rating consistency (content descriptors, screenshots, credits) | not started | — | Marketing & Community; Legal | **BLOCKER** |

## 9. Age ratings (IARC / PEGI pre-work)
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| IARC questionnaire pre-work (war violence/atrocity text, casualty figures, adult prose D15, language, no online/gambling) | not started | research draft §1/§3.1/§6 [S20]; no `plan/publishing-*.md` | Legal, Publishing & Licensing | **BLOCKER** before store certification |
| PEGI band/regional requirements decision | not started | research draft §1 | Legal, Publishing & Licensing; CEO | **BLOCKER** |
| Rating submission/certificates (CEO account/signature) | not started | — | CEO | **BLOCKER** |

## 10. Privacy / no-telemetry, EULA, credits
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| No telemetry / fully local by design (no analytics/network; localStorage only; Tauri `core:default`, no fs/shell/HTTP plugins) | done | `src/App.tsx` (localStorage only); `src-tauri/capabilities/default.json`; `src-tauri/tauri.conf.json` CSP; `plan/desktop-packaging.md` | Engineering | Product fact verified by inspection; confirm at release |
| Public privacy/no-telemetry statement (local saves, settings keys, external links, store/platform data) | missing | no statement file | Legal, Publishing & Licensing | **BLOCKER** |
| EULA/terms, third-party licence notices, historical/fiction disclaimer | missing | no `plan/publishing-*.md` | Legal, Publishing & Licensing; CEO | **BLOCKER** |
| Credits screen/list (see §5) | missing | no credits UI | Legal, Publishing & Licensing; Engineering | **BLOCKER** |
| Store-legal check of copy/screenshots/credits/trademarks | missing | — | Legal, Publishing & Licensing | **BLOCKER** |

## 11. CI, reproducible build, version stamping
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| CI running `npm run check` on push/PR (proof optional nightly/self-hosted Chromium) | missing | no `.github/` or CI config | Engineering (Tools/DevOps) | **BLOCKER** |
| Reproducible build: lockfiles (`package-lock.json`, `src-tauri/Cargo.lock`) + clean-room rebuild check/toolchain notes | partial | lockfiles committed; no clean-room/reproducibility verification | Engineering | **BLOCKER** G5 |
| Single-source version stamping (package/Tauri/Cargo/UI/about/credits + build commit/date) | missing | `package.json` 0.1.0; `src-tauri/tauri.conf.json` 0.1.0; no stamp script | Engineering | **BLOCKER** |
| Guard tests in check (orthography, a11y, desktop, i18n parity) + docs count guard | partial | `tests/orthography.test.ts`, `tests/desktop.test.ts`, `scripts/a11y-audit.mjs`, `tests/i18n*.test.ts`; count guard missing | Engineering; Lead | G1/G5 |
| Release artifact provenance: clean tag, checksums, evidence bundle (`proof/summary.json`, screenshots, QA reports) | missing | — | Production & Release; Engineering | **BLOCKER** |

## 12. Known issues & changelog
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| Known-issues list for release (Part III + accepted Low items, e.g. transient progress reload note L5 if unfixed) | missing | Game Tester Part I/II exist; no release known-issues draft | Production & Release; Game Tester | **BLOCKER** release notes |
| Changelog / release notes draft (PT product copy pre-AO90; store/news version) | missing | Production deliverable not yet written | Production & Release; Writing Room | **BLOCKER** |
| Version bump, release tag/commit, README/CONTEXT updated | missing | package/Tauri 0.1.0; docs call v1.0; dirty tree | Lead; Engineering | **BLOCKER** |
| Player FAQ/controls/accessibility features/save location | missing | — | Production & Release; UX & Accessibility | G5 |

## 13. Go / no-go sign-off roles
| Role | Responsibility | Current status / evidence |
|---|---|---|
| **CEO — André Santos** | Final go/no-go; price, storefronts, public comms; signs contracts/accounts; manual validations | Pending; open decisions: Q16 name, EN register/archive, recorded score vs procedural, platforms/release date, ratings/store submissions (`plan/decisions.md`; verification plan G4/G5) |
| **Lead — Studio Director / Head of Studio** | Recommends go/no-go; owns integration, evidence gate (`npm run check` + `npm run proof`), docs, commits | Pending; G1–G5 open; recommend only after Production checklist + V&P/Game Tester checks pass |
| **Production & Release Management** | Maintains `plan/release-checklist.md`, `plan/production-log.md`, gate evidence, release notes, sign-off packet | In progress (this file/log); blockers listed above open |
| **Verification & Planning** | Independent audit claims vs code/tests/proof and exit criteria | Audit `2f2e90f` done (`plan/verification-plan-2026-12-17.md`); release-commit re-audit pending |
| **Game Tester (QA & Playtest)** | Independent release audit: endings, requests, ops, alt events, EN/PT, UI/a11y/mobile, metrics baseline | Part I `d70f78d`, Part II `6e4e5cc`; Part III + release audit on release commit pending |
| **Legal, Publishing & Licensing** | Rights/credits register, credits, privacy, EULA, IARC/PEGI pre-work, store-legal check | Not started; no artefacts yet — **blocks sign-off** |
| **Discipline owners** (Engineering, Art & Interface, Sound & Atmosphere, Localisation & LQA, History Desk, Writing Room, Game Design, UX & Accessibility) | DD4 sign-off in their layer against `plan/quality-bar.md` | Pending; G1–G5 work open |
| **Go rule** | No go without: clean committed release candidate; `check` + `proof` green on same commit; zero open High/Medium defects or CEO-accepted in writing; independent Game Tester + V&P checks; legal clearance; checklist complete | Not met |

## 14. Rollback & support
| Item | Status | Evidence | Owner | Flag |
|---|---|---|---|---|
| Save versioning/migrations + corrupt-save recovery (local only) | done | `STATE_VERSION` v4, v3→v4 migration (`src/sim/persist.ts`, `tests/persist.test.ts`, `tests/theatre.test.ts`); `ErrorBoundary.tsx`; proof `00-corrupt-save-recovered.png` | Engineering | Any schema change: bump + migration test |
| Rollback/patch plan (retain last good signed build, hotfix owner, save back-compat policy, tag discipline) | missing | no release process/artefacts yet | Production & Release; Engineering | **BLOCKER** G5 |
| In-app error recovery (no telemetry/crash reporting by design) | done | `src/ui/ErrorBoundary.tsx`; corrupt-save notice; proof | Engineering | — |
| Customer support channel/FAQ/contact (folded into Marketing & Community or Lead; CEO owns accounts) | not started | playbook §3 later/folded | Lead; CEO | **BLOCKER** post-release support |
| Post-release feedback triage without telemetry (store reviews/community/email) | not started | no owner/tooling | Lead; Production & Release | Post-release |

## v0.2 preview mini-checklist (CEO playtest build — not v1.0 release)
Purpose: fast internal CEO hands-on build after G1 stabilisation. **Not required for v0.2 preview:** storefront/Steam, trailer, IARC/PEGI, EULA/privacy, credits screen, signing/installers, CI, recorded score, EN 100%, 14/14 theatre ops, G2 balance targets, G6.
- [ ] **Clean fixed commit pushed** (T1/T2/T4–T7 + Tridente funding; no dirty parallel tree) — status: **missing** (in progress; HEAD `7e97838` + dirty work).
- [ ] `npm run check` green (0 warnings, a11y 0 failures, orthography) on that commit — status: **pending** (last verified baseline `2f2e90f`; dirty tests unverified).
- [ ] `npm run proof` green with fresh `proof/summary.json` (0 console errors / 0 overflow; updated screenshots) — status: **pending**.
- [ ] Preview package built from committed tree: web (`npm run dev`/`preview` on 127.0.0.1:4173) or debug Tauri `.deb` on CEO request; label `v0.2-preview`; no signing — status: **not started** (Engineering/Production).
- [ ] EN fallback acceptable for preview: PT complete; EN partial with visible `en-note`; no G4 wait — status: **partial** (EN scenes 30/81 at HEAD).
- [ ] Playtest kit/known-issues sheet updated for v0.2 build (`research/qa/playtest-kit-slice.md` is slice-era; PXI questions + decisions to batch) — status: **missing** (Production + Game Tester).
- [ ] CEO decisions batched with recommendations: G2 target distribution/collapse outcome, Q16 name, EN register/archive scope, recorded audio budget, platforms/release date — status: **pending** (Lead).
- [ ] Feedback verdict recorded in `plan/decisions.md` / `plan/CONTEXT.md` — status: **pending**.
