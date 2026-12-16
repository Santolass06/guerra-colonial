# 1961 · O Ano Horrível — Livros I–IV (1961–1968)

A narrative strategy game about the Portuguese Colonial War (1961–1974), built as **Suzerain meets Hearts of Iron**: you sit as Head of Government in Lisbon and live the war through scenes, budget, appointments, doctrine, operations and consequences. This repository holds **Books I–IV of the Lisbon seat**: Prologue + twenty-four quarterly turns, January 1961 – December 1968.

The final product vision (all seats, seeds, 1933/1936/1961/1974 eras) lives in `plan/product-bible.md`. This slice is the cheapest complete seat: **Head of Government in Lisbon**.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # typecheck + production build (dist/)
npm run preview    # serve dist/ on http://127.0.0.1:4173
npm test           # simulation core tests (Vitest)
npm run proof      # end-to-end Playwright proof -> proof/*.png + proof/summary.json
npm run check      # typecheck + lint (0 warnings) + tests + build
```

The proof script expects a Chromium binary: set `CHROME_PATH` or let it pick the cached Playwright Chromium.

## What is in the slice

- **Seat:** António de Oliveira Salazar, President of the Council (also Minister of Defence from April 1961), January 1961 – December 1968. History is the base; the player may diverge.
- **Structure:** prologue (Santa Maria hijacking) + 24 quarterly turns (4 months each): 1961 I–III ("O Ano Horrível"), 1962 I–III ("O Ano da Prova"), 1963 I–III ("O Ano da Guiné"), 1964 I–III ("O Ano dos Três Teatros"), 1965 I–III ("Orgulhosamente Sós"), 1966 I–III ("O Ano Longo"), 1967 I–III ("O Ano das Águas") and 1968 I–III ("A Cadeira Vazia").
- **65 authored scenes, played beat by beat (Suzerain-style):** dialogue blocks reveal on click, each speaker with a portrait; after choosing, a **"some days later" interlude** with the fictional chief of staff (Dr. Nuno de Vasconcelos) or private secretary (D. Helena de Sousa) precedes the consequence. Scenes: Santa Maria, Baixa do Cassange, the March 1961 UPA attacks, the Abrilada, the first troops, UNSC Resolution 163, Goa («Trinta e seis horas»), the year-end balance, the 1962 academic crisis and Caetano, the Labour Code and the settlers, Estudos Gerais/literacy, the war's force mix, the Palácio Foz reception, the Overseas Council, Moreira's dismissal — plus four consequence scenes tied to the requests and the cast: «Gente que vem de longe» (May 1961), «O que se semeou» (Nov 1961), «O que o Norte pede» (Mar 1962), «Notícias do Leste» (Aug 1962) and «O Natal de 1962» (Dec 1962) — where the people behind the requests come to the office, write letters or send word of what was granted or refused. Book II opens in 1963 with the Guinea front: «Tite» (23 Jan 1963), «A voz da África» (OAU, May 1963), «Não está para venda» (UNSC 180 and Salazar's 12 Aug 1963 broadcast, including the «acto solene e público» seed) and «Onze de Dezembro» (UNSC 183). Book III (1964–65) adds Tridente, «Comando unido em Bissau» (Schulz, May 1964), «Chai» (FRELIMO opens the third front, 25 Sep 1964), «Treze de Fevereiro» (Delgado's murder, 1965), «Orgulhosamente sós» (18 Feb 1965), «Águia» (Maconde plateau, 1965) and «Onze de Novembro» (Rhodesian UDI and UNSC 218). Book IV (1966–68) adds «Tchocué do Muangai» (UNITA, 1966), «Tropas da terra» (Africanisation and IT tax), «Resolução 226», «Os que partem» (emigration), «A Igreja dividida», «Sector F» and «As cheias» (1967), «Spínola em Bissau» and «A queda no Estoril» (1968) and «A Cadeira Vazia» (stroke, Tomás's choice, succession by alignment). Each quarter closes with a quiet **private-life scene** at the residence of São Bento (twenty-four in all, from «A casa de São Bento» to «O jornal de D. Emília»), with the fictional household — D. Emília Pais (housekeeper), Dr. Antero Guedes (old friend and doctor) and Sr. Joaquim Rebola (chauffeur) — reacting to the quarter's private choices.
- **Requests instead of envelopes (Pedidos do trimestre):** each quarter opens 2–7 concrete letters/dossiers from named people (7 in 1961 I, 2 in each later quarter; 53 requests in all — 1963–65 add the Governors of Guinea and Mozambique, Schulz, Silvino Silvério Marques, captain Mendes, Dr. Mbala, Franco Nogueira, D. Aida, the PIDE inspector Lobo and the fictional teacher D. Amélia Mucavele) — the Governor-General of Angola, the commander in Angola, a missionary, a teacher, a settler, a PIDE inspector, a conscript's mother, and others (7 in the first quarter; recurring fictional and real characters). For each request the player chooses to grant, grant in part, or refuse. Decisions cost money from the Treasury and bear fruit — or come back as grief — as delayed letters in the inbox one or two quarters later, and as scenes with the people affected (with conditional dialogue blocks reacting to the answers given). No abstract budget envelopes, no instant stat pop-ups.
- **Book IV (1966–68) and succession by alignment:** UNITA in the East, Africanisation + IT tax, UNSC 226, emigration, Church divided, Sector F/Tete, the 1967 floods, Spínola in Bissau (May 1968), the fall at Estoril (3 Aug), the stroke (16 Sep), Tomás's exoneration and nomination (26 Sep) and the successor taking office (27 Sep). `computeSuccessor` maps the record to one of four documented contenders: **Marcelo Caetano** (guerra/reform without Moreira), **Adriano Moreira** (strong reform record with Moreira kept/empowered), **Franco Nogueira** (punho) or **General Venâncio Deslandes** (golpe/military tutelage); the epilogue shows a full successor card with seeds for 1969–74.
- **Book III (1964–65):** second and third fronts active (Guiné and Moçambique theatre boards), eight operations including Tridente (1964) and Águia (1965), seven 1964–65 scenes, twelve new requests with delayed letters, six new private scenes, and 1965 epilogue families with seeds for 1966–74.
- **Guiné and Book II (1963):** second front opened at Tite (23 Jan 1963); Guinean theatre values on the briefing; two 1963 operations (river patrols in Guinea; aldeamentos in Angola); four 1963 scenes plus three private ones; six new requests with delayed letters; 1963 epilogue families (A Semente / A Obra Instalada / O Punho Fechado / A Cadeira Treme) with seeds for 1964–74.
- **Private life (A casa de São Bento):** a fictional household around the historically austere Salazar, flagged as fiction in the codex. Six private-life scenes (one per quarter) offer choices of rest, friendship, staff and solitude; two qualitative indicators, **Saúde** and **Casa**, are shown on a briefing card and in the epilogue. Neglecting rest can leave the President exhausted — a warning plus Authority −0.5 each quarter — while genuine vigour steadies his hand (Authority +0.3). The private layer never presents undocumented intimacy as history; any such content would be counterfactual and flagged (CEO decisions D12/D15).
- **War room (the rest):** set the contingent for Angola; split **100% of military effort across Exército / Força Aérea / Fuzileiros e Comandos** and **100% of doctrine across Mobilidade / Ocupação / Acção psicológica** (affinity coherence 60–126% effectiveness); authorise up to two historically grounded operations with troop/doctrine/branch requirements, costs and next-quarter effects (eleven operations across 1961–68, including river patrols and Tridente in Guinea, Northern aldeamentos, Águia in Mozambique, local recruitment in Angola and Sector F in Tete). Two additional theatre boards, **Guiné** (1963) and **Moçambique** (Sep 1964), have their own control, guerrilla, support and drift, shown on the briefing. A statistical three-theatre model (Angola active in this slice) resolves each quarter.
- **National meters:** Treasury reserves, Economy, Authority, Army, Opinion, International standing, Internal order. Coup risk is **hidden**: the briefing shows a qualitative "clima nos quartéis" line; warnings surface in reports and scenes.
- **Consequences:** quarterly report, human cost, press echoes, warnings, 4 epilogue families (A Semente / A Guerra Instalada / O Punho Fechado / A Cadeira Treme) composed from the player's flags, decision history.
- **Archive (fixed size, cross-linked):** 64 sourced entries on people, institutions, terms and events; clicking terms in scenes (Cotonang, UPA, FNLA, GRAE, MPLA, PAIGC, OIT, colunas e picadas, sanzalas, Fuzileiros, PIDE) opens the entry; entries link to each other; fiction flagged. Portraits: 8 freely licensed historical photographs (Salazar, Tomás, Moreira, Galvão, Delgado, Cabral, Neto, Holden Roberto) with photographer credit underneath; all other portraits are illustrations with no photographer credit (fictional characters marked). Place photographs: 2 freely licensed images in the Archive (Lisboa — Praça do Comércio e Baixa; Luanda — baía e cidade, 2015) with photographer credit and date label; entry-point links to further photos pending.
- **UX/accessibility:** pre-1990 Portuguese orthography enforced by `tests/orthography.test.ts`; PT-PT; explicit **Guardar** (toast), **Menu** (title screen with Continuar, confirmation before discarding a save), **Ajuda** ("Como ler o gabinete" legend of every meter, Angola numbers and the two text registers), **Definições** (text scale, reduce motion, mute/M, music/effects volume, reduced sound) reachable from the title screen; autosave; beat-by-beat dialogue; keyboard-only play; focus management, live region, focus-trapped modals; responsive down to 390px at 132% text.
- **Audio (v0, procedural):** generative score and UI sound synthesised live with Web Audio (no audio files, no dependencies): main motif («A Cifra da Governo»), per-phase cues with longer cycles and octave/rhythm variation, tension layer driven by coup risk, ducking under scenes/overlays, and paper/stamp/tick/boom effects. Production brief for recorded cues: `plan/sound-brief.md`.

Working title: **1961 · O Ano Horrível** (the game's final name is an open CEO decision, Q16).

## Architecture

```
src/
  sim/        headless deterministic simulation core
    types.ts  state, orders, effects, report types
    rng.ts    seeded RNG + hashing
    engine.ts scenes flow, effects, war model, budget, reports, endings flow
  content/era1961/   content pack ("era x seat")
    scenes.ts, briefings.ts, operations.ts, endings.ts, codex.ts
  ui/         React components + stylesheet
