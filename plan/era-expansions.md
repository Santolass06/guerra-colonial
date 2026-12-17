# Era expansions — 1936–45, 1910–26 + 1908, 1976–86 and later anthology scenarios

Date: 2026-12-17. Owner: Game Design + History Desk (dossier). Status: **design proposal for CEO/Lead**, no code changed, not committed.
Companions: `plan/decisions.md` (D1, D11, D14, D16, D17, D18), `plan/roadmap.md`, `plan/product-bible.md`, `plan/seats-expansion.md`, `plan/sentiments-and-alternative-events.md`, `plan/quality-bar.md`, `plan/verification-plan-2026-12-17.md`, `research/drafts/2026-12-17-era-expansions-research.md` (chronology, figures, sources, `[verify]` list), repo dossiers `research/history/2026-12-16-*`.
Editorial rules unchanged: rigour, both sides seriously, play is not endorsement, violence has weight not spectacle, real people in documented roles only, fiction flagged, PT pre-AO90 product text, EN per-item fallback, no new dependencies.
**[verify]** = History Desk to confirm before authoring. PT sample lines are draft wording for the Writing Room, not final text.

## 0. Recommendations (one screen)

1. **Order after the 1961–76 Lisbon core (D17 + D18; amend `plan/roadmap.md` line 43 to cite D18):**
   (1) the three remaining core seats — Governor (Guiné), Liberation movement (PAIGC, then the `oficial rebelde` origin), Officer (Moçambique);
   (2) **1936–45 Estado Novo & WWII**; (3) **1910–26 First Republic with the 1908 Regicídio as opening**;
   (4) **1976–86 «A Democracia Conquistada»**; (5) later decades only as discrete anthology scenarios. No era code or content before G5 and the seats refactor.
2. **Era packs are configurations, not forks.** One new shared runtime — **SeatPack `executivo` («Conselho»)** — serves all three eras: a config-driven decision room built from the existing request/letter/inbox/currents machinery and the `PrecCouncil` precedent. The 1961 Lisbon war-cabinet runtime and the Governor/Movement/Officer seats stay as they are. `src/sim/sentiments.ts`, scene/request/archive/portrait schemas, audio policy and proof harness are reused.
3. **1936–45 first (Salazar, Lisbon; 18 turns, 4 Books):** strongest early era because it shares the 1961 dossier base (Salazar, PIDE, Church, Army, Empire) and is document-rich. Fantasy «neutralidade armada»: Azores, wolfram, Timor, refugees, Concordat, 1945 false opening. V0 = Sep 1939–Dec 1940 (T4–T6, 3–4 turns).
4. **1910–26 + 1908:** the Regicídio is a **3-chapter short scenario** played as **D. Manuel II** (real protagonist, D11; 1 Feb 1908 → 5 Oct 1910; 3 endings; skippable). The Republic is a full era (17 turns, 4 Books), primary seat **Presidente do Ministério** (start as Teófilo Braga, Oct 1910; alignment succession through real PMs); second seat **Presidente da República** later (shorter scenario). V0 = T0–T3 (1910–15, 4 turns).
5. **1976–86 «A Democracia Conquistada»:** PM seat, real protagonist **Mário Soares** (23 Jul 1976) with alignment succession through the era's real PMs (Nobre da Costa, Mota Pinto, Pintasilgo, Sá Carneiro, Balsemão, Cavaco); 11 turns; two IMF programmes, land counter-reform, 1982 revision, EEC accession (Treaty 12 Jun 1985, entry 1 Jan 1986), retornados, Camarate 1980; 1986 is the natural bookend. Hooks from PREC endings as a flagged «Um 1976 diferente» start. V0 = T0–T2 (1976 III–1978 II, 3 turns).
6. **No new theatre/war engine for any of these eras.** Conflicts are modelled through meters, currents, requests, dated world events and document scenes; `theatre.ts` stays for the 1961–76 seats. A standalone 1933 era, pre-1908 periods and a continuous post-1986 campaign are not promised.
7. **Honest scope:** each era V1 is a full expansion (**≈8–14 sessions**; full EN, proof, History Desk sign-off); later decades are 4–6-session anthology scenarios only after the core and the three eras above.

## 1. Expansion model: `EraPack × SeatPack × Scenario` (extends `plan/seats-expansion.md` §1, §6)

### 1.1 Campaign composition
```
CampaignDef = { id, eraId, seatId, scenarioId, packVersion, title, protagonist, calendar }
EraPack  = world spine + calendar + meters + currents + offices/labels + content + EN + validator + guided policy + seeds
SeatPack = runtime + state subtree + council/UI surface ('lisbon' | 'executivo' | 'governor' | 'movement' | 'officer')
Scenario = eraId × seatId × start date/protagonist/initial state × content bundle × save key × seed hooks
```
- `SeatId` gains `'executivo'`. Campaigns: `era1936 × executivo × 1936-salazar`, `era1910 × executivo × 1910-republica-pm`, `era1910 × executivo × 1908-regicidio` (short), later `era1910-presidente`, `era1976 × executivo × 1976-soares`.
- **No `world.ts`/`LisbonAI` needed for Lisbon-seat era packs:** the world is the dated spine (flags/effects set at `beginTurn`) plus currents. `world.ts` (seats-expansion §1.4) is reused only if a later scenario is a non-government seat.
- **`executivo` loop:** scenes → briefing → **Conselho** (requests/decisions, currents, 1–2 era levers; no war allocation/contingent) → resolve (effects, currents drift, dated world events, delayed letters, report) → ending check. It generalises `src/ui/PrecCouncil.tsx` + `RequestCard`; `WarRoom.tsx` is not forked.
- **Content layout:** `src/content/era1936/`, `src/content/era1910/`, `src/content/era1976/`, each with `{calendar,spine,sentiments,altEvents,scenes,requests,briefings,endings,codex,portraits,places?,guided,en}.ts` (+ `seats/<scenario>/` when a scenario diverges); 1961/1974 files stay where they are.
- **Registry** `src/content/registry.ts`: lazy `import()` per era/seat/scenario; id prefixes `est_`, `reg_`, `rep_`, `dem_` for new ids (1961/1974 ids untouched); guard test rejects duplicate scene/request/ending/portrait/codex ids and cross-pack imports.

