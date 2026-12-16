# Product Bible — v0 (working title)

Date: 2026-12-16. Owner: Studio Director. Status: draft for CEO approval. Companion docs: plan/quality-bar.md, plan/core-loop.md, plan/decisions.md, research/history/2026-12-16-dossier-v0.md.

## 1. Logline
**EN:** 1961. You take over the Government of Portugal at the exact moment three wars ignite in Africa. The budget never covers everything, the allies only watch, and every month of war forces a choice between what is lost in Lisbon and what is lost in the Overseas Provinces. A game of political strategy and war-room decisions — Suzerain meets Hearts of Iron — about the Portuguese Colonial War.

**PT-PT:** 1961. Assumes o Governo de Portugal no momento exato em que três guerras se acendem em África. O orçamento nunca chega para tudo, os aliados só olham, e cada mês de guerra obriga a escolher entre o que se perde em Lisboa e o que se perde no Ultramar. Um jogo de estratégia política e mesa de guerra — Suzerain encontra Hearts of Iron — sobre a Guerra Colonial Portuguesa.

## 2. Vision
A single-player, single-seat-at-a-time narrative strategy game where the player lives the Portuguese Colonial War **from a seat of power**: first the Head of Government in Lisbon (1961–74), later — in the final product — a Governor of a theatre, an officer on the ground, and the leadership of a liberation movement on the other side of the same war.

The game is not a map-painting wargame and not a visual novel. It is a **machine of consequences**: a readable, beautiful, text-rich political drama wrapped around a serious statistical model of three counter-insurgency theatres, driven by hard trade-offs in budget, manpower, doctrine, diplomacy, opinion and the loyalty of the Armed Forces.

## 3. Audience and positioning
- **For** people who love Suzerain's written depth and moral weight and HOI4's planning, resourcing, alternate history and multi-era structure — and who want to study the Colonial War from the inside, on both sides.
- **Positioning:** the first game that treats the Portuguese Colonial War with Suzerain-grade narrative seriousness and a legible strategic layer. HOI4 owns WWII division combat; nothing owns this.
- **Platform:** PC first, browser-dev first, Tauri desktop wrapper later. PT-PT at launch; English later without rewriting (all strings id-keyed).
- **Session shape:** deep single-player sessions of 1–2 hours; vertical slice 1961–62 about 1.5–2 hours; full 1961–74 era about 10–14 hours.

## 4. Pillars
1. **The buck stops with you.** You hold a seat, not a god-view. You decide what your seat actually controls; everything else is done by named people who obey, drag their feet, report, or plot. Every major path has real costs — there is no happy path.
2. **Both sides, seriously.** The Portuguese state, its Armed Forces and its institutions, and the liberation movements (PAIGC, MPLA, FNLA, UNITA, FRELIMO) are authored with equal rigour, their own logic and their own internal conflicts. Operations, commanders and political personalities on both sides are first-class content.
3. **Rigorous history at the heart; plausible divergence by deduction.** The historical branches are the best-researched base — chronology, institutions, people and numbers from the record. Alternate branches are **deduced from what was actually debated in the period** (self-determination with black and white citizens integrating equally; reforms that did not happen — literacy, access to services, labour and land rights, autonomy statutes, federalism, democratisation) and are **plausibly reachable, not rare by design**: they unlock when the player shifts the same forces that blocked or enabled them historically. Every divergence is paid for by earlier choices, never by breaking the rules of the world.
4. **A war-room you can read.** Plan, equip, allocate, set doctrine, appoint commanders, authorise operations. Theatres resolve statistically and report back; no battalion micro. Numbers are visible and honest.
5. **A living world that answers back.** Newspapers, confidential reports, the UN, allies and rivals, the Church, the Army, the streets, the families. Consequences arrive late and in public.
6. **Beauty, rhythm and thoughtfulness.** Suzerain-grade interface, portraits and restrained motion; intriguing, relaxing, thoughtful music; writing that breathes. Accessibility and fluency are part of quality, not extras.

