# Core-loop specification — Head of Government in Lisbon (v0)

Date: 2026-12-16. Owner: Studio Director / Game Design. Status: draft for CEO review; defines "core working".
Companion: plan/product-bible.md, plan/quality-bar.md, research/history/2026-12-16-dossier-v0.md.

## 1. The experience in one minute
You are the Head of Government of Portugal. Every four months the cabinet meets, the newspapers print, the reports arrive, and three theatres in Africa ask for men, escudos, equipment and decisions. You allocate, appoint, authorise, cut, tax, censor, negotiate and pray. Then the turn resolves: the war moves according to what you gave it and what you asked of it, the country reacts, and the world reacts. No single lever wins; every lever costs another. The game ends when your government falls, or when the Revolution ends it for you.

## 2. Time structure
- **One turn = four months** (three turns per year), following Suzerain's lesson that months are too tight for scenes and four months let the political world breathe.
- **1961–74 = 42 turns** (1961 through 1973 complete; 1974 ends in April with the revolution or your alternative endgame).
- **First slice: 1961–62 = 6 turns** plus a prologue (January 1961).
- Each turn has a **named chapter** (e.g., "1961 · O Ano Horrível", "1968 · A Cadeira Vazia", "1974 · Abril").
- Campaigns/operations inside a theatre can be ordered with a start season: the dry season (roughly May–September) and the rainy season matter, especially in Guiné and Angola.

## 3. Turn anatomy
1. **Opening briefing** — newspaper front pages (different papers, different biases), a confidential situation report ("Relatório reservado"), the cabinet agenda, the theatre boards and the meters from last turn.
2. **Scenes** — 1–3 authored dilemmas per turn: cabinet meetings, audiences, visits from governors/generals/foreign ambassadors, PIDE briefs, family/personal scenes (when the private layer exists), letters from soldiers.
3. **Decisions and allocations** — free allocation of the turn's budget, appointments, doctrine changes, operation authorisations, diplomatic moves, security/press decisions, reform packages.
4. **Resolution** — the simulation applies choices: budget, economy, manpower, three-theatre war model, events, reactions, coup checks.
5. **Report** — what happened in each theatre, casualties and incidents, news, international reactions; state of the country at the turn's end; triggers for the next chapter.

## 4. Meters (what the player reads and what the simulation uses)
### National
| Meter | What it measures | Visible as |
|---|---|---|
| Tesouro & Orçamento | Revenues, spending, deficit, reserves, military share | Escudo figures + balance |
| Economia | Growth, investment, emigration pressure, cost of living | Index + trend + notes |
| Segurança interna | PIDE capacity, censorship, opposition, strikes, student unrest | Posture + incidents |
| Autoridade do Governo | Support/acquiescence of Army, Church, business, middle class, colonists | Coalition map, not one number |
| Opinião & Moral | War weariness, draft resistance, families' mood, emigration | Index + newspaper headlines |
| Posição Internacional | UN/OAU hostility, NATO/UK/US patience, South Africa/Rhodesia, arms suppliers, Vatican | Relations + pressure |
| Risco de Golpe | Conspiracy in the officer corps, MFA cells, coup signal | Hidden index with visible symptoms |
| Capital político | Executive's ability to push appointments/reforms through | Budget of political actions |

### Theatres (Angola, Guiné, Moçambique), each
| Meter | Meaning |
|---|---|
| Presença/controlo do Estado | Share of territory and population effectively under administration |
| Força da guerrilha | Insurgent capacity: manpower, supply, sanctuaries, political implantation |
| Apoio da população | Support/compliance of local populations; fear; forced displacement |
| Meios atribuídos | Troops (metropolitan + locally recruited), equipment, air mobility, logistics |
| Comando | Commander, quality, loyalty, doctrine fit |
| Instabilidade | Incidents, attacks, casualties, tempo |