### 1.2 Era pack contract (what a pack must supply)
| Piece | Contract | Reuse / new |
|---|---|---|
| Calendar | `TurnInfo[]` (`period`, `chapter`, `short`, `year`), turns count, cadence | replaces global `TURN_INFO`/`yearOfTurn`/`LAST_TURN` |
| Meters | `MeterDef[]` (`id`, PT/EN label, blurb, start, bounds); 1961 declares its six current ids unchanged | generalise `METER_KEYS`/`METER_LABELS`; new eras declare their own six |
| Currents | `EraSentimentConfig` + `drift(state)` + `AltSceneDef[]` + codex entries | **as-is** (`src/sim/sentiments.ts`); pack imports it, engine never imports a pack's config |
| World spine | dated events (`turn → flags/effects/briefing facts`) + newspapers/offices | new data file per pack (`spine.ts`); no second simulation (`src/sim/world.ts` stays for non-Lisbon seats) |
| Content | scenes, requests/decisions (letters, 2–3 options, cost, delayed inbox), endings + scoring, codex, portraits, places | same schemas as `era1961`/`era1974`; `Effect` gains optional pack-extensible keys, war fields optional |
| UI labels | protagonist office, top bar, mastheads, meter labels, briefing cards, archive tabs, epilogue labels | from pack; no hard-coded «Governo»/«Diário da Nação» |
| EN | `src/content/era<id>/en.ts` (+ `enCodex.ts`), per-item fallback + visible notice, parity test | per-pack module; split the 5.9k-line `era1961/en.ts` first (G4) |
| Guided mode | per-scenario canonical decisions (`guided.ts` data + History Desk-audited policy) | move `src/content/guided.ts` to pack data; each era V1 ships its own «A História Original» |
| Save/validation | `validateSeat(scenarioId, state)` / per-pack validator (scene/request/ending ids, meter ranges, ending list, calendar bounds) | replace hardcoded lists in `src/sim/persist.ts` |
| Seeds | export allow-list at epilogue, read once at start | `SeatSeed` v1 with `eraId` extended to `'1936'|'1910'|'1976'` |

### 1.3 State, persistence, UI, EN, seeds
- **State (additive, seats-expansion §1.2):** `version: 5; seatId; scenarioId;` + kernel fields (`phase, turn, sceneQueue, sceneIndex, chosenChoiceId, playedScenes, flags, rngSeed, history, reports, endingId, guided`) + `meters` (pack-defined ids) + `sentiments` + `requests` + `inbox` + optional `seat` subtree. Lisbon 1961 fields stay untouched behind accessors (`lisbonView`); non-Lisbon campaigns omit `theatres`, `reservas`, `secretFunds`, `operationProgress`, `theatreQueue`, `casualties` (or keep empty defaults in the validator).
- **Persistence:** one `STATE_VERSION = 5` bump (from seats-expansion); if era packs land after, no extra bump — new fields are optional and scenario-scoped. Save keys `guerra-colonial-save-<scenarioId>-v<n>` (e.g. `…-era1936-salazar-v1`); legacy `-v1` Lisbon key read once and migrated; settings/language global. `packVersion` stored; content patches never renumber ids; unknown extra flags tolerated; dropped scene ids in a queue fall back to `briefing`. Per-pack tamper tests (bad scene id, bad ending id, missing sentiment, invalid seat subtree).
- **UI reuse map:** `SceneView`, `Portrait`, `RichText`, `Modal`, `Archive` (tabs «Geral / Era / …»), `ReportView` (generic `ReportSpec` sections), `EpilogueScreen` (pack endings/successor/seed export), `TopBar` (pack labels), `StartScreen` («Escolher campanha»: era → seat → scenario cards, seed badges, locked states hidden).
- **New UI pieces:** `BriefingScreen` → `BriefingSpec` + card registry (`lead`, `memo`, `agenda`, `sentiments`, `inbox`, `private`, era cards); `Conselho` executive council (reuses extracted `RequestCard` + era levers: wolfram quota, coalition formula, war effort). Offices/labels: «Presidência do Conselho» (1936–45), «Presidência do Ministério» (1910–26), «Gabinete do Primeiro-Ministro» (1976–86). Working fictional mastheads: «O Correio de Portugal» (1936–45), «A Aurora» (1910–26), «O Jornal da Tarde» (1976–86) — Writing Room/History Desk confirm no collision with real periodicals; real titles only in cited archive references.
- **EN pipeline:** each pack owns its EN module from day one; V0 = chrome + key items (briefing masthead/lead, prologue, sample requests, endings); V1 exit = 0 untranslated narrative/chrome in an EN full run (same contract as G4); tests `tests/i18n-era<id>.test.ts`.
- **Cross-era seeds («Memória das Campanhas»):** `SeatSeed { v, eraId, seatId, scenarioId, endingId, posture: Record<string, number>, facts: Record<string, string|boolean>, createdAt, summary }`, ≤6 scalars + ≤12 allow-listed facts, optional, read once at start, never unlocks endings by itself; absent = history. Concrete links in §2–§4.

### 1.4 What must be refactored first vs what is reused as-is
| Refactor first (shared with seats-expansion §1.3–1.9; blocks every era) | Reuse as-is |
|---|---|
| `src/sim/engine.ts` (1,136 lines): split `kernel.ts` (loop) + `era1961/seats/lisbon.ts`; remove globals `LAST_TURN`, `TURN_INFO`, `PREC_START_TURN`, hardcoded conversion to PREC and `endingFor`; dispatch by scenario | `src/sim/sentiments.ts` (config, bands, clamp, `AltSceneDef`, `altScenesForTurn`, moves), `src/sim/rng.ts`, `src/sim/theatre.ts` (1961–76 seats only) |
| `src/sim/persist.ts`: hardcoded `ENDINGS`, `LAST_TURN`, sentiment-config choice by turn, `theatreProfileFor`, direct imports of `era1961`/`era1974` → scenario validators + registry | `SceneView.tsx`, `Portrait.tsx`, `RichText.tsx`, `Modal.tsx`, `Archive.tsx`, `ReportView` patterns, `EpilogueScreen` patterns, `PrecCouncil` pattern |
| `src/sim/types.ts`: fixed `MeterKey`/`Orders`/`TurnReport.war`/`Snapshot.angola` → pack meters, seat-specific `Orders`/report spec, optional war block | Request/letter/inbox/delayed-letter data model (`era1961/requests.ts`, `era1974/requests.ts`), `AltSceneDef` trigger/window/one-time flow |
| `src/content/era1961/briefings.ts` (imports `era1974` directly; global `TURN_INFO`/`getBriefing`) → pack calendar + `BriefingSpec`; `App.tsx` phase router, `WarRoom`/`Screens` hardwired cards and `TopBar` labels | Codex/portraits/places + credit rules, orthography test, `places` integrity test pattern, audio `cueForState` (add per-pack ending→cue map), proof/a11y harness patterns |
| `src/content/era1961/en.ts` monolith split; `src/content/guided.ts` (1961-only) → per-scenario guided data; `registry.ts` + lazy loaders + collision guard | `npm run check` / `npm run proof` Lisbon regression gate; no new dependencies |

## 2. 1936–45 — Estado Novo & Second World War (first earlier era)

