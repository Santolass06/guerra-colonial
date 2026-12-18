# Deep independent audit — second reviewer (2026-12-18)

**Source:** second independent audit supplied by CEO André Santos on 2026-12-18; preserved here as a structured summary of its findings, method and scores without changing its verdict. **Audited revisions per its own note:** headless QA, audio, mechanics and narrative audited `f71e0ec`; historical review audited `1dcdb58`; repository HEAD then `241f681` (no `src/`/`tests/` changes between `1dcdb58` and `241f681`; after `f71e0ec` only strategic map and newspaper datelines changed; the new strategic map was not covered by its headless QA). The reviewer states the repo was left clean/untouched.

**Method:** objective verification + subjective analysis using MDA, PXI, WCAG/GAG, EBU R128 and the project's historical dossiers.

## Scores

| Component | Rating |
|---|---:|
| Technical / QA | 8.5 / 10 |
| Content | 9 / 10 |
| Mechanics | 5.5 / 10 |
| Historical factuality | 4 / 10 |
| Narrative coherence | 4.5 / 10 |
| UI/UX | 6.5 / 10 |
| Audio | 3 / 10 |
| **Overall (then-current build)** | **6 / 10** |
| **Potential after fixing coherence, canonical factuality, theatre model and audio** | **8 / 10** |

## 1. Technical / headless QA (strongest area)

Coverage: 75/75 requests and 217/217 options clicked/resolved; 91/91 scenes and 274/274 choices; 14/14 operations with plan variants; 10/10 endings rendered and engine-reachable (4 reached naturally in full UI runs); full guided run (35 turns, 669 steps); saves, corrupt-save quarantine, future-version refusal; 0 console errors, 0 page errors, 0 failed requests, 0 broken images across thousands of loads; desktop clean at 100/132/200% text; focus/keyboard transitions correct. Limitations: save export/import not fully exercised in browser; audio muted in QA; Tauri/APK, real screen readers and disabled users not tested.

Findings:
- **High — PREC requests silently override scene choices:** 10/10 conflict pairs tested; the request won in all — player reads one outcome while state/ending follows another.
- **Medium — mobile 200% horizontal overflow:** prologue 432 px, briefing 449 px, epilogue 430 px in a 390 px viewport.
- **Low/medium — top-bar actions off-screen on mobile from 132%**, requiring horizontal scroll without clear indication.
- **Low — 72 flags written but never read.**
- **Low — 3 alternative events did not fire naturally in 60 random games:** `alt_causa_do_rei`, `alt_greve_do_tejo`, `prec_restauracao`.

## 2. Mechanics / systems

- **Three war theatres not truly independent:** engine gives Angola the player's contingent and runs the full Angola resolver; Guinea and Mozambique inherit a garrison derived from Angola troops. Isolated test: changing Angola troops from 10 to 45 changed Guinea and Mozambique outputs although their own troops stayed at 2 and 3. Several Guinea/Mozambique operation fields are consumed by the Angola resolver — weakening each theatre's own decisions/consequences.
- **UI and engine disagree on contingent:** `WarRoom.tsx` stepper allows up to 30, engine accepts only 0–15 in steps of 5; player can build an order the game then rejects/disables Resolve.
- **Other mechanical issues:** alternative-event flags and several PREC decision flags unused downstream; relationship levels shown in briefing are display-only (no effect on scenes/engine/endings), while private choices do have effects (e.g., health affects authority) but displayed bonds have no equivalent causality; no general dominant strategy confirmed (passive/modest/max-exhaust can reach different endings); 42/300 negative-reserve runs not treated as automatic bug.

## 3. Narrative quality and coherence

Visible contradictions between choice → scene → interlude → report → ending, e.g.:
- choosing to postpone elections then seeing a fixed scene with 91.7% turnout and PS victory;
- 25 November fixed narration says the coup failed while `apoiar_radicais` says radicals won;
- the Constitution is presented as a compromise before the choice to rewrite it for revolutionary revision or conservative rollback;
- free 1976 elections narrated before a `guerra-civil` ending;
- press headline can say «PS VENCE PRIMEIRAS ELEIÇÕES LIVRES» in conservative or popular endings: 7/69 `ordem-conservadora` runs and 2/44 `republica-popular` runs.

**Theatre of Operations:** when no grade-specific variant exists, renderer falls back to static blocks, producing contradictions in Marosca (mass/static narration vs outcomes without massacre), Nó Górdio (abandoned bases vs success with occupied bases), Mar Verde (Resolution 290/OAU in static callouts even in hidden outcomes), Tridente (Como exposure warning even when progress says Cachil held).

**Reading load:** private epilogue measured at 2,228 characters / 434 words, alongside 84 history entries — too large a block to close the experience well. First 15 minutes (~1,854 words before first WarRoom in measured profile) need human playtest judgement.

## 4. Historical factuality — serious errors, including guided mode

