# Review reconciliation — blind player evaluation vs deep audit vs `audit-fixes` branch (2026-12-18)

**Lead review of the second audit and its remediation branch.** Inputs:
- Our blind player evaluation: `research/qa/2026-12-18-blind-independent-evaluation.md` (fresh agent, no project context, live GitHub Pages build `1dcdb58`; overall **8.0/10**, fix-first).
- Second independent/deep audit supplied by CEO: `research/qa/2026-12-18-deep-independent-audit.md` (QA headless/audio/mechanics/narrative on `f71e0ec`, historical review on `1dcdb58`; overall **6.0/10**, potential 8/10 after fixes).
- Remediation work left in the shared working tree on branch `audit-fixes` (based on `241f681`, plus `55c85cf` which saved the blind report); reviewed and committed as `0fc988e` before adding this document. At the time this table was written, branch `audit-fixes` was **not merged into `master`** and `master`/GitHub Pages/preview/APK remained at `1dcdb58`/`241f681`. **Update (2026-12-18):** after the CEO directed fixing all new/residual defects before merge, §4–§5 items were resolved and verified; the branch was merged into `master` and artifacts rebuilt — see **§8**.

## 1. Why the two overall scores differ

They are not contradictory measurements of the same scope; they are different lenses:

| | Blind player evaluation (8.0) | Deep audit (6.0) |
|---|---|---|
| Evaluator | One fresh agent playing the live production build as a player only, no code/docs inspection | Multi-part independent audit with headless QA, mechanics/narrative code inspection, dossier-based historical review and audio analysis |
| Coverage | Normal campaign to turn 8 (1961–63), full guided run to 1976 via automated clicks, UI/visual/performance/mobile checks; audio not auditioned | 75/75 requests, 217/217 options, 91/91 scenes, 274/274 choices, 14/14 operations, 10/10 endings; code-level coupling/coherence analysis; dossier fact-check; audio code/EBU measurements |
| What it weighed | First-player experience: visual identity, writing, atmosphere, stability, readability, save UX, mobile ergonomics | Structural/product integrity: choice↔narration↔history coherence, mechanical truthfulness, canonical historical accuracy, audio engineering |
| Blind spots | Did not inspect code, dossier facts, audio, or late-book contradictions; sample-limited | Did not evaluate the new strategic map/visual V1–V2 block, human listening, or first-impression tonal quality; some claims were broad/overstated |

Both agree on the strengths (content breadth, writing, identity, technical stability, persistence) and on several defects (mobile clipping at 132%, save/war-room trust issues, repetition, content hygiene). The remediation branch addresses most of the deep audit's highest-severity findings; the blind review's unresolved issues remain mostly outside the deep audit's list and are recorded below.

## 2. Independent verification of the `audit-fixes` working tree

Run by Lead after the other agent's work stopped changing (source last edited 02:15; proof ran 03:00; quiescent; branch committed as `0fc988e`):