**Concept:** Portugal, a small country between two empires, governed by a professor who has bet on neutrality, order and the Empire.
*«Manter Portugal fora da guerra sem o entregar a nenhum dos lados — e chegar a 1945 com o regime de pé.»*
**Seat:** Presidente do Conselho (Salazar) in Lisbon. **Later seats (expansions only, never promised):** Governor-General of Angola/Mozambique, Governor of Timor, or a consul/diplomat seat (sensitive; only after History Desk + Legal + CEO). No `theatre.ts` operations: diplomatic/covert crises (Azores, wolfram, Timor) are multi-step request chains and scenes, not `OperationProfile` cards.
**Pillars:**
1. **A neutralidade não é paz** — every concession is a debt to the other side; neutrality is negotiated daily, armed and economic.
2. **O império é refém e moeda de troca** — Timor, Açores, Cabo Verde, Angola/Mozambique.
3. **A guerra civil ao lado** — Spain 1936–39: non-intervention, Viriatos, refugees, fear of invasion, Iberian Pact.
4. **Igreja, PIDE e rua** — Concordat 1940, Tarrafal, censorship, food queues, refugees, exiles.
5. **O volfrâmio paga tudo e compromete tudo** — exports to Germany, Allied preclusive buying and sanctions.
6. **1945: a vitória que não é nossa** — the Allies win, the regime survives, false opening; 1961 is born here.

**Books & turns (18):**
- **I «A Guerra de Espanha» (1936–39), T0–T3:** T0 1936 Jul–Dez (coup in Spain, non-intervention, Viriatos); T1 1937 (Salazar MNE, 4 Jul bomb attempt, Tarrafal/PIDE); T2 1938 (Anschluss/Munich, refugees, Franco); T3 1939 Jan–Ago (Pacto Ibérico 17 Mar).
- **II «A Neutralidade» (1939–41), T4–T8:** T4 Sep 1939–Apr 1940 (neutrality 1 Sep, British understanding, wolfram); T5 May–Jul 1940 (Concordat + Acordo Missionário 7 May; fall of France; refugees/Sousa Mendes; Protocolo Adicional 29 Jul); T6 Aug–Dec 1940 (Battle of Britain; food/police; refugees); T7 Jan–Jun 1941 (Atlantic, quotas, Army); T8 Jul–Dez 1941 (Barbarossa; Timor occupied by Australian/Dutch forces 17 Dec; US enters war).
- **III «O Cerco» (1942–43), T9–T12:** T9 Jan–Abr 1942 (Japanese land in Timor 19/20 Feb; German wolfram accord Jan); T10 May–Dez 1942 (North Africa/Stalingrad, food crisis, refugees); T11 Jan–Jun 1943 (Casablanca; wolfram 50-50; Azores pressure); T12 Jul–Dez 1943 (Anglo-Portuguese Azores agreement 17 Aug, landings Oct; German protests).
- **IV «O Desfecho» (1944–45), T13–T17:** T13 Jan–Mai 1944 (wolfram embargo debate; U-boat incident 26 May); T14 Jun–Dez 1944 (embargo 5 Jun; D-Day; US Santa Maria agreement 28 Nov); T15 Jan–Abr 1945 (Yalta; Timor campaign/force `[verify]`); T16 Mai–Ago 1945 (VE Day 8 May, Salazar speech, demonstrations, attempted coup Aug `[verify]`); T17 Set–Dez 1945 (MUD 8 Oct, election 18 Nov, MUD withdrawal 11 Nov; epilogue to 1949).

**Meters (6, relabelled):** `economia` «Economia e abastecimento»; `autoridade` «Autoridade do Governo»; `exercito` «Exército e lealdade»; `opiniao` «Opinião pública»; `internacional` «Posição internacional»; `ordem` «Ordem pública e polícia».
**Currents (8, starts [DESIGN]):** Anglófilos 48; Germanófilos 34; Católicos 62; Republicanos e exilados 22; Monárquicos e integralistas 24; Operários e sindicatos 26; Colonos e império 52; Emigração e famílias 40.
**Alt events (6):** «A tentação de Madrid» (German/Spanish pressure → invasion or concession); «O 18 de Janeiro outra vez» (general strike/revolutionary plot); «Os refugiados à porta» (visa crisis at the border); «A greve das minas» (wolfram miners/smugglers); «A Igreja rachada» (Concordat/refugee conflict with Catholics); «A hora da democracia» (1945 opening).
**Key requests (8, PT sample titles):**
- «O volfrâmio da Beira» — manter quotas e vender aos dois lados / reduzir exportação para a Alemanha / proibir o contrabando e centralizar.
- «Os vistos do cônsul de Bordéus» — autorizar trânsito e vistos humanitários / aplicar a circular 14 e chamar o cônsul à ordem / tolerar sem publicidade.
- «Base nas Lajes» — ceder só à Grã-Bretanha com garantias / recusar / vender caro (armas e garantias contra um ataque a Portugal).
- «O pão de Lisboa» — racionamento / preços livres / requisições; «A polícia política» — orçamento da PVDE/PIDE, Tarrafal, vigilância de refugiados.
- «A missa e a escola» — assinar a Concordata e o Acordo Missionário / negociar cláusulas / adiar; «A colónia esquecida» — reforços, evacuação ou protesto por Timor; «A abertura de 1945» — tolerar o MUD, adiar ou prender.
**Sample scenes (4, PT working titles):**
- «A queda de Paris» (Jun 1940): «Neutralidade estrita, sem cedências» / «Aproximar-me de Madrid: protocolo adicional» / «Abrir a porta aos refugiados e falar com Londres».
- «O cônsul de Bordéus» (Jun 1940): «Autorizar os vistos» / «Chamar o cônsul a Lisboa» / «Silenciar e deixar passar».
- «Açores, Outubro de 1943» (British request, German protest): «Ceder só à Grã-Bretanha» / «Recusar» / «Vender caro: armas e garantias».
- «O 8 de Maio» (Salazar's speech, crowds, MUD): «Falar de vitória e abrir» / «Manter a censura» / «Convocar eleições “tão livres como na livre Inglaterra”».
Documented words only; fictional aides and ministers carry invented dialogue where needed.
**Figures/sources needed:** Salazar (published *Discursos e Notas Políticas*, letters), Óscar Carmona, Pedro Teotónio Pereira (Madrid), Mário de Figueiredo (Concordat), Aristides de Sousa Mendes, PVDE/PIDE leadership, British/US/German/Spanish ambassadors (names `[verify]`), Norton de Matos (1945/1949), PCP prisoners (Tarrafal) and opposition; Franco, Hitler, Mussolini only through documents/telegrams, no invented dialogue. History Desk dossier `research/history/…-dossier-1936-1945.md` before V0 writing.
**Endings (6):**
- `est_neutralidade` «A Neutralidade Armada» — historical: neutral to the end, regime survives, 1945–49 false opening; epilogue to 1961.
- `est_alinhado` «Ao Lado dos Aliados» — early Azores/wolfram embargo/belligerence; UN founding role, costs and retaliation; alternate.
- `est_eixo` «A Esfera do Eixo» — Axis pact/passage; satellite or occupied; alternate dark.
- `est_cerco` «O Cerco Ibérico» — Spanish/German invasion; government falls/exile.
- `est_transicao` «A Abertura de 1945» — free elections/MUD tolerated, transition; needs opening + Allied credit + low regime legitimacy.
- `est_revolucao` «A República Nova» — revolutionary overthrow during the war; needs republicanos + operarios in rupture, ordem low; both sides, no romance.
**Cautions:** no false symmetry between Allies and Axis; show Salazar's anti-communism, support for Franco, wolfram to Germany, PIDE/Tarrafal/censorship and antisemitic visa restrictions alongside Sousa Mendes and transit; refugee numbers as sourced ranges (do not repeat the «30,000 saved by Sousa Mendes» myth — Milgram's registered visa count is one source, `[verify]`); Timor's 1941–45 occupation and suffering; no invented Salazar quotes; 1945 opening as false opening, no hindsight lecture; avoid narrator «fascism» labels — use documented actors' language.
**V0 (T4–T6, Sep 1939–Dec 1940, 3–4 turns):** 4 briefings, 8–10 scenes (prologue «A guerra começou», Concordat, fall of France, Sousa Mendes, Battle of Britain), 8–10 requests, 3 slice endings (`est_neutralidade`, `est_alinhado`, `est_cerco`), 12–15 codex, EN chrome + key items — **≈4–6 sessions**.
**V1:** 18 turns, 28–36 scenes, 36–44 requests, 6 endings, 8 currents + 6 alt events, 25–35 codex, full EN, guided route — **≈10–13 sessions**.
**Seed → 1961:** posture `igreja`, `pide`, `exercito`, `economia`, `abertura`, `imperio`; facts `salazarNoPoder`, `abertura1945`, `timor`, `acores`. Historical `est_neutralidade` gives small modifiers (Church/PIDE inheritances) and never changes the historical 1961 setup; `est_alinhado`/`est_transicao` surface a flagged alternate-start note with modest modifiers (never unlock endings by themselves); `est_eixo`/`est_cerco`/`est_revolucao` have no 1961 continuation (archive only).

