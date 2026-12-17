# Guided mode ("História original") — history audit and canonical policy

**Date:** 2026-12-17. **Owner:** History Desk + Game Design subagent. **Scope:** `src/content/guided.ts` only (data/policy; export names and `GuidedTurnOrders` shape unchanged) plus this report. **Not edited:** engine, scenes, requests, tests, proof, docs. **Not committed.** **Not run:** full proof/check (per brief).

**Sources read:** `plan/CONTEXT.md`, `plan/agent-playbook.md` §3, `plan/teatro-de-operacoes.md`; `research/history/2026-12-16-dossier-v1-1961-1962.md`, `2026-12-16-dossier-v2-1963-1974.md`, `2026-12-16-dossier-prec-1974-1976.md`, `2026-12-17-prec-verification-pass.md`, `2026-12-16-operations-dossier.md`, `2026-12-16-personalities-both-sides.md`; `src/content/era1961/{scenes,requests,briefings,operations,endings,altEvents}.ts`, `src/content/era1974/{scenes,requests,briefings,endings,altEvents,sentiments}.ts`, `src/content/era1961/theatre/*`, `src/sim/{engine,theatre,types}.ts`; `research/qa/2026-12-16-game-tester-report.md`; `scripts/proof.mjs`; `tests/guided.test.ts`.

**Method.** Every one of the 81 scripted scenes was read with its choices and outcomes, and every one of the 75 requests/or 10 conditional guessed requests was checked against the options and the dossier record. Corrections were limited to choices whose baseline was contradicted by the documented historical route, or for fictional/composite items to the most plausible canonical option consistent with the Estado Novo's record. PREC scene/request picks were checked against the brief's historical list and the PREC dossier.

---

## 1. Scene-choice audit (81 scenes)

**26 corrected; 55 kept** (24 private scenes, 10 PREC scenes, 21 public scenes verified/kept).

### 1.1 Corrections