The review lists as confirmed errors in the canonical «A História Original» path:
- first Government presented as without PCP but next request includes PCP ministers (sources indicate Álvaro Cunhal and Avelino Gonçalves);
- canonical path has PS forming Government in 1975 instead of 1976 (VI Provisional Government until July 1976; Soares minority government July 1976);
- succession scene has Salazar pronouncing Caetano's name; dossier expressly says not to have Salazar choose Caetano (Salazar incapacitated; Tomás made the formal choice);
- Pacto/eleições scene placed in turn 31 although covering April 1975 facts belonging to turn 32, duplicating the election in the next turn.

Other errors/anachronisms listed: Américo Tomás called «almirante» in prologue instead of contra-almirante; a Deslandes request in turn 5 occurs after his September 1962 dismissal; Guinea-Bissau independence chronology incorrect (declared 1973, not 1975); Council of the Revolution appears before its 14 March 1975 creation; Law 7/74 appears in an April document although dated 27 July 1974; PS/PPD exit from Government causally tied to Fonte Luminosa/Braga although it happened 10 July 1975 before those events; internal date/number conflicts (Sector F October vs November 1967; Guinea effectives «two thousand» vs 5,070/9,650; Spínola fall 28 vs 30 September; flood deaths above dossier range).

**Temporal look-ahead:** many briefings presented as quarter-opening newspapers narrate facts from later months — e.g. May 1963 briefing with UNSC Resolution 180 (July), September 1963 briefing with Resolution 183 (December), annual briefings with whole-year facts. If intended as retrospectives they need explicit framing; as morning mail it is a confirmed presentation problem.

**Provenance and flags:** documents and quotes from real people lack individual source/flag; counterfactual endings and alternate successors lack a consistent visible alternate-history/fiction badge.

## 5. Music and audio — objective defects

No Sound sign-off against quality bar. Confirmed:
- report cue `onceBars: 4` ≈ 12 s of bars and digital silence around 15 s; brief asks ~58 s;
- epilogues had no `onceBars` and looped indefinitely instead of ending as 60–70 s one-shots;
- outcome ducking and warm/tense/heavy stings not implemented: ducked stayed true on outcome panel;
- isolated loudness far too low: title ≈ −37 LUFS, scene ducked ≈ −55, WarRoom ≈ −45, report ≈ −42, epilogues ≈ −37 to −41; brief asks master ≈ −18 to −16 LUFS;
- tension layer applied globally including title/report/epilogues and used legacy policy in PREC;
- with mute on, audio context could still start; M shortcut did not start context until a new game;
- scene→scene and theatre→theatre transitions with same CueId do not restart cue;
- reduced mode suppresses confirmation SFX; insufficient rate limiting/voice management for rapid steppers;
- all 10 ending IDs have mapping/fallback and settings normalisation/persistence works.

**Limitation:** no complete human listening session; the «intriguing, relaxing, pensive» tone remains unverified — but arrangement, loudness, ducking, mute and loop defects are code/measurement facts.

## 6. UI, localisation, accessibility

Positives: clean desktop at tested scales; focus management and keyboard work; strong core localisation (91/91 scenes, 75/75 requests, 14/14 operations, endings have EN data).

Problems:
- mobile 200% overflow and top bar poorly discoverable at 132%+;
- EN fallbacks in auxiliary fields without clear notices: 93 speech blocks with PT roles; 77/91 scenes with PT `daysLater`; 10 PREC scenes without EN interlude; `PrecCouncil`/`GuidedCouncil` chapter/period in PT; parts of WarRoom/briefing hardcoded PT;
- sentiment explanations title-hover-only on non-focusable elements; omitted in `PrecCouncil`;
- missing NVDA/Orca/VoiceOver tests, disabled users, visible Tauri window, non-Chromium browsers and real mobile hardware.

## 7. What the deep reviewers appreciated most

1. Breadth/content: 35 turns, 91 scenes, 75 requests, 14 operations, 10 endings, codex, maps, portraits and guided mode.
2. Technical robustness: zero console errors/broken images; all options/endings exercised.
3. Persistence: saves, backups, quarantine, future-version refusal well implemented.
4. Historical ambition: dossiers, sources, both sides and serious alternate history.
5. Desktop and guided mode: clean desktop UI and complete, functional guided mode.

## 8. What they criticised most («hated»)

1. Decisions silently replaced by same-turn requests.
2. Fixed narration contradicting player choice, especially PREC and Theatre.
3. Historical errors in canonical path, including PCP, PS in 1975 and Salazar/Caetano.
4. Three coupled theatres: Angola troops affecting Guinea and Mozambique.
5. Audio: too quiet, report ends early, epilogues loop, missing stings/ducking.
6. Mobile at 200% and unmarked EN fallbacks.

## 9. Synopsis

Quinto Império is a narrative strategy game on the Portuguese Colonial War and PREC across 35 turns (requests, operations, national fate). It has abundant content and a solid technical base, but coherence between choice, narrative and History — and audio — still need substantial work.