## 3. 1910–26 — First Republic, with the 1908 Regicídio as opening

**Concept:** sixteen years, dozens of governments, a world war, a president-king, a northern monarchy, bombs in the streets and the Army at the door.
*«Proclamar a República foi fácil; governá-la é que não.»*
**Pillars:**
1. **A praça e o Parlamento** — press, Carbonária, unions, Congress.
2. **A questão religiosa** — separation, anticlerical laws, Catholics, schools, divorce.
3. **A guerra divide tudo** — Africa 1914, ships Feb 1916, war declaration 9 Mar 1916, União Sagrada, CEP in Flanders 1917–18, La Lys 9 Apr 1918.
4. **O dinheiro não chega** — deficits, debt, inflation, «subsistências».
5. **A ordem à venda** — Pimenta de Castro 1915, Sidónio Pais Dec 1917–Dec 1918, Noite Sangrenta 19 Oct 1921, 28 May 1926.
6. **O império é o espelho** — Angola, Mozambique, Timor; WWI African campaigns; the Republic keeps the Empire and its labour system.

**1908 Regicídio — short scenario «O Regicídio» (3 chapters, ≈3–4 sessions):** player = **D. Manuel II** (real, D11).
- **Ch.1 «1 de Fevereiro de 1908»** — Terreiro do Paço/Rua do Arsenal, ~17h: Carlos I and Luís Filipe killed; Manuel wounded; Buíça and Alfredo Costa dead; bystander João Sabino da Costa killed; João Franco dismissed (4 Feb), Ferreira do Amaral «acalmação» government. Choices: revoke/keep the deportation decree, amnesty and press freedom, choose cabinet.
- **Ch.2 «A acalmação» (1908–09)** — elections 5 Apr 1908, Lisbon municipal elections Nov 1908 (`[verify]`), republican congress Setúbal Apr 1909, the «adiantamentos» question, reform vs old parties vs dissolution.
- **Ch.3 «5 de Outubro de 1910»** — Bombarda assassinated 3 Oct, revolt of Infantry 16 / Machado Santos 4 Oct, Rotunda, Cândido dos Reis's suicide, Republic proclaimed by José Relvas 5 Oct, royal family flees.
- **Endings (3):** `reg_monarquia_reformada` «A Coroa Salva» (alternate; constitutional monarchy reformed, 5 Oct avoided/postponed: high reform legitimacy, divided republicans, loyal Army); `reg_republica_1910` «A República» (historical; hands over to the Republic era); `reg_repressao` «A Coroa de Ferro» (repression/authoritarian monarchy, civil conflict; alternate dark).
- **Skip/seed rule:** starting at 1910 assumes history; the alternate 1908 seed flags a divergence note, not a rewritten 1910 baseline (an alternate 1910 branch is not promised).
- **Cautions:** no celebration of the assassination; D. Amélia, D. Manuel and the royal family as people, not symbols; republicans are not a monolith; the «acalmação» had real press freedom and real limits.

**Republic era (1910–26):** **Seat:** primary **Presidente do Ministério** — player enters as **Teófilo Braga** (Provisional Government, Oct 1910), wins or loses the 1911 Constitution settlement, keeps the seat across elections if the record sustains it. When a government falls, **succession by alignment** (D11) picks among real PMs of the era (João Chagas, Afonso Costa, António José de Almeida, Bernardino Machado, Sidónio Pais in a crisis, António Maria da Silva, etc.); a coup caps the run with an ending. **Second seat (later, 8–10 turns):** Presidente da República (elected by Congress; appoints/dismisses PMs; dissolution power after 1919; «ditadura» like Pimenta de Castro Jan–May 1915), starting 1911 or 1925.
**Books & turns (17):**
- **I «A República» (1910–15), T0–T3:** T0 Out 1910–Ago 1911 (Provisional Government, Constitution 21 Aug, flag/anthem, separation law); T1 Set 1911–Dez 1912 (first constitutional cabinet, Chaves 1912, secularisation); T2 1913–Jul 1914 (Afonso Costa, finances, anticlerical laws); T3 Ago 1914–Dez 1915 (African campaigns, Congress authorises intervention Nov 1914, Pimenta de Castro Jan–May 1915, 14 May 1915).
- **II «A Guerra» (1916–19), T4–T9:** T4 Jan–Jun 1916 (ships 23 Feb, German declaration 9 Mar, União Sagrada 15 Mar under António José de Almeida with Afonso Costa at Finance); T5 Jul–Dez 1916 (CEP at Tancos, censorship, Funchal shelled `[verify]`); T6 Jan–Jun 1917 (CEP convention 3 Jan, first brigade sails 30 Jan, trenches April, food riots May, Fátima May–Oct); T7 Jul–Dez 1917 (Afonso Costa cabinet, Sidónio coup 5–8 Dec, Bernardino Machado deposed 12 Dec); T8 Jan–Ago 1918 (República Nova, La Lys 9 Apr, elections 28 Apr, war weariness); T9 Set 1918–Fev 1919 (armistice 11 Nov, Sidónio assassinated 14 Dec, Monarquia do Norte 19 Jan, Monsanto 22–24 Jan, Porto falls 13 Feb).
- **III «A República Velha» (1919–23), T10–T13:** T10 Mar 1919–Dez 1920 (Almeida President, 1919 reform/dissolution, Versailles, crisis); T11 Jan–Dez 1921 (Noite Sangrenta 19 Oct: Granjo, Machado Santos, Carlos da Maia, Botelho de Vasconcelos killed); T12 1922–Jul 1923 (stabilisation attempt, debt); T13 Ago 1923–Dez 1924 (Teixeira Gomes President).
- **IV «O Fim» (1925–26), T14–T16:** T14 Jan–Nov 1925 (18 Apr revolt, Teixeira Gomes resigns, Bernardino Machado); T15 Dez 1925–Jun 1926 (last cabinet, 28 May coup from Braga under Gomes da Costa, Machado resigns 30 May, Mendes Cabeçadas); T16 Jul–Dez 1926 (military dictatorship consolidates, Carmona; epilogue: Salazar Finance 1928, PM 1932, Constitution 1933).