## 5. Levers
1. **Budget & economy:** allocate between Defence/Ultramar (theatres), development/public works, propaganda, PIDE, diplomacy; tax or borrow; reserves policy; arms purchases.
2. **Manpower:** annual contingents, specialised troops, local recruitment (African soldiers, militias), rotation length; education deferments.
3. **Appointments:** ministers (Defesa, Ultramar, Finanças, Negócios Estrangeiros, Interior…), governors, theatre commanders, military chiefs; dismissals as politics.
4. **Doctrine (per theatre):** search-and-destroy, cordon and population control, hearts-and-minds/aldeamentos, air mobility, special forces, border control, naval patrol, clandestine operations. Doctrine shapes the war model and political costs.
5. **Operations:** named historical operations plus custom ones. Examples: Operation Tridente / Grifo (Guiné), Nó Górdio (Moçambique), Mar Verde (Guiné-Conacri). Cost, prerequisites, secrecy, odds, backlash.
6. **Diplomacy:** UN strategy (legalism, counter-narrative, allies' vetoes), NATO and bilateral relations (UK, US, France, Germany, South Africa, Rhodesia, Brazil, Vatican, Spain), secret contacts, arms suppliers.
7. **Security & information:** PIDE powers, censorship posture, press briefings, propaganda campaigns, cultural/education policy.
8. **Politics & reform:** Assembléia Nacional and União Nacional management, labour/colonial reforms (e.g., Adriano Moreira's 1961–63 reforms), Caetano-era opening ("Primavera Marcelista"), referendum-like consultations, dealing with the President of the Republic.
9. **Private life & relationships (CEO decision D12):** the protagonist's own life (health, wealth, household, spouse/lovers/confidants — exclusive or concurrent; orientations hetero/homo/bi) and the private lives of ministers and key characters; consequences on story, private life and public perception (press, Church, rivals, PIDE, foreign intelligence, blackmail). Full model: plan/real-people-and-relationships.md. Explicitness pending Q15.
10. **Succession & real people (CEO decision D11):** the protagonist is a real person (Salazar in 1961) and may act differently; when the seat empties (stroke Sep 1968, death, resignation, coup, election), the successor is chosen by historical alignment with the player's record and the balance of forces. Alignment dossiers by History Desk.

## 6. Three-theatre war model (v0)
One shared model, theatre-level, resolved once per turn. No unit micro; numbers legible.
- **Guerrilla capacity** per theatre = f(international supply, sanctuaries/refugee flow, population support, political mobilisation, local recruitment, morale, history).
- **Government effort** = f(troops and their origin, equipment/air mobility, logistics, intelligence, commander quality, doctrine fit, population control, morale).
- **Resolution sketch (to be calibrated with batch simulations):**
  - Control delta and guerrilla strength delta from effort vs capacity, with diminishing returns and friction.
  - Casualties both sides; civilian casualties/displacement from doctrine and intensity.
  - Support delta from doctrine (hearts-and-minds vs coercion), incidents, and propaganda.
  - Random shocks from seeded RNG (ambushes, leaks, scandal, weather).
- **Outputs to national meters:** money spent, casualties, war weariness, emigration, UN/OAU reaction, coup risk via officer discontent (casualties, failed operations, purges, army's political power).
- **Target:** plausible historical distribution under historical-like play (1961–74 ends with April 1974); "no happy path" verified statistically (no path without serious costs).
- **Batch simulation tool:** run 10,000 campaigns with policy presets to tune outcomes before any playtest.

## 7. Events, scenes and history
- **Event types:** historical anchor events (fixed or conditional), dilemma scenes (authored), reactive events (generated from state, then written or templated), report/news items, operations cards.
- **Historical spine 1961–74:** Santa Maria (Jan 1961), Baixa de Cassanje and UPA attacks (Feb–Mar 1961), "Para Angola, rapidamente e em força" (Apr 1961), Botelho Moniz coup attempt (Apr 1961), Goa (Dec 1961), UN campaigns, Guiné insurgency (from Jan 1963), Moçambique (from Sep 1964), Delgado murder (Feb 1965), "Orgulhosamente sós" (Feb 1965), Rhodesia UDI (Nov 1965), Cheche disaster (1966), Salazar's stroke and Caetano (Sep 1968), Primavera Marcelista (1969–70), Mar Verde (Nov 1970), Nó Górdio (Jul–Aug 1970), UN/OAU pressure, Wiriyamu revelations (Jul 1973), oil shock (1973), MFA and Carnation Revolution (Apr 1974). (To be verified and expanded by History Desk.)
- **Divergence rules:** real events happen unless the player's earlier choices created the conditions to change them; changing them has a price; the game never rewards a path without cost.
- **Divergence map 1961–74 (CEO decisions D13–D14 — wide, HOI4-style, grounded in period debates):**
  - **Rule of grounding (D14):** historical branches are the heart and the best-researched layer. Every alternate branch has an **origin dossier** in period debates (who proposed it, when, with what arguments, what blocked it historically) and unlocks when the player shifts the same forces that blocked/enabled it (political capital, elite cohesion, Army loyalty, international cover, finances, press, credible interlocutors). Not rare by design: plausibly reachable. Seeds in research/history/2026-12-16-period-debates-alternate-paths.md.
  1. **Colapso histórico:** prolonged war → MFA → 25 Abril 1974 → descolonização (baseline attractor).
  2. **Autodeterminação e autonomia:** use the self-determination principle; hold consultations/plebiscites, negotiate with movements or organise moderate interlocutors; if it goes well, overseas provinces become **autonomous regions on the Azores/Madeira model** (statutes, regional assemblies, fiscal and administrative rules, citizenship and defence arrangements) or negotiate independence/free association. Requires political capital, control of the streets and the theatres, credible interlocutors on the other side, international guarantees. Costs: right-wing and settler backlash, coup risk, economic disruption.
  3. **Democratização do Estado Novo:** take the "Primavera Marcelista" seriously or open earlier — free elections, legal parties, freer press, trade unions, civilian control of the military, decolonisation by negotiation — to **prevent 25 April** by transforming the regime from within. Costs: PIDE/ultras, hardliners in the Army, revolution from below, foreign scepticism.
  4. **Endurecimento e vitória militar:** total counter-insurgency, more repression, breaking the MFA — possible "pacification" at enormous human, economic and international cost; a hollow, isolated survival.
  5. **Terceiro Império / federalismo lusófono:** rare reformist-imperial path — federal/Commonwealth structures with overseas representation and an economic-political union; the most demanding and ambiguous path.
  - Each branch has preconditions, decision chains and triggers; the simulation does not care which one the player wants — it cares what they built.
- **Succession rule:** when the protagonist exits (historical stroke Sep 1968, or earlier by choice/force), the simulation picks the real successor most aligned with the player's record and the balance of forces; the player continues as that successor (new portrait, new private life, same world). Historical default: Marcelo Caetano.
- **Scenario flags + state machine**; deterministic with seeds for tests; save file = state JSON + RNG seed + content version.

## 8. Fall, coup and endings
- **Coup risk:** driven by officer discontent (casualties, failed operations, purges, pay/promotions, political interference), war weariness, elite isolation, and the example of 1961 and 1974; visible symptoms in reports; countermeasures have costs.
- **End families (1961–74):** Carnation Revolution (April 1974, variations by path); autonomy/self-determination settlement (autonomous regions, free association, negotiated independence); democratisation from within (no 25 April; constituent election); authoritarian hardening and survival (rare, costly, repressive); military victory/pacification (extremely costly; still transforms Portugal); external upheaval; resignation or death in office. Each yields an epilogue and a seed state for later eras.
- **"No happy path" test:** every ending carries losses and public costs; the epilogue names what was won and what was spent.
- **Endings screen:** history timeline + final state of the three theatres, the economy, freedom, and the world's verdict/political compass (Suzerain-inspired).

## 9. Definition of "core working" (first milestone)
The core works when a player can, from a clean start:
1. Launch the 1961–62 slice and play 6 turns + prologue to an end state without dead ends or blocking bugs.
2. Read the four national meters, three theatre boards and a budget that visibly changes from their decisions.
3. Make budget, appointment, doctrine and operation decisions that change the theatre outcomes and the narrative scenes in later turns.
4. See consequences return in newspapers, reports and at least 3 reactive events.
5. Trigger at least 2 different end-of-slice outcomes based on choices (e.g., coup risk high vs low), with epilogue text.
6. Finish in about 1.5–2 hours; a new player explains what they are deciding within 15 minutes.
7. All strings in PT-PT with ids; deterministic sim tests + UI proof run green; PXI scorecard collected from the CEO's first playthrough.

## 10. Explicitly not in the first core
Governor/Officer/Movement seats; cross-playthrough seeds; other eras; private-life layer (should-have); codex (could be a thin glossary); English; achievements; animated map; voice.