- `npx tsc --noEmit`: **pass**.
- `npx eslint . --max-warnings 0`: **pass** (0 warnings).
- `npx vitest run`: **41 test files / 334 tests pass** (was 31 files / 254 tests on `master` at `1dcdb58`).
- `npm run proof` (fresh `dist` built at 03:00 from the branch sources): **323 screenshots, 82 scenes, 35 turns, 1 natural alternative event (`Os colonos levantados`), 0 console errors, 0 overflow**; exit 0. (Previously 83 scenes / 2 natural alt events; the change comes from PREC scene relocation and changed PREC flow, not a failed check — proof's expected PREC scene list was updated by the other agent.)
- `proof/a11y-report.json` from the branch's 03:01 check: **0 failures / 11 checks**.
- Targeted runtime checks by Lead against the branch build:
  - 390×844 @200% text: prologue `scrollWidth=390=innerWidth`, briefing `390=390`, epilogue `390=390` — the deep audit's 432/449/430 px overflows are fixed.
  - 390×844 @132%: all 6 top-bar buttons wrap into 2 rows, none clipped (`Arquivo`, `Ajuda`, `Definições` visible), min height 44 px, topbar 257 px (below proof's 260 px limit). Blind B2 fixed.
  - 80 seeded random playthroughs: all 10 alternative events fire at least once (`alt_igreja_na_rua` 72, `alt_frente_democratica` 50, `prec_republica_popular` 47, `alt_liga_da_nacao` 40, `alt_colonos_levantados` 38, `prec_ordem_conservadora` 36, `alt_greve_do_tejo` 30, `prec_guerra_civil` 26, `prec_restauracao` 18, **`alt_causa_do_rei` 1**). Still very rare for `alt_causa_do_rei`.
  - Static flag scan still reports **~110 written-never-read flags** (heuristic; includes intentional narrative/future-seat flags and dynamic `ans_<req>` keys); not cleaned up.

Not re-run/limited: no new human audio listening session; no real screen-reader, physical device/emulator or non-Chromium tests.

## 3. Claim-by-claim reconciliation of the deep audit

Status key: **Fixed** = verified in `0fc988e`; **Partial** = improved but residual defect; **Open** = not addressed; **Nuance** = claim valid in substance but imprecise/overstated in the audit.

### Technical / QA and mechanics

| Deep-audit claim | Base verification | Branch status | Lead verdict |
|---|---|---|---|
| PREC requests silently override scene choices (10/10 conflicts) | Confirmed: old `applyFlagsResolvingPrecConflicts` prioritised later request flags; old `tests/prec.test.ts` explicitly tested request winning | **Fixed**: `PREC_POLICY_KEY_MANIFEST` + `precSceneRequestConflict`, validation throws on incompatible order, `PrecCouncil` disables conflicting options with reason, `GuidedCouncil` flags conflicts, 14 invalid-case tests + compatible-lever tests | Confirmed; fixed |
| WarRoom stepper allows 30 vs engine 0–15 | Confirmed: `MAX_CONTINGENTE=30` in WarRoom, engine 15 | **Fixed**: shared `CONTINGENTE_STEP`/`MAX_CONTINGENTE_PER_TURN`/`stepContingente` in `sim/types.ts`; UI caps 15; regression test iterates stepper 10× and validates | Confirmed; fixed |
| Guinea/Mozambique coupled to Angola troops; their op fields used by Angola resolver | Confirmed: `guarnicao` derived from `ang.tropas` drove Guinea/Mozambique drift; `resolveAngolaWar` consumed ops | **Fixed**: `theatreEffort` uses each theatre's own `tropas` + own ops (`effortBonus`); `tests/war-model.test.ts` proves changing Angola troops/contingent leaves Guinea/Mozambique identical and own troops/ops change own drift | Confirmed; fixed (note: Guinea/Mozambique troop levels remain scenario/ops-driven, not player-stepper-driven — still simplified by design) |
| Mobile 200% horizontal overflow (prologue 432, briefing 449, epilogue 430) | Confirmed in deep audit; old proof only checked WarRoom @200% | **Fixed**: mobile reflow CSS (`overflow-wrap:anywhere`, `min-width:0`, wrapping flex rows, rotated cards unrotated at ≤760px). Lead measured 390=390 on all three screens @200% | Confirmed; fixed |
| Top bar actions off-screen from 132% on mobile | Confirmed also by blind B2 (Definições clipped) | **Fixed**: `.topbar-actions` wraps at ≤760px; Lead measured 6/6 visible, no clip, ≥44px, topbar 257px @132% | Confirmed; fixed |
| 3 alternative events not firing in 60 random runs | Partly known gap (`alt_causa_do_rei` 0/300 and `prec_restauracao` 2/300 documented before); 60-run sample can miss low frequency | **Open/low**: branch changes PREC/order-compat shift frequencies; 80-run check now fires all 10 but `alt_causa_do_rei` only **1/80**; branch test asserts only ≥3 distinct events, does not require all | Nuance: sample-size sensitive and known gap; still worth tuning `alt_causa_do_rei` |
| 72 flags written never read; alt/PREC flags unused | Confirmed; heuristic count was 72 on base; many alt choice flags and some PREC flags set but never read | **Open/low**: branch manifest adds conflict checks but static scan still ~110 unread (heuristic; includes dynamic keys/future scaffolding); no cleanup | Confirmed low; unresolved |
| Relationship levels are display-only; private choices have effects but bonds do not | Confirmed: `bondStats` only rendered in `BriefingScreen`; no engine/scene/ending reads level/note | **Open**: branch only added EN translations for private stats/bonds (`bondStatsInLang`, `privateStatsInLang`, tests) | Confirmed as design/UX gap; needs decision (wire to consequences or present explicitly as narrative flavour) |
| No general dominant strategy; 42/300 negative reserves not automatic bug | Consistent with earlier balance G2 accepted trade-offs | Not applicable | Agree with nuance |

### Narrative coherence

| Deep-audit claim | Base verification | Branch status | Lead verdict |
|---|---|---|---|
| Postponed elections still narrate 91.7% turnout and PS victory | Confirmed in base `p32_constituinte` fixed blocks | **Fixed**: conditional blocks/requests/reports/press/endings by `precEleicoesAdiadas`; `tests/prec-narration.test.ts` covers postponed path all scenes/requests/endings | Confirmed; fixed (introduced PT typos — see §4) |
| 25 November fixed narration says coup failed while radicals path wins | Confirmed | **Fixed**: pre-choice blocks/interludes neutralised; `aideLine` per choice; tests check radical outcome has no surrender/dissolved text | Confirmed; fixed |
| Constitution presented as compromise before choice to revise/rewrite | Confirmed | **Partial**: postponed path is neutralised, but for the normal non-postponed path `p34_constituicao` still opens with «A 2 de Abril de 1976, a Assembleia Constituinte aprova a Constituição… o texto final é um compromisso» before choices that let the player impose revolutionary/conservative rewriting; `tests/prec-narration` only tests postponed opening | **Real residual contradiction** — must fix |
| Free 1976 elections narrated before `guerra-civil` ending | Confirmed in base | **Partial**: ending/report overrides for `guerra-civil` + `precEleicoes1976` acknowledge elections happened but country split; but pre-choice `p34_eleicoes_1976` opening still narrates a clean election and PS win before choices that may lead to `guerra-civil`; tests do not cover that combination's opening | Partial; residual narrative tension |
| Press says «PS VENCE…» in conservative/popular endings | Confirmed (7/69 and 2/44) | **Fixed**: ending-aware press lines for 1976 (`POVO POPULAR MANDA`, `ORDEM LIMITA O VOTO`, etc.) and tests in `prec-conflicts.test.ts` assert non-democracy headlines | Confirmed; fixed |
| Theatre fallbacks contradict outcomes (Marosca, Nó Górdio, Mar Verde, Tridente) | Confirmed: static fallbacks/outcomes | **Fixed**: grade/exposure-aware `sceneBlocksFor`/`calloutsFor` with setup fallbacks, `hiddenTitle`/`outcomeHidden`, progress-based fallback; tests `theatre-coherence.test.ts`, `war-model.test.ts`; Marosca/Wiriyamu restraint preserved | Confirmed; fixed |
| Reading load (2,228-char epilogue, 1,854 words before first WarRoom) | Measured by deep audit; base epilogue is long concatenation of private flags | **Open**: epilogue/private block still long; no restructuring | Open UX/design issue; human playtest judgement needed |
| Branch-introduced quality defects | — | **New**: French words in PT strings (`légitimité` ×3, `approfondir`, `receptionam`), grammar «a reconhecimento» ×4, and fourth-wall editorial lines («O calendário histórico … é 23 de Julho de 1976, não Abril», «a referência … é 23 de Julho de 1976, não Abril», «A data é um ponto de decisão, não a garantia de um resultado», etc.) | Must fix before merge |

### Historical factuality

| Deep-audit claim | Base verification | Branch status | Lead verdict |
|---|---|---|---|
| First Provisional Government: «without PCP» vs request includes PCP ministers | Confirmed; **already flagged in project's own** `research/history/2026-12-17-guided-history-audit.md` §179/§51 (Cunhal/Avelino Gonçalves in I Provisional Govt) | **Fixed**: guided `p30_junta → governo_amplo` (PCP, PS, PPD, MDP), request `incluir`; 4 conflict pairs reject contradictory PCP options; tests `guided.test.ts`, `prec-conflicts.test.ts`; report/press tests | Confirmed (known-but-unfixed before); fixed |
| Guided path has PS forming Government in 1975 instead of July 1976 | Confirmed in base `p32_constituinte`/request/guided; VI Provisional Govt until July 1976 | **Fixed**: p32/requests/briefings/endings/report rewritten to provisional executive + 23 July 1976 I Constitutional Government; PREC turn 34 period extended to Jul 1976; tests `prec.test.ts`/`prec-narration.test.ts`; **but introduced typos/meta prose (§4)** | Confirmed; fixed with new copy defects |
| Succession scene has Salazar naming Caetano; dossier says Tomás chose | Confirmed in base scene/outcomes and guided picked Caetano after Salazar advice | **Fixed**: `t23_cadeira_vazia` rewritten with Tomás deciding; choices record `sucessor1968`; guided picks caetano; legacy `aconselhou*` flags kept for old saves; tests `succession-history.test.ts` | Confirmed; fixed |
| Pacto/eleições scene turn 31 (April 1975 facts) duplicating election next turn | Confirmed `p31_pacto_eleicoes turn:31`; turn periods Oct74–Mar75 vs Apr–Jul75 | **Fixed**: moved to `turn: 32`; PREC scene counts now [2,1,3,2,2]; briefings/proof updated; tests `prec.test.ts` | Confirmed; fixed |
| Américo Tomás called «almirante» in prologue | Confirmed PT scene line; EN base already said rear admiral; codex says contra-almirante | **Fixed**: PT prologue now «contra-almirante»; EN mirror «rear admiral» | Confirmed minor; fixed |
| Deslandes request in turn 5 after September 1962 dismissal | Request `req_final_deslandes` exists in turn 5 (Sep–Dec 1962) in base and branch; dossier: dismissed 24–26 Sep, Silvino arrived 5 Nov; branch updated codex Silvino dates only | **Open**: request remains unchanged | **Nuance**: turn 5 edition is September 1962, so a request at the start of the month before 24–26 Sep dismissal is chronologically possible; but internal codex now separates dismissal/Silvino and the request's role is unreconciled. Needs reframing/reassignment (e.g. acting governor/Silvino) rather than treating as impossible |
| Guinea-Bissau independence 1973, not 1975 | Base scenes (t28) and 1973 briefing correctly date PAIGC declaration 24 Sep 1973; base ending seed wrongly listed Guiné among 1975 independences; base 1973 briefing said UN recognises immediately | **Fixed**: ending seed removes Guiné from 1975 list; 1973 briefing says recognition later/gradual | **Nuance**: audit's framing overstated broad content error; actual defects were the ending seed/UN-recognition wording, now fixed |
| Council of the Revolution before 14 March 1975 | Confirmed in base `p30_majoria_silencio` (Sept 1974) mentioning Council; March 1975 briefing legitimately narrates 14 March creation | **Fixed** for the Sept 1974 anachronism: scene now says Junta de Salvação Nacional/MFA; other post-March references remain and are consistent | Confirmed (narrower than claimed); fixed |
| Law 7/74 (27 July 1974) appears in April/May document | Confirmed: first PREC briefing (edition Maio 1974, period Apr–Sep 1974) item/agenda/memo refer to Law 7/74 as already in force | **Open**: first PREC briefing unchanged | Confirmed; unresolved (needs temporal framing/move) |
| PS/PPD exit from Government tied to Fonte Luminosa/Braga (before those events) | Confirmed base briefing turn 32: «Em Julho, PS e PPD deixam o Governo depois de … Fonte Luminosa e Braga»; dossier says PS & PPD ministers leave 10 Jul; Fonte Luminosa 19 Jul; Braga 10 Aug | **Partial/fix with new issue**: scene/briefing now give PS 10 Jul, Fonte Luminosa 19 Jul, Braga 10 Aug, fixing causal order; but text adds **«PPD a 17»** (briefing and scene) unsupported by the project dossier (which says PS and PPD 10 Jul) | Confirmed causal error fixed; **new unsourced PPD 17 July claim** must be checked/corrected or sourced |
| Sector F October vs November 1967 | Confirmed base scene says October dispatch «cria o Sector F»; dossier timing suggests creation later; base briefing October says «criou o Sector F» | **Partial**: scene/interlude now say dispatch «propõe a criação» and creation is player decision; October briefing still says «criou o Sector F»; request/agenda unchanged | Partial; residual briefing temporal issue |
| Guinea effectives «two thousand» vs 5,070/9,650 | Confirmed base/branch: turn 6 briefing says «pouco mais de dois mil homens», t6_tite scene says «cerca de dois mil homens»; dossier v1/v2 says Guinea 5,070 (end-1962) → 9,650/9,658 (end-1963) | **Open**: unchanged in branch | Confirmed factual error; unresolved |
| Spínola fall 28 vs 30 September | Base scene correctly says resignation 30 Sep; base briefing says 28 Sep silent-majority/coup attempt (correct event); base codex wrongly said «queda de Spínola (28 de Setembro)» | **Fixed**: codex now «crise de 28… demissão a 30»; EN codex aligned | **Nuance**: audit conflated crisis/coup with resignation; only codex wording was wrong; fixed |
| Flood deaths above dossier range | Dossier: 462 official, possibly up to 700; base/branch scene says «talvez mais de setecentas»; codex says «462 oficiais, talvez até setecentos» | **Open/minor**: scene «mais de setecentas» slightly exceeds dossier's upper estimate | Confirmed minor; unresolved |
| Look-ahead briefings (May 1963 Res 180 July; Sep 1963 Res 183 Dec; annual briefings whole-year facts) | Confirmed base/branch: lines for Resolução 180 in May 1963 briefing and Resolução 183 in Sep 1963 briefing; annual 1969–74 briefings summarise year | **Partial**: many PREC briefings were de-futured (March 1975 no longer mentions April Pact; etc.) but 1961–74 look-ahead and first PREC briefing remain | Confirmed broad presentation issue; partially fixed |
| Real-person quotes/docs lack individual source/flag; counterfactual endings/successors lack visible alternate-history badge | Confirmed; sourceRefs are internal dossier paths; successor cards previously unbadged | **Partial**: non-canonical successors (Moreira/Nogueira/Deslandes) now marked «História alternativa» PT/EN and tested; internal sourceRef paths still rendered raw; per-quote provenance not systematised; ending badges not comprehensively added | Partial; unresolved per-item provenance and raw internal paths (also blind B7) |

### Audio

| Deep-audit claim | Base verification | Branch status | Lead verdict |
|---|---|---|---|
| Report cue ends ~15 s; brief wants ~58 s | Confirmed `onceBars: 4` | **Fixed**: `onceBars: 19` (~59 s incl. tail), coda bars; test asserts >15 s | Fixed |
| Epilogues loop instead of 60–70 s one-shots | Confirmed no `onceBars` | **Fixed**: onceBars 18–24 + codas; tests assert 60–70 s for all four epilogue cues | Fixed |
| Outcome ducking and warm/tense/heavy stings missing; ducked stayed true | Confirmed; `duckForState`, `outcomeTone`, `sting` added in policy/engine/App; tests | **Fixed** | Fixed |
| Master/cue loudness far below −18…−16 LUFS | Confirmed via measurements; code used low gains | **Partially addressed**: `MUSIC_MAKEUP_GAIN=8`, new cue gains, master limiter settings, gained music bus + trim; tests only check constants/arrangement, **no rendered LUFS measurement**; `applySettings` halves sfx in reduced mode instead of suppressing? (suppression of paper/page/stamp/choose exists in `sfx`) | Code corrected plausibly; **loudness target not independently measured**; needs offline LUFS render/manual listening |
| Tension layer applied globally incl. title/report/epilogues; legacy policy in PREC | Confirmed `mixForCue` raised gain by tension and `scheduleBar` used global tension | **Partial**: tension no longer raises cue gain; `scheduleBar` still adds tense pad notes for any cue with `tension >= 1` (except coda), and `tensionTier` still uses legacy `coupRisk` even in PREC | Partially fixed; global tension/PREC policy residual |
| Mute first gesture starts context; M shortcut doesn't unlock until new game | Confirmed base | **Fixed**: `unlock()` returns if muted; App installs capture unlock listeners; `toggleMute` unlocks inside gesture; tests `audio-arrangement` assert muted unlock creates no AudioContext | Fixed |
| Same-CueId scene→scene/theatre→theatre transitions don't restart cue | Confirmed base `setCue` only restarts when cue id changes | **Open**: `setCue` logic unchanged; tests don't cover restart | Open minor |
| Reduced mode suppresses confirmation SFX; insufficient rate limiting for rapid steppers | Confirmed base; branch has suppression of paper/page/stamp/choose and reduced volume 0.5/0.45; no rate limiting added | **Partial**: reduction behaviour improved/confirmed; no voice/rate limiting for rapid steppers | Partial/low |
| No human listening / tone unverified | Valid limitation | Still valid | Open |

### UI, localisation, accessibility

| Deep-audit claim | Base verification | Branch status | Lead verdict |
|---|---|---|---|
| Mobile 200% overflow / top bar discovery | Confirmed; fixed as above | **Fixed** | Fixed |
| EN fallbacks without notices: 93 speech roles PT, 77/91 scenes daysLater PT, 10 PREC scenes no EN interlude, council chapter/period PT, WarRoom/briefing hardcoded PT | Confirmed base | **Mostly fixed**: `EN_ROLES` (37 roles/92 speech blocks), EN interlude days/lines + PREC 10 EN interludes, `turnInfoInLang` in councils, WarRoom/briefing auxiliary strings translated, private stats/bond notes localized, visible fallback notes; new tests `i18n-tail`, `i18n-private-bonds`; **remaining**: photo credit strings such as «Fotografia: autor desconhecido · domínio público» still PT in EN (portraits), and branch tests don't scan every rendered string | Broadly fixed; residual PT in EN credits/other tails |
| Sentiment explanations hover-only on non-focusable elements; omitted in PrecCouncil | Confirmed base title attributes and no PrecCouncil sentiments | **Open**: not addressed in branch | Open accessibility/UX issue |
| No NVDA/Orca/VoiceOver, disabled-user tests, Tauri visible window, non-Chromium, real mobile devices | Valid limitations | Still absent | Open verification gap |

## 4. Defects introduced by the branch fixes (must fix before merging to master)

1. **Non-Portuguese words in PT strings** (orthography test doesn't catch them):
   - `src/content/era1974/scenes.ts`: `légitimité` ×3 (should be `legitimidade`).
   - `src/content/era1974/briefings.ts`: `approfondir` (should be `aprofundar`).
   - `src/content/era1961/scenes.ts`: `receptionam` (should be `recebem`).
2. **Grammar error in PT**: `a reconhecimento` ×4 (should be `a reconhecer` / `a reconhecer-se`) in `era1974/endings.ts` (postponed paragraph), `era1974/reports.ts`, `era1974/scenes.ts` (`p34_eleicoes_1976`).
3. **Fourth-wall/editorial prose in narrative and EN mirror**: `p34_constituicao` block («O calendário histórico do I Governo Constitucional é 23 de Julho de 1976, não Abril; a sua formação depende do sufrágio e do resultado.»), interlude line («…a referência para o I Governo Constitucional é 23 de Julho de 1976, não Abril.»), neutral setup lines like «A data é um ponto de decisão, não a garantia de um resultado.» and «sem antecipar o resultado.» — should be rewritten as in-world narration while keeping factual clarity; EN mirrors contain same editorial tone.
4. **New unsourced date**: «o PPD a 17 [de Julho]» / «on 17 July the PPD ministers follow» in PREC scene/briefing, contradicting project dossier line that PS and PPD ministers leave on 10 Jul; verify against a source or restore 10 Jul.
5. **PREC non-postponed `p34_constituicao` still asserts approved compromise before revision choices** (see narrative table).
6. **`alt_causa_do_rei` still only 1/80 natural** and branch test only requires ≥3 distinct events; decide whether to tune trigger or accept/document.

## 5. Blind-review findings still open on the branch (not covered by the deep audit/fixes)

| Blind ID | Issue | Status on `0fc988e` |
|---|---|---|
| B1 (Major) | War-room draft (answers/sliders/ops/contingent) lost on reload despite Guardar; Menu leaves without confirmation | **Open**: WarRoom still holds local state, `persist` saves only GameState; `goMenu` no draft confirmation |
| B2 (Major) | Topbar clipped Definições at 390×844@132%; touch targets <44px | **Clipping fixed** by wrapping top bar (6/6 visible, 44px topbar buttons). Settings switches/sliders/A−A+, archive tabs, stepper, source links still below 44px (not re-measured after branch; no CSS touch-target fix found) |
| B3 (Major) | 1976 epilogue personal paragraph says Salazar resists/at year end & São Bento populated in 1976 despite death 1970 | **Open**: unchanged in `src/content/era1961/private.ts` line 206 |
| B4 (Major) | Treasury table excludes secret funds / totals mismatch; reserves drop between turns unexplained; scene-added troops not reflected in contingent line | **Open**: `secretFunds` still outside `reservasAfter` totals; `estimatedReservesAfter`/engine math unchanged; WarRoom table still lists secret funds without inclusion; no turn-to-turn bridge |
| B5 (Minor) | Contingent stepper +5k surprise | **Fixed** (shared cap/step; label/aria localised; proof/test) |
| B6 (Minor) | Credits placeholders `[URL do site — a confirmar]`, `[endereço de correio electrónico — a confirmar]`; false «offline» promise (no service worker) | **Open**: unchanged `src/content/credits.ts` |
| B7 (Minor) | Internal dossier path `Fonte: research/history/...md §4.1` visible in game | **Open**: TheatreView still renders raw `c.sourceRef`; content sourceRefs remain file paths |
| B8 (Minor) | Touch targets <44px (settings switches 28px, sliders 16px, archive tabs 34px, etc.) | **Open** (see B2) |
| B9 (Minor) | Duplicate theatre entries/repeated 18–24 theatre screens before briefing | **Open**: no dedupe/collapse found; proof scenes flow still long |
| B10 (Minor) | Copy issues: «Prioridade», «A− 100% A+ 100%», label «Ajustar finamente» unchanged on expand, «Clique para ouvir o resto», PT leftovers in EN | **Mostly open**: EN core/roles/interludes/private/bonds fixed; copy/touch-specific items not addressed; photo credits PT in EN |

## 6. Disagreements / corrections to the deep audit (to discuss with CEO)

These do not invalidate its major findings, but should be recorded accurately:

1. **Deslandes turn 5** — the request exists as stated, but the turn-5 newspaper is dated September 1962 and Deslandes was dismissed 24–26 Sep; a request at the start of that month is not strictly after exoneration. Still should be reassigned/reframed for coherence, but "occurs after dismissal" is too categorical.
2. **Spínola 28 vs 30 September** — canonical scene already said resignation 30 Sep; 28 Sep was the attempted coup/silent-majority crisis. Only the codex wording conflated them (now fixed). Not a canonical-path error.
3. **Guinea-Bissau 1973 vs 1975** — base scenes/1973 briefing already dated the declaration 24 Sep 1973; real defects were an ending seed listing Guiné among 1975 independences and the claim of immediate UN recognition (now fixed). The audit's broad wording overstates what was wrong.
4. **Alternative-event natural firing** — low-frequency `alt_causa_do_rei` (1/80 on branch) is a known gap; a 60-run zero sample does not mean dead. Still worth tuning; branch test threshold (≥3 distinct of 10, ≥5 runs with alt) is weak.
5. **Dead-flag count** — the static heuristic includes deliberate narrative flags, dynamic `ans_<requestId>` keys and future-seat scaffolding; the audit's 72 is not equivalent to 72 gameplay bugs. Cleanup is still low-value/unfinished.
6. **Relations display-only** — factually true that bonds never affect gameplay; whether that is a bug depends on design intent (qualitative narrative feedback). Needs a CEO/product decision (wire consequences or relabel as flavour), not a silent code fix.
7. **Audio rating 3/10** — based on code/measurement, not listening; our blind reviewer could not evaluate audio at all. Branch fixes objective issues, but the subjective tone and final loudness still require human listening/offline LUFS measurement; treat 3/10 as a provisional baseline.
8. **New strategic map** — the audit explicitly did not cover it; our blind review did (accurate Natural Earth country outlines, layers/modal). No conflict; coverage is complementary.

## 7. What both reviews agree on / immediate path

- Strong assets: content volume, prose quality, historical ambition, visual/document identity, technical stability, saves/D23 robustness, guided mode functioning.
- Not ready to merge/publish as final until the branch-introduced language/editorial defects and the remaining high-impact items are fixed; recommendation remains **fix first, then ship** to narrative-strategy/history players (desktop-first, tablet improving).

Recommended order before merging `audit-fixes` to `master`:
1. Fix §4 items (PT typos/grammar, fourth-wall prose, PPD 17 date/unsourced, non-postponed Constitution contradiction; add a PT prose/lint guard or test for foreign words if feasible).
2. Fix blind B1 (war-room draft persistence + leave confirmation), B3 (Salazar epilogue contradiction), B4 (treasury/contingent account transparency), B6 (credits placeholders/offline claim), B7 (public source citations rather than internal paths).
3. Close remaining historical temporal items (Law 7/74 in May briefing, Sector F October briefing, Guinea 2k effectives, floods >700, Deslandes turn-5 framing, 1961–74 look-ahead framing) and historical EN tails/touch targets/sentiment help; tune `alt_causa_do_rei` or document rarity.
4. Audio: run offline LUFS render + human listening pass; verify epilogue/report durations and limit global tension layer; restart same-cue transitions; add rate limit/voice management.
5. Re-run `npm run check` + `npm run proof`; update docs; merge branch to master; rebuild preview, Pages and APK; CEO playtest; then D18 seats (Governor Guiné V0 → Movement incl. rebel officer → Officer Moçambique) and later D17 eras (1936–45 → 1910–26 + 1908 → 1976–86) per decisions.

**CEO decisions needed:** (a) accept/reject wiring relationship bonds into mechanics; (b) whether the branch fixes above should be applied now as a follow-up patch before merge; (c) audio human listening availability; (d) after merge, priority remains D18 seats before eras as recorded.

> **CEO answers (2026-12-18):** (a) relationship bonds stay a narrative layer (no mechanical wiring; explicit UI note added); (b) fix the new + residual defects in `audit-fixes` before merge (done — see §8); (c) no human audio listening now — validate objectively where feasible without destabilising audio; (d) after merge, keep **D18 before D17** (Governor Guiné V0 → Liberation movement incl. rebel officer → Officer Moçambique, then earlier eras).

## 8. Post-reconciliation remediation and verification (2026-12-18)

Two non-overlapping cells worked on `audit-fixes` without committing: Content/History/Prose (era1961 + era1974 content, `tests/content-prose.test.ts`) and UI/Save/Treasury/Audio (`App.tsx`, `ui/`, `i18n.tsx`, `audio/`, `sim/engine.ts`, `credits.ts`, `tests/warroom-draft.test.ts`, `tests/credit-text.test.ts`, `tests/ui-audit.test.ts`, audio tests). Lead then integrated three residual copy inconsistencies found on inspection (turn-report narrative in `src/sim/engine.ts` for Guinea effectives and Sector F; neutral `noGordio` situation wording; Guinea codex effectives PT/EN in `codex.ts`/`enCodex.ts`), added an explicit EN notice above the Portuguese-only personal epilogue (`ep.privateEnNote`), widened the `br.enNote` fallback wording, extended `scripts/proof.mjs` with checks for the fixed flows, and ran the full gate on the integrated tree.

### 8.1 Branch-introduced defects (§4)

| §4 item | Resolution | Guard / test |
|---|---|---|
| French words `légitimité` ×3, `approfondir`, `receptionam` | Replaced with `legitimidade`, `aprofundar`, `recebem` in the source files | `tests/content-prose.test.ts` scans `OWNED_FILES` for forbidden foreign words and meta phrases |
| Grammar `a reconhecimento` ×4 | Replaced with `a reconhecer` / `a reconhecer-se` in endings, reports, scenes | Same test (`a reconhecimento` forbidden) |
| Fourth-wall/editorial prose around 23 July 1976 / decision-point lines | Rewritten as in-world narration in PT and EN across `p34_constituicao`, its interlude, `p34_eleicoes_1976`, the 25 November scene and the Nó Górdio Tete phase situation; outcomes keep the July 1976 chronology | `content-prose.test.ts` forbids the meta phrases and asserts pre-choice neutrality + post-choice chronology; `legacy-narration`/`prec-narration` updated |
| Unsourced «PPD a 17 [Julho]» | Removed; PS and PPD ministers leave the IV Provisional Government on 10 July in scene and briefing, PT and EN | `content-prose.test.ts` asserts 10 July and rejects 17 July |
| Non-postponed `p34_constituicao` asserted a compromise text before choices | Opening now describes the April 1976 Constituent Assembly final vote without prescribing the result; the three choices produce distinct compromise / socialist-transition / conservative-revision outcomes and path-specific reports/endings; postponed path remains separate | `content-prose.test.ts` (neutral opening keywords, 3 distinct outcomes, report/ending text) + `prec-narration.test.ts` |
| Free 1976 election narrated before `guerra-civil` | `p34_eleicoes_1976` opening is neutral (campaign/date, no winner); outcome and ending/report branches narrate PS/PPD/CDS/PCP, Eanes, 23 July 1976, postponement, and civil-war qualification only according to actual path | `content-prose.test.ts` neutral-opening + outcome assertions; `prec-narration.test.ts` |
| `alt_causa_do_rei` rarity (1/80) | Accepted as documented low-frequency branch; not retuned before merge to avoid balance churn; synthetic trigger and all-10-alt-event checks remain green | `tests/sentiments.test.ts`, `scripts/qa/coverage.ts`; 80-run earlier sample all 10 fired |

### 8.2 Blind-review findings (§5)

| Blind ID | Resolution |
|---|---|
| B1 War-room draft lost / Menu no confirm | New `src/ui/ordersDraft.ts`: per owner/turn/phase storage key, structural sanitizer against current requests/operations/constants, corrupt/mismatched draft reject+remove, stale/owner cleanup, default detection. WarRoom and PrecCouncil restore/save drafts, `App` wires `onOrdersChange`, Guardar flushs, leave-confirm modal («Voltar ao menu? O rascunho fica guardado.» / EN) appears only with non-default draft, cancel stays, confirm saves and menu; submit/new campaign/guided clear drafts. Proof exercises auto-save (+5k), Guardar, confirm modal cancel/confirm, Continuar restore, reset clears. Tests: `warroom-draft.test.ts` + proof. |
| B2/B8 touch targets and topbar | Mobile ≤1060 px/coarse CSS raises switches, sliders, stepper, archive tabs/items/source links, map tools, credit links, close buttons and topbar controls to ≥44 px; topbar wraps 6/6 buttons at 390×844@132% (height 257 px). Independent 390×844/1024×768/132% measurements in cell; existing proof 200%/132% checks remain. |
| B3 1976 epilogue Salazar contradiction | `privateEpilogue` uses retrospective phrasing for late/PREC/legacy endings; states death 27 July 1970 in São Bento; 1976 epilogue no longer says Salazar resists/at year end or São Bento is populated in 1976. Tests in `private.test.ts`/`content-prose.test.ts`; EN path shows explicit `ep.privateEnNote` above the PT-only memory paragraph. |
| B4 treasury / secret funds / reserve bridge / contingent | Engine helpers `delayedConsequenceReserveDelta`, `sceneChoiceReserveDelta`, `reserveBridgeForTurn` explain prior report reserves → delayed letter consequences → scene decisions → other → current reserves, shown in WarRoom and (when delayed/other changes exist) Briefing. Secret funds moved out of the reserves table into a labelled separate block with note «À parte: não entram nas reservas nem no total abaixo.» Contingent shows existing troops / this-quarter reinforcement / total, 5k-step/15k-cap note and send cost preview. Regression reconciles six turns (0–5) in `warroom-draft`/`ui-audit`; proof checks block structure. |
| B6 credits placeholders / offline claim | `src/content/credits.ts` uses real repository/issues URLs and accurate wording: web loads once, desktop/Android can play offline after install; version 2026-12-18. Proof asserts no placeholders and repository/contact strings in EN credits. |
| B7 raw dossier paths / EN photo credits | `src/ui/sourceRef.ts` turns internal dossier paths into public labels (`Dossier de Operações, §X` / `Operations dossier, §X`) in theatre timeline + legend; `creditText.ts` localises portrait/place credits and change notes in EN. Tests `credit-text.test.ts` (all 23 rows + changes) and proof checks no `research/`/`.md` in callouts and no PT tokens in EN credits. |
| B9 duplicate theatre/report entries | Engine dedupes theatre cues by op/scene/phase, replaces a pending phase note with the launch note when an operation is re-authorised in the same report, keeps one note per operation per report with coherent `[História alternativa]`, and dedupes exact cues; existing re-selectability rules unchanged. Skip-to-verification button made large/prominent. Accumulated per-cue theatre screens on repeated authorisation remain by existing `theatre.test.ts` design (documented trade-off); report duplication fixed. Tests in `ui-audit`/existing theatre suites + 300 random balance runs in cell. |
| B10 copy/a11y tails | Reset text «Repor»/«Reset» with full aria-label «Repor 100%»; fine-tune toggle switches to «Recolher ajuste»/«Hide fine-tune»; `sc.hint` reworded; sentiment explanations now focusable `<details>` (`SentimentDetail.tsx`) in Briefing, Journal, Rail Situation and PrecCouncil (no hover-only `title`); bonds explicit narrative note «Laços narrativos — não alteram indicadores nem decisões.»; newspaper look-ahead caption «Abertura do período · inclui os assuntos que marcam os meses seguintes»; fallback notes updated; EN credits/private stats/bonds/council/WarRoom/briefing aux localised. Proof asserts toggle text, bonds note, look-ahead caption, sentiment explanations. |

### 8.3 Historical / temporal residuals and other findings

- **Law 7/74 in first PREC briefing:** first PREC edition is now «Portugal · abril — setembro de 1974 · 1$50» (EN April — September 1974), and the item/wording places Law 7/74 on 27 July within that period, with the visible period-opening caption framing look-ahead; engine/scene references unchanged. Tested in `content-prose.test.ts`.
- **PS/PPD exit, Sector F, Guinea effectives, floods, Deslandes:** PS+PPD 10 July (scene + briefing); Sector F October 1967 «propõe a criação» in scene, briefing, and turn-report narrative; Guinea «pouco mais de cinco mil homens» in turn-6 briefing, `t6_tite`, turn-report narrative, and codex (PT/EN; end-1963 ~9,600 also in codex); floods «talvez até setecentas» / «up to seven hundred»; `req_final_deslandes` reframed to incoming Coronel Silvino Silvério Marques (role «Governador-Geral nomeado de Angola», portrait `silvino`, letter names appointment, same id/costs/effects/options) with `EN_ROLES` entry. All asserted in `content-prose.test.ts`.
- **1961–74 look-ahead briefings:** content kept for narrative richness; every briefing now carries a visible period-opening/look-ahead caption (`newspaper-lookahead`), and revised EN `br.enNote` says untranslated narrative text appears in Portuguese instead of claiming all story text remains PT.
- **Look-ahead/codex prose:** `content-prose.test.ts` locks the forbidden meta/foreign phrases; `orthography.test.ts` scans all `src`.
- **Audio (objective validation only, per CEO no listening now):** tension pad restricted to play cues (`tensionAppliesToCue`) and excluded from title/report/epilogue; PREC tension tier derived from legitimacy, meters, sentiments and PREC flags instead of legacy coup risk; `cueAnchorForState` + optional `restartKey` restart the same cue on scene→scene / theatre→theatre transitions while stable within a beat; per-SFX minimum intervals + reduced-mode suppression helpers; limiter/gain constants, pre-limiter ceiling, one-shot durations and arrangement invariants tested in `tests/audio-*`. No rendered LUFS/OfflineAudioContext measurement or human listening was done; that remains open.
- **Relationships:** kept narrative-only per CEO decision; explicit UI note added and tested.
- **Blind B6/B7/B10 gaps:** covered above; no root LICENSE/EULA change (D20).
- **New accessible/UX copy:** `SentimentDetail` details/summary with `aria-label`; Steam/other product names never introduced.

### 8.4 Gate results and merge

- `npm run check` on the final integrated tree: typecheck clean, ESLint **0 warnings**, Vitest **45 test files / 369 tests pass**, Vite production build OK, a11y audit **0 failures / 11 checks**.
- `npm run proof` on fresh `dist` from that tree: **323 screenshots, 82 scenes, 35 turns, 1 natural alternative event (`Os colonos levantados`), 0 console errors, 0 overflow**.
- Independent cell measurements (before Lead integration, same sources except the residual copy edits): 390×844 / 1024×768 / 390×844@132% touch targets ≥44 px and no horizontal overflow; 30 targeted files / 297 tests; targeted browser audit on private port 4198. Lead integration edits re-verified by the full gate above.
- Branch `audit-fixes` committed as `eadbad0` (`eadbad071bb0398997c17dd7288a9143075e2507`) and merged fast-forward into `master` on 2026-12-18; docs/CHANGELOG/README/AGENTS/CONTEXT/lessons updated. Preview worktree rebuilt at `eadbad0` with `VITE_TELEMETRY=1` on `http://127.0.0.1:4174/` (HTTP 200, bundle carries fixes + telemetry client). GitHub Pages redeployed for `eadbad0` and verified live with Playwright (bundle strings for all fixes present, start + credits modal 23 rows/repo URL/no placeholders, images 200 under `/guerra-colonial/...`, turn-0 briefing «PORTUGAL · …» with look-ahead caption + strategic map launcher, 0 console errors, 0 failed requests). Final Android APK rebuilt from clean merged `eadbad0`: 29,384,745 bytes, SHA-256 `e693a668cae3ccaed864a3104c999836d9398a2ff16df726021417c0b73773ee`, `/tmp/opencode/quinto-imperio-android-eadbad0.apk`, debug-signed sideload, telemetry disabled, apksigner v2 + zipalign verified, no device/emulator test; recorded in `research/ops/2026-12-18-android-apk.md`.

### 8.5 Remaining open (documented, not merge blockers)

- Dead-flag heuristic ~110 (includes deliberate narrative flags, dynamic `ans_<req>` keys and future-seat scaffolding) — not cleaned.
- Reading load of epilogue/opening remains a human playtest judgement.
- Audio loudness target still needs offline LUFS render / human listening (deferred by CEO); subjective tone not auditioned.
- `alt_causa_do_rei` remains low-frequency in random play (focused/synthetic tests pass).
- Repeated theatre screens on re-authorisation remain a UX trade-off; report duplication fixed and skip action enlarged.
- Manual screen-reader (NVDA/Orca/VoiceOver), visible Tauri window, non-Chromium browsers, real mobile devices and Android on-device/emulator tests were not possible in this environment.