**Meters (6):** `economia` «Finanças e subsistências»; `autoridade` «Autoridade do Estado»; `exercito` «Exército e forças armadas»; `opiniao` «Opinião pública»; `internacional` «Posição internacional»; `ordem` «Ordem pública».
**Currents (6, starts [DESIGN]):** Republicanos 60 (Democratic, Evolutionist, Unionist, independents); Monárquicos 24; Católicos 42; Operários e sindicatos 28; Colonos e Ultramar 50; Financeiros e credores 45.
**Alt events (6):** «A Monarquia do Norte» (restoration spreads if ordem low/monárquicos high); «A greve geral» (labour rupture); «A questão religiosa» (school/Church conflict); «O pronunciamento» (military coup attempt); «A fome em Lisboa» (subsistence riots); «Fátima» (Catholic mobilisation after Oct 1917; political consequence, not a religious test).
**Key decisions (sample):** «A Lei da Separação» (1911: aplicar integralmente / moderar com a Igreja / adiar); «A entrada na guerra» (1916: requisitar os navios alemães / manter neutralidade / negociar com Londres); «O Corpo Expedicionário» (1917: enviar a divisão para França / só África / reforçar a frente interna); «A República Nova» (1918: apoiar Sidónio / resistir / pactuar eleições); «A Monarquia do Norte» (1919: negociar / enviar o Exército / mobilizar republicanos); «Os empréstimos» (1920s: empréstimo externo / cortar despesa / emitir moeda); «A defesa da República» (1926: resistir em Lisboa / negociar a rendição / exílio).
**Figures/sources needed:** Teófilo Braga, Manuel de Arriaga, João Chagas, Afonso Costa, António José de Almeida, Brito Camacho, Bernardino Machado, Sidónio Pais, Canto e Castro, José Relvas, Machado Santos, António Granjo, António Maria da Silva, Teixeira Gomes, Pimenta de Castro, Paiva Couceiro, Norton de Matos, Gomes da Costa, Óscar Carmona (all documented). History Desk dossier `…-dossier-1910-1926.md` incl. 1908 before writing.
**Endings (5):**
- `rep_consolidada` «A República Consolidada» — alternate: stable parliamentary republic, 1926 avoided; needs sustained finance, order, war settlement, reform coalition.
- `rep_autoritaria` «A República Nova» — presidential/authoritarian republic (sidonismo or a military-backed republic without restoration); alternate.
- `rep_restauracao` «A Monarquia Restaurada» — restoration by 1919 or later; alternate.
- `rep_guerra_civil` «O País Dividido» — Monarquia do Norte or a later rising becomes civil war; alternate dark.
- `rep_1926` «O 28 de Maio» — historical: military dictatorship → Estado Novo; epilogue 1928–33; exile variant for the player.
**Cautions:** no nostalgic republicanism and no anti-clerical caricature; the Republic's colonial continuity and forced-labour/«indígena» legislation (`[verify]` terms) must be shown; Sidónio's populist attraction and repression both; Fátima and popular Catholicism treated with historical respect; CEP's suffering and myth; political violence (Noite Sangrenta, bombings) restrained; «45 governos em 16 anos» is an approximate, method-dependent count (39–45 depending on how interims are counted) — use a sourced range; named figures only in documented roles.
**V0 / V1 scope:**
- **1908 scenario** (ship whole): 3 chapters, 8–10 scenes, 4–6 decisions, 3 endings, 10–12 codex, EN — **≈3–4 sessions**.
- **Republic V0 = T0–T3 (1910–15, 4 turns):** 4 briefings, 10–12 scenes, 8–10 decisions, 3 slice endings (`rep_consolidada`, `rep_guerra_civil`, `rep_1926`), 12–15 codex, EN chrome + key items — **≈5–6 sessions**.
- **Republic V1:** 17 turns, 30–36 scenes, 36–44 decisions, 5 endings, 6 currents + 6 alt events, 25–35 codex, full EN, guided route — **≈11–14 sessions**; President seat later **≈5–6 sessions**.
**Seeds:** 1908 → 1910: `reg_republica_1910` default; alternate seed flags only. 1910–26 → 1936–45 (optional V2, never promised): `rep_1926` default; other endings would require an alternate 1936 start and are archive-only until designed.

## 4. 1976–86 — «A Democracia Conquistada» (first post-25 April extraordinary expansion)

**Concept:** the Revolution won in 1974; now a democracy has to be governed without a majority, without money, with the IMF at the door and Europe far away.
*«Consolidar Abril sem o entregar nem o trair.»*
**Seat:** Primeiro-Ministro in Lisbon; real protagonist **Mário Soares** (I Governo Constitucional, 23 Jul 1976; D11), keeping the seat if the record sustains elections/coalitions; whenever a government falls, succession by alignment among the era's real PMs (Nobre da Costa, Mota Pinto, Pintasilgo, Sá Carneiro, Balsemão, Soares again, Cavaco Silva); the player may return as history's Soares did in 1983.
**Pillars:**
1. **Sem maioria não se governa** — minority/coalition cabinets, confidence motions, President Eanes' dissolution, parties and Assembly.
2. **A economia manda** — inflation, debt, escudo, two IMF programmes, «apertar o cinto», wages and jobs.
3. **A terra e a fábrica** — land-reform reversal in the Alentejo (Lei Barreto 1977, UCPs, reserves, evictions; PCP/CGTP vs landowners/smallholders), nationalisations untouched until 1989.
4. **A Constituição ainda é de 1975** — 1976 Constitution, Council of the Revolution, revision of 1982 (Lei Constitucional 1/82: Council extinguished, Constitutional Court, softened revolutionary content).
5. **A Europa como âncora** — application 28 Mar 1977, negotiations from Oct 1978, Fontainebleau Jun 1984, Treaty 12 Jun 1985 (Jerónimos), entry 1 Jan 1986, Spain in parallel.
6. **Abril por cumprir** — retornados integration (≈500k–1m range `[verify]`), Angola's civil war, Timor, housing, health (SNS 1979 `[verify]`), rural North; no triumphalism.