| Scene id | Title / context | Old → new | Reason / source |
|---|---|---|---|
| `t0_cassanje` | Baixa do Cassange, Jan 1961 | `inspeccao` → `esmagar` | The revolt (from 4 Jan 1961) was met with administrative/military columns and air support from late Jan/4 Feb; death toll estimates run from a few hundred to 20,000. Suspending forced cotton and sending an inspection was not the government's response; obligatory cotton was ended later by Decreto 43 639 (2 May 1961) and the Aug 1961 cotton reorganisation. Dossier v1 §1.1, FC-12, FC-02. |
| `t1_onu` | UNSC Res. 163, 9 Jun 1961 | `dialogo` → `rejeitar` | Portugal refused to report under Art. 73 and contested UN competence/the unitarist thesis; it did not invite a UN visit or accept talks in 1961. Scene's own document says Portugal refuses information/contests competence. Dossier v1 FC-19, §1.1. |
| `t2_goa` | Goa, 18–19 Dec 1961 | `poupar` → `resistir` | Salazar's 14 Dec telegrama-rádio 816/A ordered resistance to the end ("soldados e marinheiros vitoriosos ou mortos"); Vassalo e Silva surrendered on 19 Dec, was tried/expelled; 3,000–4,500 POWs. Authorising him to spare lives is counterfactual. Dossier v1 §1.1, D4, FC-20. |
| `t2_balanco` | Year-end 1961 address (fictional/composite) | `franqueza` → `firmeza` | No documented frank admission of a long war/reform programme by Salazar at end-1961; his public register was firm/optimistic, and the 3 Jan 1962 speech after Goa was defiant. Kept as canonical-plausibility choice for a fictional address. |
| `t3_estudantes` | Cidade Universitária, 24 Mar 1962 | `recuar` → `reprimir` | Police occupied the university; the Government first allowed 7–8 Apr celebrations, re-banned on 5 Apr and Caetano resigned as rector that day; luto académico and May hunger strike/detentions followed. Backing down and keeping Caetano is counterfactual. Dossier v1 FC-08/09/21/22, §1.1. |
| `t4_estudos` | Decreto-Lei 44 530, 21 Aug 1962 | `alfabetizar` → `elites` | The historical decree created the Estudos Gerais Universitários in Angola and Mozambique (classes from 1963); a large primary-school/literacy plan was not attached. `adiar` (no decree) is also counterfactual. Dossier v1 FC-28, D9. |
| `t5_conselho` | Conselho Ultramarino plenary, Oct 1962 | `autonomia` → `unitarismo` | The October plenary was a failure for Moreira's autonomy line; unitarist/integrationist theses won, and Lei 2 119 (24 Jun 1963) gave administrative/financial decentralisation and consultative bodies but no political autonomy (statutes 22 Nov 1963). Moreira was dismissed 4 Dec 1962. Dossier v1 FC-11, §4.3; dossier v2 §1.1. |
| `t5_moreira` | Moreira's dismissal, 4 Dec 1962 | `manter` → `demitir` | Moreira left Ultramar in the 4 Dec 1962 reshuffle (Decreto 44 753) after the October plenary defeat; Salazar also left Defence and changed Army/Education/Economy/Health. Dossier v1 D11, FC-11, FC-33. |
| `t7_oua` | OAU / UNSC Res. 180, 1963 | `contactos` → `contra_ofensiva` | Historical Lisbon rejected UN/OAU mediation and relied on bilateral diplomacy with London, Washington, Paris and the Vatican (Franco Nogueira's travels/memoranda, no new ally). Accepting discreet contacts with moderate African states is an alternate-path seed. Dossier v2 §1.1, §5.3. |
| `t7_declaracao` | Salazar declaration, 12 Aug 1963 | `consulta` → `firmeza` | The declaration contained the "acto solene e público" phrase, but nothing came of it; the regime never held a free consultation. Taking it seriously as a promised national consultation is counterfactual. Dossier v2 §1.1, §5.1. |
| `t8_resolucao_183` | UNSC Res. 183, 11 Dec 1963 | `amnistia` → `recusar` | Lisbon did not grant the amnesty requested as proof of good faith; it rejected UNSC competence/the resolution and maintained sovereignty (no political prisoners in its official line). Amnesty is counterfactual; `recusar` matches the regime's UN policy. Dossier v2 §1.1 (Res. 183). |
| `t11_chai` | FRELIMO opens Mozambique, 25 Sep 1964 | `dialogo` → `reforcar` | Portugal sent reinforcements/engineers and opened roads to the Maconde plateau; it did not offer a development plan and a channel to FRELIMO in Sept 1964. Dossier v2 §1.2, §1.3; request `req_almeida_norte` context. |
| `t12_delgado` | Delgado murder, 13 Feb 1965 | `inquerito` → `silencio` | Delgado and Arajaryr Campos were murdered by a PIDE squad near Olivença; the regime imposed silence/censorship, the PIDE denied involvement and no genuine inquiry followed. Opening an inquiry and letting the press report is counterfactual. Dossier v2 §1.3; personalities §12 (Delgado), §11 (Silva Pais). |
| `t12_orgulhosamente` | "Orgulhosamente sós", 18 Feb 1965 | `abertura` → `reformar` | Portugal did not open a door to a political solution. The documented follow-up to the speech was the March/June 1965 reshuffle (Silva Cunha to Ultramar, Correia de Oliveira to Economy, Ulisses Cortês to Finance in June) and continued hardline; the `reformar` outcome records exactly that reshuffle. Dossier v2 §1.3. |
| `t13_aguia` | Operação Águia, Aug–Sep 1965 | `aldeamentos` → `continuar` | Águia ran sweep/"nomadisation" phases (Branca, Amarela, d'Ouro, Vermelha) until 6 Sep; FRELIMO avoided pitched battle and kept the population, and by the end most of the plateau population was beyond Portuguese control. Suspending sweeps to fix schools/health is counterfactual; `continuar` matches the documented outcome. Dossier v2 §1.3, §4.2. |
| `t14_udi` | Rhodesian UDI, 11 Nov 1965 | `aderir` → `recusar_sancoes` | Lisbon refused to join UK sanctions/Beira patrol, kept the Mozambique corridor and moved closer to Salisbury/Pretoria; UNSC Res. 218 followed on 23 Nov. Joining sanctions is the opposite of the documented policy. Dossier v2 §1.3. |
| `t15_unita` | UNITA founded, Mar 1966 | `reforcar_leste` → `ignorar` | UNITA was initially dismissed/treated as bandits; no early channel or Lisbon-directed East reinforcement followed in 1966 (the de facto arrangement/Operation Madeira came only in 1971–73). Dossier v2 §1.4, §1.8. |
| `t17_226` | UNSC Res. 226, 14 Oct 1966 | `gesto` → `aliados` | Portugal made no humanitarian gesture or substantive reply to Res. 226; it maintained bilateral diplomacy with London/Washington/Paris and treated UNSC resolutions as without competence ("sem resposta formal, como tantas outras"). The `aliados` outcome is the documented diplomatic practice. Dossier v2 §1.4. |
| `t19_igreja` | Church divided, 1967 | `dialogo` → `missoes` | The Estado Novo's Church alliance held until 1974: the state financed Catholic missions/schools/hospitals and relied on the hierarchy; opening a rights-based channel to critical missionaries is counterfactual. (`vigiar` — PIDE/DGS surveillance/expulsions — is also documented; `missoes` matches the policy of preserving the Church alliance and is the canonical civil-religious route.) Dossier v2 §5.5; personalities (Church, Silva Pais). |
| `t20_tete` | Sector F, Oct 1967 | `dialogo` → `sector_f` | The joint Ultramar/Defence dispatch created Sector F in Tete with its own staff, engineers and garrisons along the Zambezi/Cahora Bassa; "development only" is counterfactual. Dossier v2 §1.4, §1.6. |
| `t20_cheias` | Lisbon floods, 25–26 Nov 1967 | `brigadas` → `censura` | Students ran relief brigades and were then harassed by the regime; the official death toll (462, possibly up to ~700) understated losses and information was controlled. Supporting the brigades and ordering the PIDE not to arrest is counterfactual. Dossier v2 §1.4, S7. |
| `t22_queda` | Salazar's fall, 3 Aug 1968 | `delegar` → `sigilo` | Salazar fell from a deck chair at the Estoril on 3 Aug; he seemed only shaken and continued to receive visitors and work while official secrecy about his condition began (stroke 16 Sep, surgery 7 Sep). Retreating and delegating dispatches is counterfactual. Dossier v2 §1.5, §6.1. |
| `t26_lei_3_71` | Lei 3/71, 16 Aug 1971 | `autonomia_real` → `letra_morta` | Lei 3/71 introduced the formula "autonomia progressiva das províncias ultramarinas" and rejected every Ala Liberal proposal; it remained centralist with no transfer of real power (a propaganda formula). Taking it seriously with elected councils/negotiation is counterfactual. Dossier v2 §1.8, §5.1. |
| `t27_senghor` | Senghor Plan, 1972 | `negociar` → `recusar` | Caetano rejected the Cap Skiring plan (Observações of 30 May 1972) and ordered contacts stopped ("Prefiro um desastre militar na Guiné a negociar seja com quem for", 1973). Negotiating is counterfactual. Dossier v2 §1.9, §5.3. |
| `t28_cerco` | 1973: Wiriyamu / DL 353/73 | `reformar_carreira` → `negar` | Lisbon publicly denied Wiriyamu as a foreign campaign/calumny and never announced a public inquiry; the option's "inquérito anunciado em voz alta" is counterfactual. The documented softening/suspension of DL 353/73 (DL 409/73, 20 Aug; suspended 12 Oct 1973) is carried by request `req_mendes_1973: rever`, avoiding the bundle's counterfactual inquiry. Dossier v2 §1.9, §1.10, §4.10, §5.4. |
| `t29_abril` | 25 April 1974 | `acordo` → `entrega` | The MFA coup ("Operação Fim de Regime") overthrew the Estado Novo; Caetano surrendered at the Carmo; the Junta took power, Lei 7/74 opened self-determination, and Argel/Lusaka negotiated with PAIGC/FRELIMO. A negotiated government–movements agreement in April 1974 is counterfactual. Dossier v2 §1.11, §1.12. |

### 1.2 PREC turns 30–34 (kept as briefed historical moderate path)

All 10 PREC scene picks were verified and kept: `p30_junta: governo_moderado`; `p30_majoria_silencio: compromisso_belém` (Spínola dismissed 30 Sep, Costa Gomes president); `p31_onze_marco: moderar_11_marco`; `p31_pacto_eleicoes: pacto_eleicoes` (MFA–Parties Pact 11 Apr and Constituent Assembly 25 Apr 1975); `p32_constituinte: respeitar_urnas`; `p32_descolonizacao: integrar`; `p33_verao_quente: defender_legalidade`; `p33_25_novembro: nove_vitoria` (Grupo dos Nove/Eanes defeat radical-left coup); `p34_constituicao: constituicao_compromisso`; `p34_eleicoes_1976: eleicoes_1976`. All 10 PREC request picks kept: `incluir`, `negociar`, `limitar`, `moderar`, `governar_ps`, `acolher`, `legalidade`, `pacto_norte`, `compromisso`, `eleicoes`.

**PREC caveats (content/engine, not changed here):**
- Historical I Provisional Government (Palma Carlos, 16 May–17 Jul 1974) **did include PCP ministers** (Álvaro Cunhal, minister without portfolio; Avelino Gonçalves, Labour) alongside PS, PPD, MDP and independents under Spínola's presidency. The scene option `governo_moderado` is labelled "sem o PCP, com Spínola e as direitas" — a simplification. Per the brief's canonical "Junta/moderate path", `governo_moderado` is kept; request `req_prec_pcp: incluir` is kept because it matches the documented record (Cunhal/Avelino Gonçalves). Recommend a future scene-text fix to remove the contradiction.
- Likewise the 11 March 1975 scene's `moderar_11_marco` (moderate branch) compresses the historical bank nationalisation (DL 132-A/75, 14 Mar) and Council of the Revolution (Lei 5/75); the historical moderate route is kept as briefed, with `req_prec_economia: moderar` matching.

---

## 2. Request-answer audit (75 requests)

**19 corrected; 56 kept** (including all 10 PREC requests). Every request in `REQUESTS` has a valid option id; all 10 previously guessed conditional picks were checked and remain/extend valid option ids.

### 2.1 Corrections

| Request id | Turn | Old → new | Reason / source |
|---|---|---|---|
| `req_helicopteros` | 0 | `parcial` → `sim` | Full air-mobility grant: Portugal did invest in transport aircraft/helicopters for Angola (evacuation, air support, opening air strips); `sim` outcome ("primeiros helicópteros", wounded to Luanda in two hours) matches the historical air effort. Dossier v1 §3, dossier v2 §1.6/§4. |
| `req_deslandes_2` | 4 | `parcial` → `sim` (**was guessed**) | Full roads/trucks grant to open the East: the historical government prioritised roads/transport to reach the East before the movements; `sim` outcome matches. Dossier v2 §1.4/§1.6. |
| `req_milicias` | 0 | `nao` → `parcial` | 1961 saw tolerated/armed settler militia activity and reprisals (white militia violence in Luanda; 1961 militias in Angola); flat refusal to arm settlers is less consistent than partial arms/munitions. `parcial` outcome keeps plausible strings/risks without the ONU "selvagens" extreme. Dossier v1 §1.1; personalities (Jardim, 1961 militias). |
| `req_pide` | 0 | `nao` → `parcial` | PIDE was reorganised for the overseas war (DL 43 582, 4 Apr 1961; Silva Pais from 6 Apr 1962) and expanded its informer networks; partial funding of a Luanda network is the canonical plausible grant. Dossier v1 §1.1, §4.4, S41. |
| `req_cartas_natal` | 5 | `sim` → `nao` (**was guessed**) | The Estado Novo maintained prior censorship of mail, including soldiers'/families' correspondence; permitting uncensored Christmas letters is counterfactual. `nao` outcome keeps censorship. Dossier v1/v2 (censorship state; PIDE). |
| `req_nogueira_183` | 8 | `amnistia` → `recusar` | Paired with `t8_resolucao_183`: Lisbon rejected Res. 183 and did not grant an amnesty; `recusar` keeps the diplomatic record. Dossier v2 §1.1. |
| `req_aida_nomes` | 8 | `sim` → `nao` | The regime censored casualty figures and rarely published named lists; mandating Christmas lists of the dead is counterfactual. `nao` outcome ("a censura não publica baixas") matches the record. Dossier v1/v2 (censorship; war casualties). |
| `req_mbala_livros` | 9 | `parcial` → `sim` | Full grant for books/notebooks for the Malanje teacher-training course (30k): plausible canonical funding of teacher training/education under the Moreira/Caetano record; also sets the reform flag `req_professores_1964`. Dossier v2 §3.6 (education expansion). |
| `req_lobo_delgado` | 12 | `nao` → `parcial` | After the Delgado murder the PIDE had foreign agents/informants in Paris/Madrid/Rio; partial funding of a foreign network is canonical plausible. Dossier v2 §1.3; personalities §11 (Silva Pais), §12 (Delgado). |
| `req_amelia_escola` | 13 | `parcial` → `sim` | Full grant to reopen the Chai school with roof/books/second teacher (35k); plausible canonical education funding in Mozambique and sets `req_escolas_1965`. Dossier v2 §3.6. |
| `req_nogueira_udi` | 14 | `sancoes` → `recusar` | Paired with `t14_udi`: Portugal refused Rhodesian sanctions/Beira patrol and kept the Mozambique corridor; `recusar` outcome matches. Dossier v2 §1.3. |
| `req_aida_desertores` | 16 | `amnistia` → `rigor` | No amnesty: the Estado Novo persecuted faltosos/refratários (~202,000 + ~20,000) and deserters (~9,000) over 1961–74; "amnistiar e abrir emigração legal" is counterfactual. Dossier v2 §3.4, §5.5. |
| `req_nogueira_226` | 17 | `gesto` → `aliados` | Paired with `t17_226`: no humanitarian gesture to the UN; continued bilateral diplomacy and no formal reply to Res. 226 ("sem resposta formal, como tantas outras"). Dossier v2 §1.4. |
| `req_lobo_mocambique` | 19 | `nao` → `parcial` | PIDE/DGS had delegations and informers in Mozambique/Cabo Delgado; partial network funding is canonical plausible. Personalities §11 (Silva Pais: delegations in Luanda, Bissau, Lourenço Marques; infiltrators in movements). |
| `req_nogueira_1968` | 23 | `abertura` → `recusar` | Caetano's 1969 overseas line was continuity/refusal of negotiation with the movements (the domestic "Primavera" is separate, `t24_primavera: abertura`); opening a negotiated-settlement door in 1969 is counterfactual. Dossier v2 §1.8–1.9, §5.2–5.3; personalities (Caetano). |
| `req_amelia_1967` | 19 | `parcial` → `sim` | Full grant for a second teacher and materials in Chai (30k); plausible canonical and sets `req_professora_chai`. Dossier v2 §3.6. |
| `req_aida_1971` | 26 | `servico_civico` → `rigor` | The Estado Novo did not create civic service for conscientious objectors; refratários were imprisoned/persecuted. `rigor` ("manter a prisão") matches the record. Dossier v2 §3.4, §5.5. |
| `req_lobo_1971` | 26 | `nao` → `parcial` | PIDE/DGS surveilled universities, students and bank workers (wiretaps, informers, 1971–73 crisis); partial informer funding is canonical plausible. Personalities §11; dossier v2 §1.8, §5.2. |
| `req_senghor_1972` | 27 | `negociar` → `recusar` | Paired with `t27_senghor`: Caetano rejected the Cap Skiring plan on 30 May 1972 and ordered contacts stopped. Dossier v2 §1.9, §5.3. |

### 2.2 The 10 previously guessed conditional picks (all valid option ids)

| Request | Previous guess | Audited value | Note |
|---|---|---|---|
| `req_guias` | `sim` | `sim` | Guides/African soldiers recruited for columns; plausible canonical. |
| `req_refugiados` | `sim` | `sim` | Relief for displaced northern populations; plausible canonical. |
| `req_deslandes_saude` | `parcial` | `parcial` | Partial medical posts/schools; plausible canonical. |
| `req_mbala_2` | `sim` | `sim` | Books/lanterns for Malanje schools; plausible canonical. |
| `req_colonos_estradas` | `parcial` | `parcial` | Partial bridge/road repairs in Uíge; plausible canonical. |
| `req_aida_2` | `sim` | `sim` | Public address on soldiers/families; plausible canonical. |
| `req_deslandes_2` | `parcial` | **`sim`** | Revised: full East roads/trucks grant matches the historical priority and supports the East trajectory. |
| `req_padre_2` | `sim` | `sim` | Infirmary/nurses' school in Uíge; plausible canonical. |
| `req_final_deslandes` | `parcial` | `parcial` | Partial winter supplies/evacuation for the East; plausible canonical. |
| `req_cartas_natal` | `sim` | **`nao`** | Revised: censorship maintained over Christmas mail is the historical Estado Novo practice. |

### 2.3 Fictional/composite scenes and private-life items kept as canonical

- **All 24 private-life scenes kept unchanged** (`priv_t0`–`priv_t23`): `cozinha`, `caminhada`, `falar_goa`, `semana`, `despedida`, `ceia`, `jantar` (t6/t9/t15/t18/t21), `ouvir`, `mesa` (t8/t11/t14/t17/t20), `visitar` (t10/t12), `fundao` (t13/t16), `descanso` (t19), `exame` (t22), `ficcao` (t23). These are declared fiction; the kept options are the most plausible canonical domestic choices (Salazar's documented austerity, privacy, Coimbra/Fundão friendships and the fictional São Bento household).
- **Public fictional/composite scenes kept as canonical:** `p_santa_maria: silencio` (official low-profile/censorship handling of the hijacking); `t0_marco: forca`; `t0_abrilada: assume` (decrees of 13 Apr: resignations, Salazar to Defence, Moreira to Ultramar, Franco Nogueira MNE 4 May); `t1_gente: um_a_um`; `t1_chegada: locais`; `t2_rostos: prometer_mais`; `t3_o_que_o_norte_pede: discurso`; `t3_reformas: apoiar` (Código do Trabalho Rural, Decreto 44 309, 27 Apr 1962, in force 1 Oct); `t4_leste: reforcar`; `t4_guerra: angolanos`; `t4_recepcao: reformas`; `t5_natal: quartel`; `t6_tite: reforcar`; `t9_tridente: aprovar`; `t10_comando_bissau: quadricula`; `t16_recrutas: recrutar` (Africanisation begins 1966; note IT also created in 1966); `t18_emigracao: legalizar` (legal/illegal emigration to France grew, remittances financed the war); `t22_spinola: apoiar` (Spínola nominated 2 May, in Lisbon 20 May, Bissau 24 May 1968, with population-centred programme); `t23_cadeira_vazia: caetano` (historical successor nominated by Tomás 26 Sep, in office 27 Sep; see caveat below); `t24_primavera: abertura` (1969 Primavera, Ala Liberal elected in Oct); `t25_grandes_operacoes: autorizar` (Nó Górdio and Mar Verde authorized; Nó Górdio presented as victory). PREC scenes listed in §1.2 kept.
- **Fictional/financial requests kept** (beyond the corrected ones): all remaining verba requests use `parcial` or `sim` as the canonical plausible funding level; political requests verified in §2.1/§2.2 or kept (e.g. `req_estudantes: sim` — student deferment; `req_aida_feridos: parcial`; `req_mendes_1973: rever` — documented softening/suspension of DL 353/73; all PREC requests).

---

## 3. Orders profile (turns 0–34)

All legacy orders use `contingente` in multiples of 5 (0–30), `ramos` and `doutrina` summing to 100, max 2 operations per turn, no `opPlans` (historical plans default).

| Turn(s) | Contingente | Doutrina (mob/ocup/psico) | Branches (Ex/FA/Fuz) | Operations |
|---|---:|---|---|---|
| 0 | 15 | 50/40/10 | 90/5/5 | — |
| 1 | 5 | 50/40/10 | 90/5/5 | `op_norte` (Viriato, 1961) |
| 2 | 5 | 50/40/10 | 90/5/5 | — |
| 3 | 0 | 50/40/10 | 90/5/5 | — |
| 4 | 0 | 50/40/10 | 90/5/5 | `op_fronteira` (1962) |
| 5 | 5 | 50/40/10 | 90/5/5 | — |
| 6 | 0 | 50/40/10 | 90/5/5 | `op_guine_patrulhas` (1963) |
| 7 | 5 | 45/50/5 | 90/5/5 | `op_aldeamentos` (1963) |
| 8 | 0 | 45/50/5 | 90/5/5 | — |
| 9 | 0 | 45/50/5 | 90/5/5 | `op_tridente` (1964) |
| 13 | 0 | 45/50/5 | 90/5/5 | `op_aguia` (1965) |
| 15 | 0 | 45/50/5 | 90/5/5 | `op_grifo`, `op_africanizacao` (1966) |
| 20 | 0 | 45/50/5 | 90/5/5 | `op_tete` (Sector F, 1967) |
| 25 | 0 | 45/50/5 | 90/5/5 | `op_no_gordio`, `op_mar_verde` (1970) |
| 27 | 0 | 45/50/5 | 90/5/5 | `op_marosca` (1972) |
| All other turns (incl. 30–34) | 0 | 45/50/5 (t≥7); 50/40/10 (t 0–6) | 90/5/5 | — |

**Rationale.** The baseline's 15/5/5 contingents then zero left Angola at control 8 / guerrilha 100 by t22. This profile adds two 5k contingents in 1962 and 1963 (total contingent 35k + 5k initial + 4k from `t4_guerra: angolanos` = 44k in Angola from t7), a sustained reinforcement across the 1961–63 crisis and Guinea's opening (Tite, Jan 1963), while keeping reserves solvent (no negative quarter; final 188). Branches 90/5/5 reflects the Army-heavy effort in Angola (columns, garrisons, quadrícula) with small Air Force transport/marine share. Doctrine starts mobility/occupation-weighted (50/40/10) for the 1961–62 columns and reorients to occupation/garrison (45/50/5) from t7 (1963) for the aldeamentos/quadrícula phase; this satisfies `op_aldeamentos` Ocupação ≥ 40 and keeps all operations' mix fit near the theatre references. Operations are those documented in the prompt/dossier and available at their historical turns: Viriato 1961, Fronteira 1962, Guiné patrols 1963, Aldeamentos 1963, Tridente 1964, Águia 1965, Grifo + Africanização 1966, Tete/Sector F 1967, Nó Górdio + Mar Verde 1970, Marosca 1972; historical plans omitted. `t16_recrutas: recrutar` keeps the documented 1966 Africanisation choice; IT (also created 1966, financing 40–87% of overseas military spending) is noted as a documented alternative/budget lever not selected in the scene's exclusive choice.

---

## 4. Simulation evidence

**Script:** `/tmp/opencode/guided-audit.ts` (temp vite-node harness, not committed) using engine functions directly and the final `src/content/guided.ts` (no env overrides). It validates every scene pick against `SCENES`, every request pick against `REQUESTS` options, and `validateOrders` every turn 0–34; plays all scenes, collects 35 reports, drains theatre cues, and checks alt-event triggers.

- **Validity:** 81/81 scene picks valid, 75/75 request answers valid, `validateOrders` passes all 35 turns.
- **Guided run (state.guided = true, alt events skipped):** 81 unique scenes seen, 35 reports, 35 turns played, epilogue at turn 34, ending **`democracia1976`** — **«A República dos Cravos»**. `state.flags.precChegada = "abril"`; successor 1968 = **`caetano`**; final reform/hard scores 14/12, interim `guerra`, coup risk 45.
- **Alt-event check:** On the guided trajectory the only alt event whose trigger threshold is met is `alt_igreja_na_rua` at turn 22; guided mode suppresses it (guide test asserts no alt scene queued). A control run with alt events enabled/played choosing moderate options triggered `alt_igreja_na_rua` (t22, `dialogar`), `alt_frente_democratica` (t23, `reprimir`) and `alt_greve_do_tejo` (t26, `reprimir`) and **still ended `democracia1976`** with reserves 188 and successor Caetano (meters slightly shifted: economia 68.4, autoridade 96.8, exercito 58.6, opiniao 53.8, internacional 14, ordem 87). Therefore suppressing alt events does not change the ending.
- **Theatre operations (historical plan, all `historico`, `alternateHistory=false`):**

| Operation | Turn | Grade | Score | Exposure/leak |
|---|---:|---|---:|---|
| `op_norte` (Viriato) | 1 | historico | 51.3 | — |
| `op_tridente` (Tridente) | 9 | historico | 54.3 | — |
| `op_aguia` (Águia) | 13 | historico | 54.0 | — |
| `op_grifo` (Grifo) | 15 | historico | 53.5 | — |
| `op_no_gordio` (Nó Górdio) | 25 | historico | 52.2 | — |
| `op_mar_verde` (Mar Verde) | 25 | historico | 52.1 | `exposed=true` (historical baseline) |
| `op_marosca` (Marosca) | 27 | historico | 52.2 | exposed, `leakedTurn=28` (historical leak) |

Non-profile operations launched at historical turns: `op_fronteira` t4, `op_guine_patrulhas` t6, `op_aldeamentos` t7, `op_africanizacao` t15, `op_tete` t20.

- **Final state (t34):** reserves **188** (minimum 38 at t25; never negative, no bankruptcy warning in any legacy turn); meters Economia 69.4, Autoridade 95.3, Exército 58.6, Opinião 56.8, Internacional 14.0, Ordem 84.0. PREC currents: Monárquicos 26.2, Católicos 85.3, Republicanos 100, Comunistas 41.2, Conservadores 38.6, Retornados 56.1.
- **Angola trajectory (controlo/guerrilha/apoio, tropas, equipamento):**

| Turn | Controlo | Guerrilha | Apoio | Tropas | Equip. |
|---:|---:|---:|---:|---:|---:|
| 0 | 66.3 | 35.4 | 42.8 | 20 | 25.4 |
| 4 | 74.8 | 42.2 | 53.0 | 34 | 34.0 |
| 9 | 77.8 | 57.0 | 48.2 | 44 | 34.2 |
| 14 | 71.4 | 72.1 | 38.8 | 44 | 31.2 |
| 18 | 61.7 | 91.4 | 28.0 | 44 | 30.3 |
| 20 | 53.8 | 100.0 | 22.7 | 44 | 29.1 |
| 24 | 37.0 | 100.0 | 9.9 | 44 | 26.7 |
| 25 (1970) | 32.7 | 100.0 | 6.7 | 44 | 26.1 |
| 29 (1974) | 15.9 | 100.0 | 4.0 | 44 | 23.7 |

Guiné final: 78.8/55.5/49.5; Moçambique final: 81.7/47.3/44.9 (inactive after PREC transition). Compared with baseline (control 8 / guerrilla 100 from t22; reserves 3,515), the trajectory stays high through 1964–68 and degrades under a losing, hard war into 1974 without insolvency; reserves stay positive throughout.

**Checks run:** `npx tsc --noEmit` exit 0; `npx vitest run tests/guided.test.ts` 7/7 passed. No full `npm run check` or `npm run proof` (per brief).

---

## 5. Caveats and open items

1. **1968 succession in the engine.** `t23_cadeira_vazia: caetano` is kept (historical successor Caetano nominated by Tomás 26 Sep/in office 27 Sep). The scene's premise that Salazar advises Tomás is fictional — the dossier warns not to write "Salazar chose Caetano"; Salazar was incapacitated and never informed. Separately, `computeSuccessor` returns Nogueira whenever `interimOutcome` is `punho` (hardScore ≥ 4 and > reformScore) before checking the scene advice flag. Our policy balances documented choices so that at end-t23 reform ≥ hard, interim = `guerra` and the advice flag yields **Caetano**; this is fragile to future policy edits. Recommend an engine fix to honour `aconselhouCaetano`/historical default (outside allowed files here).
2. **PREC `p30_junta` label vs documented I Government.** The historical I Provisional Government included PCP (Cunhal, Avelino Gonçalves); the scene option `governo_moderado` says "sem o PCP". Kept per brief's moderate path; `req_prec_pcp: incluir` kept as documented. Recommend rewriting the scene option/outcome wording later.
3. **`t28_cerco` bundles two policies.** Choosing `negar` (Wiriyamu denial, documented) leaves the documented DL 353/73 softening/suspension to request `req_mendes_1973: rever`; the scene bundle could be split in a future Writing Room/Design pass.
4. **Alternative documented options.** `t19_igreja` (`missoes` vs `vigiar`), `t17_226`/`req_nogueira_226` (`aliados` vs `rejeitar`), `t12_orgulhosamente` (`reformar` vs `firmeza`) and `t16_recrutas` (`recrutar` vs `imposto`) each have two documented Estado Novo behaviours compressed into exclusive choices. The selected options are historically faithful and keep the policy consistent/solvent; IT (created 1966) remains the obvious additional budget lever if Game Design wants a larger contingent later.
5. **Angola balance.** Even at 44k troops with optimized doctrine/equipment requests the model reaches guerrilha 100 by t20 and control 15.9 by 1974; holding Angola near historical control levels (Portugal still controlled most of Angola in 1973–74) would need far more troops than current income/upkeep allows (Game Tester H1 balance finding). This audit improved the trajectory vs baseline and preserved solvency; deeper fixing belongs to an engine/balance pass (troop upkeep/caps/guerrilla growth), not guided policy.
6. **International meter.** Historical hardline choices (`rejeitar` UN, Goa `resistir`, `orgulhosamente`, UDI refusal, Delgado silence, etc.) plus Mar Verde/Marosca exposure drive Internacional to the floor 0 during much of 1961–74 (final PREC 14), reflecting the "orgulhosamente sós" isolation; not a blocker for `democracia1976` but worth watching in future balance.
7. **Other agents' work.** Other modified files in the worktree belong to parallel Engineering/Localisation work; this audit changed only `src/content/guided.ts` and added this report.