## 5. What we take — and refuse — from our references
| Reference | We take | We refuse |
|---|---|---|
| Suzerain | Cabinet and character scenes; budget as moral engine; newspapers, confidential reports, codex; scenes over calendar months (4-month turns); long-delayed consequences; endings that judge without moralising | Fictional-country freedom (ours is real history); pure text wall with no strategic model of our own |
| HOI4 | Seat/era selection; resourcing and planning; theatre boards and counters; deep alt-history depth; the pleasure of reading a whole world; the "build the country" joy | Division micro, map painting, WWII-scale combat engine, "every country a sandbox" |
| Historical study (CEO's pleasure) | Operations (Mar Verde, Nó Górdio, Tridente, Grifo…), personalities on both sides, institutions, numbers, both sides' logic | Glorification or whitewashing; caricature of either side |

## 6. Seats and eras (final product)
### Seats (all in the vault; first build = only Lisbon)
1. **Head of Government — Lisbon** (first build): cabinet, budget, censorship/PIDE, Assembly, diplomacy, strategic direction of the three theatres via governors/commanders; coup risk; 1961–74.
2. **Governor of a theatre** (Angola, Guiné or Moçambique): own budget, local population relations, infrastructure, local decisions, operational levers; the war simulated statistically from decisions and resources; align with historical, alternate, or seeded central government; can rise to Head of Government.
3. **Officer on the ground**: company/platoon decisions, direct control of missions, morale, career, MFA in 1974.
4. **Liberation movement leadership** (PAIGC, MPLA, FRELIMO, others): political mobilisation, sanctuaries, external support, international diplomacy, liberated zones, guerrilla strategy.

Cross-playthrough **seeds** (state seeded by previous playthrough's ending) come after the first release.

### Real people, succession and private lives (CEO decisions D11–D12)
- The player assumes a **real historical person** — in 1961, António de Oliveira Salazar — and may act differently from him. History sets the starting situation and plausible reactions, not a cage.
- **Succession by alignment:** when the protagonist leaves the seat (stroke, death, resignation, coup, election), the successor is the real figure historically most aligned with the player's record and the balance of forces — the historical successor (Caetano in 1968) by default, other real figures if the player changed the balance. History Desk builds alignment dossiers.
- **Private lives:** the protagonist and the ministers/characters can have interpersonal relationships — heterosexual, homosexual or bisexual; exclusive or concurrent — with impacts on the story, on private life and on public perception. Undocumented private-life content about real people is flagged as fiction in the codex. Design note: plan/real-people-and-relationships.md.

### Eras (final product; "history runs its course until the moment we choose to control it")
- **1933 — Estado Novo**: mould the regime.
- **1936 — WWII**: decide Portugal's behaviour (neutrality, Azores, wolfram, Timor, refugees, or entry).
- **1961 — Colonial War** (first build): three fronts, isolation, revolution.
- **1974 — Democracy**: build the new Portugal.

Each era is a data content pack over one shared simulation core. History before the chosen start is a plausible default; chained eras optional.

## 7. Editorial stance and tone
- **Rigour is the moral stance.** No invented numbers where sources exist; every historical claim sourced; fictional/divergent items flagged.
- **No whitewashing, no caricature.** Salazar's Portugal is shown as it was — censorship, PIDE, colonial hierarchy, forced labour, massacres, and also its internal disagreements and its people. The liberation movements are shown as political actors with strategy, support and internal rivalries.
- **Play is not endorsement.** Playing the government or a movement does not mean agreeing with it.
- **Violence has weight, not spectacle.** Atrocities and casualties are represented through consequences, testimony and documents; never as score multipliers or gore.
- **Voice:** PT-PT, restrained, concrete, period-inflected without archaism; dry humour allowed where the record allows it. Documents (newspapers, reports, telegrams) carry their own typographic identities.
- **Music:** intriguing, relaxing, thoughtful — a thinking man's soundtrack; adaptive between office, war-room, press and crisis.

## 8. First release scope — Lisbon seat, 1961–74
- **Must:** quarterly (4-month) turns, 3 per year; full 1961–74 arc; three theatres with a statistical war model; budget/economy; cabinet and appointments; doctrine and operations; diplomacy (UN, NATO, UK, US, South Africa/Rhodesia, arms suppliers, Vatican); PIDE/censorship/press; Assembly and regime politics; coup risk; real protagonist (Salazar) and alignment-based succession; historical event spine 1961–74; the wide-divergence branch families (autonomy/self-determination, democratisation, historical collapse, hardening); private-life and relationship layer for protagonist and cabinet; multiple endings; save/load; PT-PT; settings, accessibility basics; Suzerain-style presentation and original score.
- **Should:** codex with fiction/history flags; newspaper archive; difficulty modes; batch-simulation tooling for balance; deeper concurrent-relationship storylines.
- **Nice:** seeds export, achievements, English localisation, other seats' teasers, animated theatre maps.
- **Out (for v1):** other seats, cross-playthrough seeds, other eras, multiplayer.

## 9. Vertical slice 1961–62 (first hands-on)
Prologue: the Santa Maria hijacking (Jan 1961) and the first cabinet. Six turns (Jan–Apr, May–Aug, Sep–Dec 1961; same for 1962) covering: Baixa de Cassanje and the UPA attacks in Angola (Feb–Mar 1961), "Para Angola, rapidamente e em força", the Botelho Moniz coup attempt, the Goa annexation (Dec 1961), the first UN battles, the 1962 budget and the first strategic choices. Near-final quality in every layer (quality-bar gate G2).

## 10. Quality and process
- Quality bar: plan/quality-bar.md (layers with evidence, degree of done, gates, PXI scorecard, accessibility minimums, historical rigour standard).
- Core spec: plan/core-loop.md. History dossier: research/history/2026-12-16-dossier-v0.md (History Desk to deepen with academic sources).
- Departments: History Desk, Writing Room, Game Design, Art & Interface, Sound & Atmosphere, Engineering, QA & Playtest. Decisions in plan/decisions.md; lessons in plan/lessons.md.

## 11. Risks and counters
| Risk | Counter |
|---|---|
| Scope explosion (4 seats × 4 eras) | Final-vision vault + one seat/one era first; era packs and seats as configurations of one core |
| History shallow or biased | History Desk dossier with sources; both-sides review; fact-check pass per batch |
| War model becomes a spreadsheet | Legible inputs/outputs, reports, scenes and consequences; batch-sim tuned; PXI playtests |
| UI too dense to read | Suzerain-inspired information hierarchy; accessibility minimums from day 1; playtest every slice |
| Tone drift into propaganda or lecture | Editorial stance enforced in review; play is not endorsement; no moralising narrator |
| Solo/AI bandwidth | One vertical slice at a time; DD scale on tickets; gates as checkpoints |

## 12. Decisions for the CEO
- **Q12 — answered (D11, D12):** real historical protagonist (Salazar in 1961), player may diverge; successors by historical alignment; ministers/characters with private lives and relationships (hetero/homo/bi; exclusive/concurrent).
- **Q13 — answered (D13):** wide divergence — self-determination and autonomous regions (Azores/Madeira model), democratisation of the Estado Novo and preventing 25 April, alongside the historical collapse.
- **Q14 — answered (D14):** historical branches are the heart and the best-researched layer; alternate branches are deduced from period debates and are plausibly reachable, not rare by design. Research note: research/history/2026-12-16-period-debates-alternate-paths.md.
- **Q15 — answered (D15):** Suzerain+ intimacy with a very small touch of candid adult prose.
- **Q16 (later):** game name — shortlist to be brought after the core is playable.