**Turns (11):**
- T0 1976 III–IV «A Posse» — Soares I minority; Constitution in force; Eanes; PREC legacy.
- T1 1977 I–II «A Candidatura» — EEC application; Lei Barreto; economy deteriorates.
- T2 1977 III–1978 I «O FMI» — confidence rejected 7 Dec 1977; IMF agreement 1978; PS–CDS II Government 30 Jan 1978; CDS exits, fall 27 Jul 1978.
- T3 1978 II–1979 «Os Governos do Presidente» — Nobre da Costa; Mota Pinto; Pintasilgo; AD wins Dec 1979.
- T4 1980 «A Aliança Democrática» — Sá Carneiro 3 Jan 1980; Camarate 4 Dec 1980; Freitas do Amaral interim; Balsemão 1981.
- T5 1981–82 «A Revisão» — 1982 revision; Constitutional Court; Balsemão resigns 1983.
- T6 1983 «O Bloco Central» — elections 25 Apr 1983; Soares IX PS–PSD 9 Jun 1983; second IMF programme; austerity.
- T7 1984 «Apertar o Cinto» — austerity and protests; Fontainebleau Jun 1984; Dublin «constat d'accord» (1984 `[verify]`).
- T8 1985 «A Assinatura» — Treaty 12 Jun 1985; Cavaco wins PSD leadership; PSD leaves; Soares resigns; Oct 1985 elections; Cavaco X minority Nov 1985.
- T9 1986 «A Europa» — entry 1 Jan 1986; presidential election Soares vs Freitas do Amaral `[verify dates/result]`; epilogue: 1987 majority, 1989 revision outside scope.