tests/sim.test.ts   10 tests: determinism, balance sanity, endings, save/load, validation
scripts/proof.mjs   Playwright end-to-end proof, screenshots into proof/
scripts/calibrate.ts war-model calibration harness (vite-node)
plan/         product bible, core loop, quality bar, decisions, lessons, context
research/     quality research, history dossiers, writing review
```

**Invariants:** `src/sim` never imports React/DOM; state is plain JSON (save/load = JSON round trip); turn resolution is deterministic for a given seed + orders; content is data + authored text, so new seats and eras plug into the same core.

## Status (v0.1 vertical slice)

- Simulation core: done for the slice, 31/31 tests passing across 7 suites (sim, balance, persist, orthography, audio, places/content, private life); balanced across 24 turns so that all four ending families remain reachable in random play (golpe ~10%, abertura ~46%, punho ~3%, guerra ~41%), historical-like play leaves a persistent insurgency, strong militarist play still pays heavily, neglect collapses control, and reform/hardline records reach distinct endings.
- UI: complete flow from start to epilogue, archive, settings, autosave; Playwright proof covers all 65 scenes and 24 turns, including the succession card.
- Not yet included: recorded music (procedural score v0 is in), portraits/illustrations, English localisation, other seats/eras, deep private-life/relationships layer (specified in `plan/real-people-and-relationships.md`), animated maps, full accessibility audit. See `plan/CONTEXT.md` for the next frontier.