**Meters (6):** `economia` «Economia e finanças»; `autoridade` «Autoridade do Governo»; `instituicoes` «Instituições e regime» (confidence in President/Assembly/parties — replaces `exercito`); `opiniao` «Opinião pública»; `internacional` «Relações externas»; `ordem` «Paz social e ordem pública».
**Currents (7, starts [DESIGN]):** Socialistas (PS) 42; Sociais-democratas (PPD/PSD) 38; Democratas-cristãos (CDS) 28; Comunistas e esquerda (PCP/CGTP) 34; Católicos e Norte rural 50; Retornados e desalojados 40; Patrões e proprietários 45.
**Alt events (5):** «A Marcha da Maioria Silenciosa» (conservative/Catholic/retornado mobilisation); «A Terra Ocupada» (Alentejo occupations/evictions crisis); «A Greve Geral» (CGTP general strike against austerity); «O Cerco ao Palácio» (presidential/military pressure on democracy); «A Porta Fechada» (EEC negotiations collapse).
**Mechanics:**
- **Governing formula each turn:** minority / coalition with CDS or PSD / «governo do Presidente» if the Assembly rejects you; investiture/confidence; Eanes' dissolution risk.
- **Two IMF programmes (1977–78, 1983–85):** conditionality menus (wages, taxes, subsidies, devaluation, public investment) traded against social peace and sovereignty; «apertar o cinto» as a real cost, not a cutscene.
- **Land reform and counter-reform:** Lei Barreto quota/reserves, UCP dissolutions, GNR evictions, PCP/CGTP resistance; both sides (workers' gains vs property/legality).
- **Constitutional revision (1982):** 2/3 majority negotiation with PSD/CDS/PCP; historical outcome vs keeping the 1976 text.
- **EEC dossiers:** agriculture, fisheries, textiles, free movement, member-state bargaining, Spain in parallel.
- **Retornados:** housing, employment, «integração» vs camps; decolonisation aftermath (Angola, Timor).
- **Dated hinge facts:** 1979 SNS (`[verify]`); Camarate 1980 handled factually (cause unresolved; multiple inquiries; no conspiracy claims); 1986 presidential.
**Sample decisions:** «A posse sem maioria» (governar em minoria / coligação com o CDS / acordo com o PSD); «O pedido de adesão à CEE» (apresentar já / adiar / negociar condições prévias); «A Lei Barreto» (rever a reforma agrária / travar a contra-reforma / manter); «O acordo com o FMI» (aceitar as condições / negociar / recusar e desvalorizar); «A revisão constitucional» (compromisso PS–PSD / texto máximo / manter a Constituição de 1976); «A assinatura do Tratado» (assinar / renegociar / adiar); «A campanha presidencial» (apoiar Soares / Freitas do Amaral / manter-se acima).
**Key figures:** Mário Soares, Ramalho Eanes, Sá Carneiro, Freitas do Amaral, Balsemão, Cavaco Silva, Álvaro Cunhal, Nobre da Costa, Mota Pinto, Pintasilgo, António Barreto, Jaime Gama, plus fictional ministers/aides for invented dialogue. **Living figures (Cavaco Silva, Balsemão and others) require extra care: documented roles/words only, no invented private life.** History Desk dossier `…-dossier-1976-1986.md` before V0.
**Endings (6):**
- `dem_conquistada` «A Democracia Conquistada» — historical consolidation: pluralist democracy, EEC 1986; variants by record (social compromise vs austere adjustment); epilogue to 1987 majority.
- `dem_ajustada` «O País Ajustado» — IMF orthodoxy without social pact: democracy survives, unequal and bruised.
- `dem_revolucao` «A Revolução Continua» — PREC radicals regain ground; people's republic/military-left; alternate dark.
- `dem_ordem` «A Ordem Restaurada» — conservative/presidentialist restoration; democracy hollowed; alternate.
- `dem_fechada` «A Porta Fechada» — EEC accession fails/delayed; crisis and isolation; alternate.
- `dem_civil` «O País Dividido» — open conflict/authoritarian relapse from a guerra-civil seed or deep crisis; no romance.
**Hook from PREC endings:** `democracia1976` → historical 1976 start with PREC flags carried (`precReformaAgraria`, `precNacionalizacao`, retornados/church/party facts). `republica-popular`, `ordem-conservadora`, `guerra-civil`, `presidencialismo-spinolista` → scenario opens with a flagged **«Um 1976 diferente»** card: altered starting order/currents/party landscape/reconstruction (e.g. no free 1976 election in the people's-republic case) — visibly alternate, never a re-labelled history.
**Cautions:** no presentism (don't project today's party system, EU or media back); 1986 is the natural bookend; Camarate: state that cause is unresolved and inquiries did not settle it; land reform/evictions and retornados shown from both sides, without blaming the poor or romanticising landowners; decolonisation wars (Angola, Timor) present as unfinished aftermath; IMF numbers as sourced ranges; no triumphalist «Europe fixed everything».
**V0 (T0–T2, Jul 1976–Jul 1978, 3 turns):** 4 briefings, 8–12 scenes, 8–10 decisions, 3 slice endings (`dem_conquistada`, `dem_ajustada`, `dem_ordem`), 12–15 codex, EN chrome + key items — **≈4–5 sessions**.
**V1:** 11 turns, 26–32 scenes, 32–40 decisions, 6 endings, 7 currents + 5 alt events, 25–30 codex, full EN, guided route — **≈8–11 sessions**.

### 4.1 Later decades — discrete anthology scenarios only (after the above; never a continuous save)
| Scenario | Theme / seat / length | Cautions |
|---|---|---|
| **1986–99 «A Normalização»** (or two parts: 1986–91, 1992–99) | EEC structural funds; 1989 constitutional revision and privatisations; Cavaco majorities 1987/1991; 1992–94 recession; Expo 98; Macau handover 1999; Timor (Santa Cruz 1991). PM seat (Cavaco, then Guterres 1995). 8–10 turns or two 5-turn scenarios. | No golden-age nostalgia; show emigration, inequality, health/education and public debt; living figures documented only; 1999 as bookend (Macau, Timor referendum). |
| **2000–15 «O Tempo da Crise»** (two discrete scenarios: 2001–05, 2011–15) | 2001–02 deficit crisis and Guterres resignation; Durão Barroso/Santana Lopes/Sócrates; 2008 crisis; 2011–14 troika Memorandum, austerity, privatisations, reviews; 2015 recovery. PM seat. 5–6 turns per scenario. | Living protagonists; contested numbers (deficit, unemployment, emigration) as sourced ranges; legal/defamation review; both sides of austerity without preachiness; no presentism. |
| **2015–today** (not scheduled) | Possible 2015–19 or 2015–22 scenario: post-troika growth, 2015 parliamentary agreement, pandemic 2020–21, housing/tourism, inflation, later political instability (`[verify]`). PM seat, 4–6 turns. | Ongoing events, living actors, no historical distance, highest legal/editorial risk. **Defer until CEO + History Desk + Legal explicitly approve; default answer is no.** |

## 5. Recommended order, slices, gates, dependencies

### 5.1 Order and rationale
1. **Three seats first (D18, `plan/seats-expansion.md`):** Governor Guiné V0→V1→V2; Movement PAIGC V0→V1→V2 + `oficial rebelde` origin mini-slice; Officer Moçambique V0→V1→V2. The seats work forces the shared core every era needs (registry, kernel, `executivo`/seat runtime, save v5, EN split, briefing/council extraction, scenario-scoped guided policy).
2. **1936–45:** highest reuse of existing research (Salazar, PIDE, Church, Army, colonial empire dossiers from 1961) and of the new `executivo` runtime; one protagonist; no new military model.
3. **1910–26 + 1908:** needs new historiography (only 1908/1910 facts are in repo today); reuses `executivo` runtime; the 1908 short scenario is a low-risk entry point; the President seat is a later scenario.
4. **1976–86:** reuses `executivo` runtime, `era1974`/PREC dossier base and PREC seeds; strongest forward hook; new research needed on 1976–86.
5. **Later anthology:** only after 1976–86 is release-grade and the CEO approves each scenario.

### 5.2 Slice plan (sessions = focused working sessions, not calendar days)
| Pack | V0 (scaffold slice) | V1 (full era/scenario) | Research dossier needed first |
|---|---|---|---|
| 1936–45 | T4–T6, 3–4 turns; 8–10 scenes; 8–10 requests; 3 slice endings; **4–6 sessions** | 18 turns; 28–36 scenes; 36–44 requests; 6 endings; 8 currents + 6 alt; full EN; **10–13 sessions** | `research/history/…-dossier-1936-1945.md` |
| 1908 Regicídio | full short scenario: 3 chapters; 8–10 scenes; 4–6 decisions; 3 endings; **3–4 sessions** | same (ship whole) | `…-dossier-1908-1910.md` |
| 1910–26 | T0–T3, 4 turns; 10–12 scenes; 8–10 decisions; 3 slice endings; **5–6 sessions** | 17 turns; 30–36 scenes; 36–44 decisions; 5 endings; 6 currents + 6 alt; full EN; **11–14 sessions**; President seat +5–6 later | `…-dossier-1910-1926.md` |
| 1976–86 | T0–T2, 3 turns; 8–12 scenes; 8–10 decisions; 3 slice endings; **4–5 sessions** | 11 turns; 26–32 scenes; 32–40 decisions; 6 endings; 7 currents + 5 alt; full EN; **8–11 sessions** | `…-dossier-1976-1986.md` |
| Later anthology | — | 4–5 turns per scenario, 16–22 scenes, 4 endings; **4–6 sessions** each | per-scenario dossier + CEO/Legal sign-off |

### 5.3 Gates per expansion (all required; no slice «done» on a green build alone)
- **Entry:** previous pack V1 accepted (or Lead-approved parallel research/writing only, no code); History Desk dossier with source keys and `[verify]` list closed; Game Design spec (turns, meters, currents, requests table, endings, slice beats, 300-run balance targets); CEO decisions (open questions below) recorded in `plan/decisions.md`.
- **Build/evidence:** `npm run check` (typecheck, ESLint 0 warnings, all suites incl. new `tests/era-<id>.test.ts`, build, a11y 0 failures) + `npm run proof` (Lisbon regression) + `scripts/proof-era-<id>.mjs` (campaign select → slice/epilogue; all endings via constructed saves + natural run; EN pass; mobile 390×844 @132%; keyboard-only council; reduced motion; 0 console errors / 0 overflow); save round-trip/tamper tests; EN parity/fallback tests.
- **Balance/audit:** 300 seeded runs (every ending ≥5%, no family >35%, passive ≠ engaged play, no dominant option); guard tests (no cross-pack imports, `src/sim` DOM-free, no hard-coded era ids in kernel/UI); guided route History Desk audit; Game Tester independent audit (reads every text, plays all endings); History Desk fact-check sign-off; Writing Room ↔ Localisation cross-review; docs (`README`, `CONTEXT`, `roadmap`) updated.
- **EN scope:** V0 = chrome + key items (masthead/lead, prologue, sample request cards, endings; roughly the 1961 phase-2a pattern); V1 = full parity per pack, 0 PT fallback in an EN natural run, EN proof screenshots; EN translations follow PT lock per batch, never ahead of it.
- **Exit (V1):** DD3+ across layers, full EN, all endings and alt events reachable, seed export/import tested, no open High/Medium defects, manual a11y pass, proof archived.

### 5.4 Dependencies and what NOT to build now
- **Technical:** G1–G5 closed; seats shared-core refactor (v5, `registry.ts`, `kernel.ts`, `executivo` SeatPack + `Conselho`/`BriefingSpec` extraction, pack-scoped validators and `guided`, per-pack EN module, scenario save keys, seed allow-list, StartScreen campaign select, per-pack proof/a11y harness). No new dependencies, no new engine, no AI-generated likenesses.
- **Not now / not promised:** era code or narrative before G5 + seats; a second war/theatre engine for 1936/1910/1976; a standalone 1933 era (Estado Novo founding is 1936–45's backdrop; optional scenario only if CEO asks later); earlier periods (1890 Ultimatum etc.); continuous 1976–today campaign; every later decade at once; parallel playable non-Lisbon seats inside 1936/1910/1976; extra perspectives (PIDE agent, consul, settler, diplomat, journalist, foreign volunteer); multiplayer/live seeds/telemetry.

## 6. Sources to consult next (none cited until read; `[verify]` items flagged)

- **Cross-era / method:** `research/drafts/2026-12-17-era-expansions-research.md` (synthesis and source keys written with this dossier); repo dossiers `research/history/2026-12-16-dossier-v0/v1/v2`, `…-personalities-both-sides.md`, `…-period-debates-alternate-paths.md`, `…-dossier-prec-1974-1976.md`, `…-operations-dossier.md`; History Desk source-key and confidence standard (`plan/quality-bar.md` §7).
- **1936–45 — archives:** Arquivo Nacional da Torre do Tombo (Salazar papers, PVDE/PIDE, correspondence), Arquivo Histórico-Diplomático (MNE), Arquivo Histórico Militar, Arquivo da Marinha, Arquivo Nacional (Timor), Diário do Governo, Salazar *Discursos e Notas Políticas*; British National Archives (FO 371, CAB), US NARA/FRUS and State Department report «Allied Relations and Negotiations with Portugal» (1998), Yad Vashem/USHMM refugee research.
- **1936–45 — books to read:** Filipe Ribeiro de Meneses, *Salazar: A Political Biography*; António Costa Pinto, *Salazar e o Poder*; Fernando Rosas (coord.), *Portugal e a Segunda Guerra Mundial*; António José Telo, *Portugal na Segunda Guerra Mundial*; César Oliveira on the Azores and the war; Irene Flunser Pimentel, *Judeus em Portugal durante a II Guerra Mundial*; Avraham Milgram on Portugal, the consuls and Jewish refugees; Manuel Braga da Cruz, «As negociações da Concordata e do Acordo Missionário de 1940», *Análise Social* (1997); Timor 1941–45 literature (`[verify]` titles); 1945 opening (MUD, Norton de Matos) articles.
- **1936–45 — `[verify]`:** ambassadors' names; Timor expedition 1944–45; 1945 coup attempt; refugee/visa and HICEM numbers; Salazar 8 May 1945 speech text; 1945 election/amnesty dates; German wolfram tonnages; Azores landing date (8 vs 10 Oct 1943); 1940 Concordat ratification/publication dates.
- **1910–26 + 1908 — archives:** Arquivo Histórico Parlamentar and Diário do Governo/Diário da República, Torre do Tombo (governments, police, military), Arquivo Histórico Militar (CEP, revolts), Arquivo Histórico-Diplomático (Britain, WWI), Hemeroteca Municipal de Lisboa (press), Museu da Presidência, BNP «Do Regicídio à ascensão do Republicanismo».
- **1910–26 + 1908 — books to read:** A. H. de Oliveira Marques, *A Primeira República Portuguesa*; Fernando Rosas & Maria Fernanda Rollo (coord.), *História da Primeira República Portuguesa*; Rui Ramos on D. Carlos I and João Franco; Vasco Pulido Valente, *O Poder e o Povo*; António Costa Pinto (coord.) on the First Republic; Manuel Baiôa, «A Primeira República Portuguesa (1910–1926): partidos e sistema político», *Arbor*; António José Telo, *O Poder e a Guerra 1914–1918* and «A obra financeira de Salazar…», *Análise Social* (1994); 1914-1918-online (Sérgio Neto on Norton de Matos); Museu de Lisboa on the regicide; Parlamento.pt «1.ª República».
- **1910–26 + 1908 — `[verify]`:** 1908–09 election results; Pimenta de Castro and Sidónio constitutional decrees/suffrage; exact PM/president dates; Teixeira Gomes resignation; 1919 reform text; Funchal shelling date; African campaign chronology (Naulila, Quionga); «45 governos» counting method.
- **1976–86 and later — official sources:** Assembleia da República (legislatures, governments, Lei Constitucional 1/82), Diário da República, government programmes, CNE election results, Presidência da República, Fundação Mário Soares e Maria Barroso («A Europa Connosco»), Banco de Portugal/INE statistics, European Commission enlargement documents and Treaty of Accession (12 Jun 1985), IMF country reports, RTP Ensina (overview; credited outbound links only per D16).
- **1976–86 and later — books/articles to read:** Kenneth Maxwell, *The Making of Portuguese Democracy*; Rui Ramos et al., *História de Portugal*; Mário Soares memoirs / *Portugal: Que Revolução?*; António Barreto, *Política e Pensamento*; António Muñoz Sánchez on agrarian reform/counter-reform (HALAC 2023); António Themudo Barata, «O atribulado percurso da agricultura portuguesa…», *Revista Portuguesa de História* (2026); Nancy Bermeo on land reform; *Análise Social* articles on IMF adjustment, parties, retornados and EEC accession; Público/Expresso archives for chronology (`[verify]`).
- **1976–86 and later — `[verify]`:** exact list/number of governments 1976–86 and office dates (Pintasilgo takes office 1 vs 14 Aug 1979); 1980 Camarate inquiry findings; 1986 presidential dates/percentages; IMF loan amounts/conditionality; inflation/unemployment/retornado ranges; SNS 1979 law; 1982 revision details; decolonisation legal acts (e.g. the «24/20» order — confirm); later-decade events after 2015.

### Open questions for CEO / History Desk (recommendations in brackets)
1. **1936–45:** Salazar as sole protagonist for the whole arc with fictional household/aides (as 1961), and no Governor/Timor/consul seat in V1? [recommended yes]
2. **1910–26:** start as Teófilo Braga (Oct 1910) vs João Chagas (Sep 1911); ship the President of the Republic seat in V1 or later? [recommend Braga, President later]; approve the 1908 short scenario with D. Manuel II as protagonist and 3 endings? [yes]
3. **1976–86:** alignment succession through real PMs (player may return as Soares in 1983); include Camarate and the 1986 presidential in the main spine; PREC non-democratic endings as a flagged «Um 1976 diferente» start vs archive-only? [recommend succession + factual Camarate + flagged alternate start, no extra scenario in V1]
4. **Cross-era:** confirm fictional mastheads; seed canon (which endings feed forward); whether a standalone 1933 era remains closed; whether the 1986+ anthology begins only after 1976–86 V1 is accepted. [recommend as written]
