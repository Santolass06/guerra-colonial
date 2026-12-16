# Dramaturgy & line edit — *O Ano Horrível: Livro I (1961–1962)*

Date: 2026-12-16. Author: Writing Room lead. Status: review for the content team; no source file was edited.
Files reviewed: `src/content/era1961/scenes.ts` (14 scenes), `briefings.ts` (6 editions), `endings.ts` (4 endings), `codex.ts` (24 entries), plus `operations.ts` and the press lines in `src/sim/engine.ts:590-617` where they carry player-facing copy. Editorial standard: `plan/product-bible.md` §7 and `plan/real-people-and-relationships.md`.

**File codes:** S = `scenes.ts` · B = `briefings.ts` · E = `endings.ts` · C = `codex.ts` · O = `operations.ts` · EN = `src/sim/engine.ts` (press lines). Line numbers are the current ones.

**Priority:** P0 = do before the slice is shown outside the studio (breaks voice, facts, branch logic or public clarity); P1 = strong literary/rigour gain, cheap; P2 = polish.

---

## 0. Executive summary — the twelve fixes that matter most

1. **One orthography, one typography.** The files mix pre- and post-AO90 forms in the same scenes (`objectivo` S153 vs `diretor-geral` C56; `acção` B81 vs `ação`-type forms elsewhere; `optimismo` S434 vs flag `otimismo1961` S437), capitalise months in dateLabels/editions while lower-casing them in prose, and use straight `"..."` in 20 places against `«...»` in EN and one pair of English curly quotes in B154. Adopt the house style in §1 and apply the table.
2. **Kill the narrator's "tu".** It breaks the period frame and clashes with the game's own formal UI (`Screens.tsx`: "O que chega ao seu gabinete"). Ten occurrences: S50, S190, S223, S336, S365, S496, S523, S756, S786, E110, E113, plus C20 ("podes… na tua vida privada"). Replacements in §2.1.
3. **Fix 1961 address register in dialogue.** S200 `o senhor sabe… Se o senhor me chamar, eu vou.` → `Vossa Excelência sabe… Se Vossa Excelência me chamar, vou.`; S314 `A escolha é sua.` → `A decisão cabe a Vossa Excelência.`
4. **Fix the Aprilada.** S190 `Esta madrugada, o Ministro da Defesa e um grupo de oficiais tentaram consumar a substituição. Não contavam com a tua velocidade.` → `Ao início da tarde, o Ministro da Defesa e um grupo de oficiais reuniram-se na Cova da Moura para consumar a substituição — é a Abrilada. Não contavam com a rapidez de São Bento.` Also: `pediram demissão` is the official "exonerados a seu pedido" fiction — keep it but say so; add Costa Gomes, the CEMGFA and the aim of removing Tomás too (§3, §5.3).
5. **Fix the 13 April speech and the calendar.** S153 `A ordem sai a 13 de abril: a explicação é Angola, e andar rapidamente e em força é o objectivo…` in a scene dated 20 March 1961; S59 Cassange dated `Fevereiro de 1961` although the strike began 4 January 1961; B56 agenda dated 9 March lists `A tentativa de golpe militar de abril`; B30 lead dated 9 March is the ship's return of 16 February. Coherent fixes in §3.6 and §6.2.
6. **Santa Maria numbers.** S17 `cerca de seiscentas pessoas, entre passageiros e tripulação` contradicts C150 and the record: it was **600 passengers and 300 crew**, with 3rd pilot Nascimento Costa killed. Replace with `cerca de seiscentos passageiros e trezentos tripulantes`; `rebaptizado` → `rebatizado`.
7. **Costa Gomes cannot advise Salazar in May 1961.** He had just been dismissed for the Abrilada and sent to Beja (S256-258). Move the scene to June 1961 and make the speaker General Venâncio Deslandes, Governor-General and Commander-in-Chief from 23 June 1961 (or use General Monteiro Libório for May). §5.3.
8. **Goa: clarity and the real order.** S365 `recebeu ordem tua: resistir até ao fim, não esperar tréguas nem prisioneiros portugueses` is garbled; use the documented order: `...resistir até ao fim e não admitir tréguas nem negociação — «apenas poderá haver soldados e marinheiros vitoriosos ou mortos»` [History Desk to confirm against the telegram]. Also S361 `as comunicações com Lisboa caíram` contradicts the phone call in S365. Add one line on why Goa matters and a speech block so the scene is not the only one without a voice.
9. **Endings contradict the player's flags.** E69-70 "A Semente" asserts schools, the OIT studying the Code, "autonomia" written in the Conselho and students in the street **whatever** the player chose; E82 "O Punho Fechado" asserts student repression even when `repressaoEstudantil` is false. Make the paragraphs conditional on flags (§3.2). Same for E114 `metade do Exército em campanha` (overstated for 1962).
10. **Take the African side seriously.** No African actor speaks in the whole slice; UPA/MPLA exist only as objects of reports, and two lines drift into colonial shorthand: S124 `ao som de tambores` and S175 `a UPA passeia-se por povoações`. Rewrite both (§5.1), add UPA/FNLA and MPLA voices/documents and their rivalry, and give the Cassange movement its own documented words (Maria, cotton, taxes, cadernetas).
11. **Moreira is currently a one-note saint and the only voice in four scenes** (S74, S418, S531, S587, plus S700). Frame his reforms as counter-insurgency calculation too (`Não é piedade, Senhor Presidente: é contabilidade política.`) and add a colonist-company counter-voice in t3_reformas and t4_estudos (§3.1, §5.3).
12. **Briefings: branch logic, spoilers and the four papers.** B62 says `Salazar assume a Defesa` even on the `perdoa` branch (where he does not); B122 calls the Code "Novo" in February 1962 (still an anteprojeto; published 27 April); B154 uses `“ ”`. All six editions are the same official `Diário da Nação`; give the player one line each from *A Hora*, *A Tribuna* and *Correspondência de Londres*, with the voice bible and sample lines in §6.3.

---

## 1. European Portuguese, orthography and typography

### 1.1 House style (proposed, binding for the style sheet)

- **Orthography: AO90 (post-AO) throughout** narration, dialogue, labels, codex, interface. Pre-AO spelling only inside literal facsimile documents *if* the art department sets them in period type; never mixed in the same file. (The slice is a 2026 PT-PT product; AO90 is the official norm and the codex/operations already lean post-AO. Consistency is the point, not nostalgia.)
- **Months lowercase** in dates and edition lines (`24 de janeiro de 1961`, `quinta-feira, 9 de março de 1961`). Capitals only when the date is a proper name (`o 25 de Abril`, `o 4 de Fevereiro` as event names).
- **Quotation marks: `« »`** in all Portuguese text, with the sentence period outside the guillemet: `...prometem «compreensão».` Use `" "` only for a quote inside a quote; never `“ ”`.
- **Narration voice: third person** (`o Presidente do Conselho`, `o Governo`, `Salazar`). The player is addressed as `Vossa Excelência` in dialogue, and as `o jogador`/`o senhor Presidente` in interface/meta text — never `tu` in narrative or endings.
- **Titles:** full official names capitalised (`Ministro da Defesa Nacional`, `Presidente do Conselho`, `Conselho Ultramarino`, `Estado Novo`, `União Nacional`); in narration lower-case `governo`, `país`, `nação` except where the period rhetorical capital is deliberate (then keep it inside speeches/official documents only).
- **Legal citations:** `Decreto-Lei n.º 43 893, de 6 de setembro` / `Decreto n.º 44 309, de 27 de abril` / `Lei n.º 2119, de 24 de junho de 1963`; number with a space between thousands (`44 530`), not `44.530`.
- **Numbers:** written-out in narration for small/rounded figures (`trinta e seis horas`, `duzentos a trezentos mortos`), numerals in codex kickers, tables and legal citations; `por cento` written out (already done in S624).
- **Dashes:** en dash `–` for ranges (`1961–62`, `17–19 de dezembro`), em dash `—` spaced for parenthetical dashes; do not mix `Janeiro — Abril` (B17-22) with `Janeiro–Abril`.

### 1.2 Orthography — exact replacements (P0)

| File:line | Current (fragment) | Replacement |
|---|---|---|
| S17 | `em nome de um "Directório Revolucionário Ibérico de Libertação".` | `em nome do «Diretório Revolucionário Ibérico de Libertação» (DRIL).` |
| C76 | `do Directório Revolucionário Ibérico de Libertação (DRIL).` | `do Diretório Revolucionário Ibérico de Libertação (DRIL).` |
| S124 | `reclama a acção.` | `reivindica a autoria dos ataques.` (also lexical, §2.3) |
| S153 | `é o objectivo que vai pôr à prova` | `é o objetivo que vai pôr à prova` (inside the quote from the 13 April speech) |
| S91, S99 | `mandar uma inspecção.` / `A inspecção parte para Malanje` | `mandar uma inspeção.` / `A inspeção parte para Malanje` |
| S128, S248, S521, B70 | `protecção` | `proteção` |
| S486 | `com os directores das faculdades.` | `com os diretores das faculdades.` |
| S515, B138 | `Anteprojecto de decreto` / `anteprojecto do Código` | `Anteprojeto de decreto` / `anteprojeto do Código` |
| S525 | `A reacção não se fez esperar.` | `A reação não se fez esperar.` |
| S365 | `resistência heróica.` | `resistência heroica.` |
| S36, C150 | `rebaptizado` | `rebatizado` |
| S680 | `Os pilotos e os pára-quedistas` | `Os pilotos e os paraquedistas` |
| S434 | `Firmeza e optimismo:` | `Firmeza e otimismo:` |
| O9, O22, O35 | `acções de surpresa`, `Acção psicológica`, `pára-quedistas` | `ações de surpresa`, `Ação psicológica`, `paraquedistas` |

Keep `facto`, `contacto`, `aspeto`/`aspecto` as spelled in PT-PT (`facto` is correct in Portugal both before and after AO90). `ecrãs` is PT-PT, but see §2.3 for a period-voice fix.

### 1.3 Months and dates — exact replacements (P0)

All fourteen `dateLabel` values in S and the six `edition` strings in B, plus three stage labels and one kicker:

- S8 `'24 de Janeiro de 1961'` → `'24 de janeiro de 1961'` [History Desk: confirm the date Lisbon learned of the hijack; the seizure was 22 January]
- S59 `'Fevereiro de 1961'` → `'janeiro de 1961'` (or `'4 de janeiro de 1961'` — see §5.5) [P0 with §3.6]
- S119 `'20 de Março de 1961'` → `'20 de março de 1961'`
- S184 `'Noite de 13 de Abril'` → `'Noite de 13 de abril'`
- S185 `'13 de Abril de 1961'` → `'13 de abril de 1961'`
- S243 `'Maio de 1961'` → `'maio de 1961'` (or `'junho de 1961'`, §5.3)
- S303 `'9 de Junho de 1961'` → `'9 de junho de 1961'`
- S356 `'18 de Dezembro de 1961'` → `'18 de dezembro de 1961'`
- S407 `'28 de Dezembro de 1961'` → `'28 de dezembro de 1961'`
- S459 `'24 de Março de 1962'` → `'24 de março de 1962'`
- S515/S516 `'Ministério do Ultramar · Anteprojecto de decreto'` / `'27 de Abril de 1962'` → `'… anteprojeto …'` / `'27 de abril de 1962'`
- S576 `'21 de Agosto de 1962'` → `'21 de agosto de 1962'`
- S633 `'Julho de 1962'` → `'julho de 1962'`
- S689/S688 `'Plenário de Outubro'` / `'Outubro de 1962'` → `'Plenário de outubro'` / `'outubro de 1962'`
- S751 `'4 de Dezembro de 1962'` → `'4 de dezembro de 1962'`
- B30 `'Lisboa · Quinta-feira, 9 de Março de 1961 · 10 centavos'` → `'Lisboa · quinta-feira, 1 de fevereiro de 1961 · 10 centavos'` (see §6.2 for the date/lead logic)
- B60 `'Lisboa · Maio de 1961 · 10 centavos'` → `'Lisboa · segunda-feira, 1 de maio de 1961 · 10 centavos'`
- B88 `'Lisboa · Setembro de 1961 · 10 centavos'` → `'Lisboa · sexta-feira, 1 de setembro de 1961 · 10 centavos'`
- B116 `'Lisboa · Fevereiro de 1962 · 10 centavos'` → `'Lisboa · quinta-feira, 1 de fevereiro de 1962 · 10 centavos'`
- B144 `'Lisboa · Junho de 1962 · 10 centavos'` → `'Lisboa · sexta-feira, 1 de junho de 1962 · 10 centavos'`
- B172 `'Lisboa · Outubro de 1962 · 10 centavos'` → `'Lisboa · segunda-feira, 1 de outubro de 1962 · 10 centavos'`
- B17-22 `Janeiro — Abril de 1961`, `Maio — Agosto de 1961`, etc. → `janeiro — abril de 1961`, `maio — agosto de 1961`, `setembro — dezembro de 1961`, `janeiro — abril de 1962`, `maio — agosto de 1962`, `setembro — dezembro de 1962`; and `short: 'Jan–Abr 1961'` etc. → `'jan.–abr. 1961'`, etc.
- C157 `'Janeiro–fevereiro de 1961'` → `'janeiro–fevereiro de 1961'`

(Weekdays above verified for 1961–62; drop the weekday from editions if you prefer one uniform format, but then drop it in B30 too.)

### 1.4 Quotation marks and punctuation — exact replacements (P0)

| File:line | Current | Replacement |
|---|---|---|
| S128 | `tem pressionado por "reformas imediatas".` | see §2.3; with guillemets: `em «reformas imediatas».` |
| S146 | `label: '"Para Angola, rapidamente e em força."'` | `label: '«Para Angola, rapidamente e em força».'` |
| S190 | `em "reformas imediatas" e em "substituir o Governo".` | `em «reformas imediatas» e em «substituir o Governo».` |
| S294 | `torce o nariz: "agora é que eles têm armas".` | `torce o nariz: «agora é que eles têm armas».` |
| S347 | `prometem "compreensão".` | `prometem «compreensão».` |
| S468 | `votam o "luto académico"` | `votam o «luto académico»` |
| S525 | `falam de "traição aos interesses de Portugal".` | `falam de «traição aos interesses de Portugal».` |
| S525 | `tratado por "o ministro dos indígenas".` | `tratado por «o ministro dos indígenas».` |
| S624 | `a tese das "províncias ultramarinas"` | `a tese das «províncias ultramarinas»` |
| S700 | `a palavra "indivisível"` | `a palavra «indivisível»` |
| S742 | `fala de "federalismo à Caetano"` | `fala de «federalismo à Caetano»` |
| B154 | `“ou mais homens, ou mais asas, ou melhores olhos”.` | `«ou mais homens, ou mais asas, ou melhores olhos».` |
| E69 | `a palavra "autonomia"` | `a palavra «autonomia»` |
| C37 | `a "Abrilada"` | `a «Abrilada»` |
| C47 | `uma "autonomia progressiva e irreversível"` | `uma «autonomia progressiva e irreversível»` |
| C76 | `A operação — "Dulcineia" —` | `A operação — «Dulcineia» —` |
| C85 | `a frase "Obviamente, demito-o!".` / `"o princípio geral da autodeterminação"` | `a frase «Obviamente, demito-o!».` / `«o princípio geral da autodeterminação»` |
| C112 | `o lema "Unidade e Luta"` | `o lema «Unidade e Luta»` |
| C131 | `"províncias ultramarinas", integradas numa "nação plurirracial e multicontinental"` | `«províncias ultramarinas», integradas numa «nação plurirracial e multicontinental»` |
| C150 | `rebaptizado "Santa Liberdade"` | `rebatizado «Santa Liberdade»` |
| C205 | `o "luto académico"` | `o «luto académico»` |

### 1.5 Legal citations, numbers, names, capitalisation (P0/P1)

- S581 `O decreto-lei 44 530 cria` → `O Decreto-Lei n.º 44 530, de 21 de agosto, cria`.
- C214 `(Decreto-Lei 43 893)` → `(Decreto-Lei n.º 43 893, de 6 de setembro)`; `(Decreto-Lei 44 530)` → `(Decreto-Lei n.º 44 530, de 21 de agosto)`. Add the Code's own number (it was a **Decreto**, not a Decreto-Lei): `A 27 de abril de 1962 sai o Código do Trabalho Rural (Decreto n.º 44 309), que revoga o Código do Trabalho Indígena e proíbe as culturas obrigatórias.`
- C25 `name: 'Américo Thomaz'` → `name: 'Américo Tomás'` (matches S21 and the current Museu da Presidência usage; reserve `Thomaz` for facsimile documents in period spelling). C63 `Marcelo Caetano` is consistent with scenes; keep.
- S21 `é o Ministro da Defesa, general Botelho Moniz` → `é o Ministro da Defesa Nacional, general Botelho Moniz`; C35 kicker already says `Ministro da Defesa Nacional`.
- S118 and S750 `Palácio da Presidência` → `Palácio de São Bento` (consistent with S7 and the codex; the "Palacete de São Bento" is the residence, the "Palácio" the office — see C18 fix).
- In narration use lower case `país`, `nação`, `governo`: S223 `o País e a América respiram.` → `o país e a América respiram.`; S601 `a linha da educação no Ultramar triplica` is fine; S430 `O discurso de fim de ano` fine. S215/216 label keeps `o Presidente do Conselho`; caps in speeches (`a Nação está unida`, S434) are acceptable as Salazarist rhetoric — state that exception in the style sheet.
- S38 `O Governo não diz palavra` etc. fine; no change.
- C18 `mora numa casa modesta perto de São Bento.` → `vive no Palacete de São Bento, anexo ao Palácio, desde 1938, e passa as férias no Vimieiro, em Santa Comba Dão.` [verified: Palacete de São Bento residence May 1938–July 1970].
- C157 kicker month lowercase (above); C148 kicker already lowercase.

### 1.6 Grammar, typos and calques (P0/P1)

| File:line | Current | Replacement | Note |
|---|---|---|---|
| S64 | `Por trás da recusa corre um culto, dizem que de Maria, que manda não trabalhar para os brancos.` | `Por trás da recusa corre um movimento religioso, dizem, em torno de Maria, que manda não trabalhar para os brancos.` | broken syntax |
| S128 | `A Força Aérea fala de voar sem meios.` | `A Força Aérea diz que não tem meios para voar.` | awkward |
| S128 | `tem pressionado por "reformas imediatas".` | `insiste junto do Governo em «reformas imediatas».` | calque of "has pressed for" |
| S124 | `reclama a acção.` | `reivindica a autoria dos ataques.` | Brazilian use of *reclamar* |
| S525 | `movem influências em Lisboa.` | `mobilizam influências em Lisboa.` / `fazem pressão junto do Governo.` | collocation |
| S496 | `Caetano fica na reitoria e sai dela com mais prestígio do que entrou.` | `Caetano fica na reitoria, mais forte do que antes.` | logical slip (he never left) |
| S496 | `se julga primeiro-ministro.` | `se julga chefe do Governo.` | *primeiro-ministro* not current regime usage in 1962 |
| S613 | `em Angola ou Moçambique sabe ler uma carta do Governo que o governa.` | `em Angola ou em Moçambique sabe ler uma carta do Governo que os governa.` | agreement |
| S507 | `ganharam meias vitórias.` | `ganharam meias-vitórias.` | spelling |
| S638 | `o sertão é de quem o conhece.` | `o mato é de quem o conhece.` | *sertão* is Brazil/Africa ambiguous; in Angola "o mato"/"o interior" |
| S294 | `Compram-se guias` | `Recrutam-se guias` | avoids reading as purchase of people |
| S50 | `um outro fogo se preparava em Angola.` | `outro fogo se preparava em Angola.` | PT-PT prefers *outro* |
| S529 | `espera uma palavra tua.` | `aguarda uma palavra do Presidente do Conselho.` | also §2.1 |
| S742 | `Mandam-se juristas estudar` | `Encarregam-se juristas de estudar` | collocation |
| S140 | `é deitar gasolina no fogo.` | `é deitar gasolina à fogueira.` | idiomatic PT-PT |
| S412 | `Há quem diga que 1961 foi o ano horrível.` | cut (see §2.3) | historiographic label in 1961 |
| S694 | `Um estudo antigo lembra ainda que se pensou dar a Cabo Verde…` | `Recorda-se ainda um estudo que propunha para Cabo Verde um estatuto semelhante ao das ilhas adjacentes — Açores e Madeira.` | cleaner; also S694 `Plenário de Outubro` lowercase |
| C28 | `na eleição que consagrou Humberto Delgado como candidato da oposição.` | `na eleição em que derrotou oficialmente Humberto Delgado, candidato único da oposição, com fraude denunciada por este.` | meaning was garbled; §5.3 |
| C85 | `candidato da oposição à Presidência em 1958, onde ficou célebre a frase` | `candidato da oposição à Presidência em 1958, tornou-se célebre pela frase` | *onde* for *em que* |

---

## 2. Period voice and register

### 2.1 The narrator's "tu" — break of voice (P0)

The period frame (Salazar's Portugal, formal address even between ministers) is broken every time the narrator or an ending uses `tu`. Worse, it is inconsistent: half the outcomes use impersonal or third-person constructions, and `Screens.tsx` addresses the player formally ("O que chega ao seu gabinete", "cada despacho que assinar").

| File:line | Current (fragment) | Replacement |
|---|---|---|
| S50 | `A rua está contigo; as chancelarias, não.` | `A rua, convocada pela União Nacional, responde; as chancelarias, não.` |
| S190 | `Não contavam com a tua velocidade.` | `Não contavam com a rapidez de São Bento.` |
| S223 | `não te perdoam a clemência.` | `não perdoam a clemência.` (full sentence: `Mas a ala dura do regime — e os oficiais que se bateram contra o ministro e o vêem agora mais forte — não perdoam a clemência.`) |
| S336 | `A ala dura acusa-te de dar a mão a quem quer desmembrar o Império.` | `A ala dura acusa o Governo de dar a mão a quem quer desmembrar o Império.` |
| S365 | `recebeu ordem tua:` | `recebeu de Lisboa uma ordem expressa:` (full fix §3/§5) |
| S496 | `Tu sabes que acabaste de comprar tempo — e talvez um aliado para o dia em que a cadeira apertar.` | `O Presidente do Conselho comprou tempo — e talvez um aliado para o dia em que a cadeira apertar.` |
| S523 | `A ala dura do Governo espera uma palavra tua.` | `A ala dura do Governo aguarda uma palavra do Presidente do Conselho.` |
| S756 | `esperam uma decisão tua.` | `aguardam uma decisão do Presidente do Conselho.` |
| S786 | `Ganhaste um ministro leal e uma política — e pagaste por ela com capital político que vais precisar noutras frentes.` | `O Presidente do Conselho ganhou um ministro leal e uma política — e pagou por eles com capital político de que vai precisar noutras frentes.` |
| E110 | `haverá quem te chame fraco.` | `haverá quem chame fraco ao Presidente do Conselho.` |
| E113 | `é o teu escudo e o teu alvo.` | `é o escudo e o alvo do Presidente do Conselho.` |
| C20 | `Neste jogo podes agir de forma diferente da do Salazar histórico — incluindo na tua vida privada. Essas escolhas são história alternativa e não facto histórico.` | `Neste jogo, o jogador pode agir de forma diferente do Salazar histórico — incluindo na sua vida privada. Essas escolhas são história alternativa, não facto histórico.` |

(If you prefer informal address as a UI signature, then change the UI to `tu` consistently — but that is not the 1961 register the game otherwise sells. Recommendation: formal throughout, with `Vossa Excelência` in dialogue.)

### 2.2 Dialogue address (P0)

- S200 Moreira: `Senhor Presidente, o senhor sabe que eu não sou homem de quartel. Mas se é para fazer reformas no Ultramar, agora é o momento: quem se lhe opunha está de saída. Se o senhor me chamar, eu vou.` → `Senhor Presidente, Vossa Excelência sabe que eu não sou homem de quartel. Mas se é para fazer reformas no Ultramar, agora é o momento: quem se lhe opunha está de saída. Se Vossa Excelência me chamar, vou.` In 1961 a professor addressing the President of the Council would never say `o senhor` to his face.
- S314 Franco Nogueira: `A escolha é sua.` → `A decisão cabe a Vossa Excelência.`
- S474 Caetano: `eu servi este regime desde sempre` → `eu servi o Estado Novo desde o seu início`; `não posso continuar a ser reitor de coisa nenhuma.` → `não poderei continuar à frente da reitoria.` (Caetano was a polished law professor; "coisa nenhuma" is modern colloquial).
- S27 Moniz: `damos-lhe a razão que ele procura.` → `damos a Galvão a razão que procura.` (antecedent clarity).
- S762 Moreira `Se me mandar sair, saio e agradeço.` — good period deference, keep.
- S706 Nogueira `com todo o respeito pelo senhor ministro do Ultramar` — good period courtesy, keep.

### 2.3 Anachronisms, modernisms and calques (P0/P1)

| File:line | Current | Replacement / why |
|---|---|---|
| S36 | `o nome de Galvão enche páginas e ecrãs` | `o nome de Galvão enche páginas de jornais e noticiários` — in 1961 television barely reached a few thousand homes; "ecrãs" reads 21st-century. |
| S50 | `A rua está contigo` | replaced in §2.1 — also "a rua" as spontaneous opinion is wrong for a regime-orchestrated demonstration. |
| S124 | `ao som de tambores, milhares de homens armados de catanas e espingardas de caça atravessaram a fronteira do Congo` | see §5.1 — "tambores" is colonial shorthand; replace with documented detail. |
| S128 | `tem pressionado por` | `insiste junto do Governo em` — "pressionar" as transitive *to pressure someone for* is a modern/English calque. |
| S190 | `Esta madrugada, o Ministro da Defesa e um grupo de oficiais tentaram consumar a substituição.` | see §3/§5.3 — the move was a 17h meeting at Cova da Moura after morning dismissals; "madrugada" invents an armed night action. |
| S412 | `Há quem diga que 1961 foi o ano horrível.` | `Em Lisboa, ninguém faz o balanço em voz alta.` — "o ano horrível" is a later historiographic label (see Marinho, *1961: O Ano Horrível de Salazar*, 2011), not something said in December 1961. |
| S440 | `A rua aplaude nas primeiras páginas.` | `Os jornais aplaudem em manchetes; a rua, nos primeiros dias.` — mixed metaphor. |
| S496 | `se julga primeiro-ministro` | `se julga chefe do Governo` — in 1962 the office was Presidente do Conselho; *primeiro-ministro* was opposition/republican vocabulary. |
| S613 | `97 por cento` | keep, but source via History Desk (1960 census?) [HD]. |
| S638 | `o sertão é de quem o conhece.` | `o mato é de quem o conhece.` |
| S680 | `O Governo compra tempo e braços sem chamar mais gente.` | `O Governo ganha mobilidade sem chamar mais gente.` — "comprar braços" muddles the metaphor. |
| S694 | `os unitaristas… os federalistas… e os que, com Moreira, falam de autonomia progressiva` | fine, but see §5.5 for "parecer" vs "Comentário" attributed to Caetano. |
| C112 | `Engenheiro agrónomo guineense-caboverdiano` | acceptable; "guineense-caboverdiano" is a modern compound; period texts said `caboverdiano de origem, nascido na Guiné`; optional. |
| C131 | `integradas numa "nação plurirracial e multicontinental"` | [HD] verify wording in the 1951 revision; if not verbatim, write `numa nação una que o regime dizia plurirracial e multicontinental`. |
| C224 | `Os números do orçamento, dos efetivos e das baixas são um modelo de jogo simplificado` | good; keep the fiction flag. |

### 2.4 Salazar's voice (labels and historical quotation)

The player *is* Salazar; his voice appears mostly in choice labels and one quotation. Keep it austere, legalistic, dry — short declaratives, no adjectives of feeling, no exclamation:

- S33 `'Pirataria é pirataria. Que se exija o navio e que Galvão seja tratado como criminoso comum.'` → optional sharpening: `'Pirataria é pirataria: exija-se o navio e trate-se Galvão como criminoso comum.'`
- S146 `'"Para Angola, rapidamente e em força."'` → `'«Para Angola, rapidamente e em força».'`
- S153: the second sentence is a near-verbatim quotation of the 13 April 1961 radio/TV speech. Give it as a quotation with the correct wording and spelling: `A 13 de abril, à noite, pelo rádio e pela televisão, Salazar anuncia a remodelação e a ida de tropas: «A explicação é Angola, e andar rapidamente e em força é o objetivo que vai pôr à prova a capacidade de decisão da Nação.»` (Verified wording: "A explicação é Angola, e andar rapidamente e em força é o objectivo que vai pôr à prova a capacidade de decisão da Nação" — Diário de Notícias, 14-04-1961; the scene currently lowercases "a explicação" and drops the quotation marks, so a reader cannot tell it is a real quote.)
- S750-751: good.

### 2.5 Period texture without archaism

Where the text is strongest, it is concrete and dry (`O Norte é português de dia e ninguém o é de noite.` S271; `A máquina diplomática aprendeu a arte de perder mais devagar.` S347; `A oficialidade fecha-se em copas.` S234). Extend that register to the weaker modern-sounding sentences flagged above, and prefer period institutional vocabulary (`nota oficiosa`, `boletim`, `comunicado`, `portaria`, `despacho`, `parecer`, `circular`, `visto da censura`, `reservado`, `confidencial`) to generic thriller prose.

---

## 3. Dramaturgy

### 3.1 Scene-by-scene audit — are the dilemmas hard, distinct, costly?

| Scene | Diagnosis | Concrete fix |
|---|---|---|
| **p_santa_maria** | The three choices are distinct in tone, but all outcomes converge on the same facts (Recife, asylum), and costs are abstract: `silencio` costs `reservas: -10` with no narrative reason; `dura` gives `opiniao +1` without showing why. | In `silencio` outcome add the bill: `A factura chega em telegramas, seguros e portos; ninguém em Lisboa lhe chama fraqueza, mas em Londres e em Washington tomam nota.` Make `dura` outcome cost live: `A nota oficial não pronuncia a palavra política...` keep, but add `Em Lisboa, a firmeza é aplaudida; nas chancelarias, o caso transforma-se num teste à paciência dos aliados.` |
| **t0_cassanje** | Weakest dilemma: `inspeccao` reads as the humanitarian "right" answer; `esmagar` and `cotonang` read as cartoon villainy (`Há mortos que os boletins não contam`, `à bastonada`). Moreira is a saint giving good advice. | Give the hard line a real argument and the reform line a colder motive. Moreira S74: `Senhor Presidente, há duas maneiras de acabar com uma revolta. Uma é calá-la. A outra é ouvi-la antes que ela cresça. E ouvi-la não é bondade: é contabilidade. A Cotonang não manda em Angola — mas em Malanje manda muito.` (Replaces the meaningless "cadernos de encargos" punchline.) Show `inspeccao` risk: it is a concession to rebels on the eve of the UPA offensive; outcome S99 keeps `Os colonos do Norte tomam nota: o Governo hesita.` — good. Show `cotonang` as "order without cost" that actually buys catastrophe; rewrite S110 (§5.2). |
| **t0_marco** | Historically strong choice, but the `forca` outcome quotes the 13 April speech from a 20 March scene, and the alternatives' costs are thin (`limitado`: `exercito -1, autoridade -1`, but the outcome mainly says Moniz conspires). | Rebuild calendar (§3.6). Make `esperar`'s cost visible in Luanda (already) and add a sentence to `limitado`: `Meia medida para uma guerra inteira: em Lisboa ninguém rompe com ninguém, e em Angola continua-se à espera.` |
| **t0_abrilada** | Best realpolitik scene; `perdoa` is genuinely surprising. But the narration invents a night armed action, `perdoa`'s logic is fuzzy (`os generais que se julgavam traídos por um chefe que perdoa`), and `purga` is not distinguished strongly enough from `assume` beyond numbers. | Rewrite narration with the documented mechanics (§3, §5.3): the plan was to get Tomás to dismiss Salazar; the afternoon meeting at Cova da Moura; the 15h radio announcement. In `purga`, name the dismissals (Costa Gomes, Beleza Ferraz) so the cost is concrete: `A oficialidade fecha-se em copas: cada promoção passada por cima de um dos demitidos é uma conta que se abre.` |
| **t1_chegada** | Options are meaningfully distinct (`reocupar` vs `defender` vs `locais`), and the closing lines are good. Speaker problem (Costa Gomes). Minor: `cada dia de indecisão custa fazendas, vidas e autoridade` puts property before lives. | S252: `cada dia de indecisão custa vidas, colheitas e autoridade.` Fix speaker/date (§5.3). Add to `locais` output one concrete detail: `Metade dos guias são antigos trabalhadores das roças; sabem os nomes dos sobas e as horas em que os rios se atravessam.` |
| **t1_onu** | Three options (defy / talk / lobby) are distinct, but `dialogo` looks costless except for two meters; `aliados` outcome is factually off (`Nas votações, abstêm-se` — France and the UK abstained on Res. 163, the US voted yes). | S347: `Os aliados ouvem, agradecem e prometem «compreensão». Na votação, França e Reino Unido abstêm-se e Washington vota a favor com um discurso sobre o diálogo. A ONU continua a condenar Portugal por maioria esmagadora, mas a máquina diplomática aprendeu a arte de perder mais devagar.` Raise the domestic price of `dialogo` in the text: `Os jornais da situação falam de cedência e a ala dura acusa o Governo...` (already there; add `— e há quem fale em traição.`). |
| **t2_goa** | The moral dilemma works (futile order vs lives), but `resistir` and `poupar` produce near-identical outcomes (same surrender, same prisoners), differing only in trial/expulsion; no speech; title is bare; contradiction between cut communications and telephone. | Make `resistir` show disobedience explicitly: `A ordem era resistir até ao fim. Vassalo e Silva desobedece: a 19 de dezembro...` Make `poupar` show a different political price: `A ala dura fala de humilhação e de traição; nas casas dos soldados que voltam, respira-se.` Add a speech block (draft in §3.3). |
| **t2_balanco** | Decent "message to the nation" choice, but `franqueza` is again the obviously good choice; Moreira is the only speaker; the "ano horrível" line is a modern label. | Make `franqueza` cost more: `Nas bolsas, os títulos cedem; nos quartéis, fala-se em fraqueza.` Add a short second voice (e.g., the Minister of the Interior or a União Nacional official) pushing the optimistic line — or let `firmeza` be argued in the briefing memo. |
| **t3_estudantes** | Solid three-way choice; `negociar` is a real middle path with an honest "meias-vitórias" outcome. Caetano is humanised well. Fix facts and register, and avoid telling us what the generation learned (S486). | Fact/voice fixes in §1, §5.3; replace final sentence of `reprimir` outcome (§5.4). |
| **t3_reformas** | `apoiar` vs `controlada` is a genuine trade-off; `travar` is slightly too obviously the colonist/company option and is the only scene where Moreira gets to be a martyr (`sai do gabinete sem dizer palavra`). | Add a colonist/company speech block before the choice (draft in §5.3). Make `travar` show what the state gains too: `A Cotonang e os colonos brindam em silêncio; nas associações comerciais de Luanda fala-se de vitória.` |
| **t4_estudos** | Good budget choice (`-120` vs `-40` vs `0`); outcomes distinct. `adiar` gives no reservas gain despite "os escudos vão para a guerra" — game-design note, not writing; text otherwise fine. | Fix decree citation, quotes, `que os governa`; in `adiar` outcome name the source of "97 por cento" [HD]. |
| **t4_guerra** | Good strategic triangle (locals / metropole / aircraft), but the document is the only place where the African actors appear and it treats MPLA inaccurately. | Rewrite S638 (§5.1): name FNLA/GRAE and MPLA, show rivalry, replace "sertão", add African political agency. |
| **t5_conselho** | Best scene in the slice: two real speeches, three coherent positions, good outcomes. Minor clarity/accuracy fixes only. | Fix `parecer` → `Comentário` (S694), `governos próprios` → `órgãos próprios de governo` (S700), `luso-africano` sentence (S730), quotes and legal citations. |
| **t5_moreira** | Good personal-political choice with real cost in `manter`. Narrator sentence is ambiguous about who told whom what; `uns quantos colonos convencidos de que o Governo lhes pertence` contradicts the colonists wanting his head. | S756 rewrite in §5.5; S762: `...umas escolas abertas, uns quantos funcionários convencidos de que o Estado ainda pode ser reformado.` |

### 3.2 Endings contradict the state — make them flag-aware (P0)

`computeEndingId` aggregates flags, but the paragraphs of `abertura` and `punho` assert specific historical facts regardless of which flags produced the ending. Examples that a player can actually reach:

- **Abertura without schools/literacy:** `moreiraApoiado (2) + aberturaUniversitaria (2) + autonomiaAceite (2)` = 6 → `abertura`, even if the player chose `adiar` in t4_estudos. E69 still says `escolas a abrir em Angola e em Moçambique, um Código do Trabalho Rural que a OIT aceita estudar...`.
- **Punho without student repression:** `purga (1) + unitarismo (1) + moreiraTravado (1) + censura (1) + goaResistir (1)` = 5 → `punho`, even with `recuar` in t3_estudantes. E82 still says `os estudantes voltaram às aulas com medo das listas de expulsão.`
- **Guerra with real reforms:** a tie (`reform = hard = 4`) yields `guerra`; E96 `As promessas de reforma ficaram a meio` may be defensible, but check against `moreiraApoiado`/`alfabetizacao`.

**Fix:** build the paragraphs from clauses keyed to flags (as `extra` already is in E105-115). Concretely, in `getEnding` compose `abertura.paragraphs[0]` from a `base` plus clauses:

```ts
const schools = f.alfabetizacao ? 'escolas primárias a abrir em Angola e em Moçambique' :
  f.estudosGerais ? 'Estudos Gerais a abrir em Luanda e em Lourenço Marques' : null;
const code = f.moreiraApoiado ? 'um Código do Trabalho Rural que a OIT aceita estudar' :
  f.reformaControlada ? 'um Código do Trabalho Rural publicado com desconfiança' : null;
const autonomy = f.autonomiaAceite || f.federalismo ? 'um Conselho Ultramarino que admitiu escrever a palavra «autonomia»' : null;
const students = f.repressaoEstudantil ? null : 'estudantes que descobriram que a rua também é sua';
```

and join non-null clauses; in `punho.paragraphs[0]` replace `os estudantes voltaram às aulas com medo das listas de expulsão` with a neutral clause (`as universidades ficaram em silêncio`), adding the repression clause only `if (f.repressaoEstudantil)`. Also E114: `Os soldados angolanos são agora metade do Exército em campanha` → `Os soldados angolanos são já uma parte decisiva do Exército em campanha` (half came only by the end of the war, not 1962; [HD]).

Other ending notes:
- E69 `estudantes que descobriram que a rua também é sua.` → `estudantes que descobriram que a rua também é deles.` (agreement with mixed *estudantes*, optional).
- E70 `E talvez seja essa a lição deste ano:` is the only moralising phrase; replace with `A guerra continua, a PIDE continua, a censura continua, os colonos e os generais continuam à espreita. As reformas dentro do Estado Novo duram enquanto o chefe do Governo as quiser e conseguir. Fica uma semente — que pode crescer para a autonomia ou para a democracia, ou ser esmagada antes de dar fruto.` (cuts "talvez seja essa a lição" and keeps the ambiguity).
- E96 `Ainda é possível mudar esse destino. Mas este ano não foi ele a mudá-lo.` — good; keep.
- Titles: `A Cadeira Treme` (strong), `O Punho Fechado` (good), `A Guerra Instalada` (good), `A Semente` (softest). Optional sharper: `A Fresta` (an opening that can close again). If kept, `A Semente` is acceptable.

### 3.3 Concrete consequence rewrites (show, don't score)

**t2_goa — add a speech block (after S366) so the dilemma has a face:**

```ts
{
  kind: 'speech',
  speaker: 'Franco Nogueira',
  role: 'Ministro dos Negócios Estrangeiros',
  text: 'Senhor Presidente, não temos navios nem aviões que cheguem a Goa em socorro de ninguém. A União Indiana tem quarenta e cinco mil homens e nós alguns milhares. Resistir é uma ordem que só pode acabar de uma maneira; não resistir é uma rendição que este país não perdoa. Em Nova Iorque, pelo menos, ainda podemos obrigar o Conselho de Segurança a ouvir-nos.',
}
```

**t2_goa — distinguish the outcomes:**

- `resistir` S377: `Goa resiste trinta e seis horas. Ao meio-dia de 19 de dezembro, Vassalo e Silva decide render-se para evitar um massacre inútil e assina a rendição incondicional às 20h30.` → `A ordem era resistir até ao fim. Goa resiste trinta e seis horas; a 19 de dezembro, às 20h30, Vassalo e Silva desobedece e assina a rendição incondicional, alegando evitar um massacre inútil.` (Remove "ao meio-dia" [HD unverified].) Closing: `Em Lisboa, o Governo fala de traição; o governador será julgado e expulso do Exército. Nas casas dos soldados prisioneiros, reza-se e espera-se.`
- `poupar` S387: `Vassalo e Silva rende-se a 19 de dezembro, com Goa já perdida, e poupa os seus homens a um sacrifício sem sentido. A ala dura fala de humilhação; as famílias dos soldados respiram. O Estado da Índia está perdido — e o regime mostra, por uma vez, que sabe contar vidas.` → `Vassalo e Silva rende-se a 19 de dezembro, com Goa já perdida, e poupa os seus homens a um sacrifício sem sentido. A ala dura fala de humilhação e de traição; nas casas dos soldados que voltam, respira-se. O Estado da Índia está perdido — e, por uma vez, Lisboa poupou vidas e chamou-lhe rendição.`
- `apelo` S398: good as is (dry humour works); add `O veto soviético trava tudo; franceses e britânicos limitam-se a lamentar.` if you want the vote pattern concrete.

**t3_reformas — new hardline/colonist voice (after S529), to stop Moreira being the only speaker:**

```ts
{
  kind: 'speech',
  speaker: 'Voz das associações de colonos',
  role: 'Associação Comercial de Angola · parecer entregue ao Ministério',
  text: 'Senhor Presidente, o senhor ministro chama-lhe justiça. Em Malanje e no Huambo chamam-lhe ruína. Quem lavrou aquela terra não tem contrato escrito nem salário mínimo: tem uma dívida ao banco e uma família em Lisboa. Mexam no algodão e no café, e o Norte fica sem colonos. Sem colonos, não há quem pague a guerra.',
}
```
(Unnamed institutional voice avoids putting invented words into a named real person's mouth; or History Desk supplies a documented quote from a colonist association.)

**t3_estudantes `recuar` — keep Caetano's limits visible:** after `Caetano fica na reitoria, mais forte do que antes.` add `Agradece a Salazar em privado e não promete nada sobre a liberdade de associação: a Universidade fica protegida, não mais livre.` This keeps the man from becoming a cardboard liberal.

**t5_conselho `autonomia` S730:** `Em Nova Iorque, pela primeira vez, um luso-africano não é recebido como inimigo.` → `Em Nova Iorque, os diplomatas que pediam audiências começam a ser recebidos.` (The original is vague and "luso-africano" is unclear — who is this person?)

### 3.4 Titles

| Scene | Current | Verdict / suggestion |
|---|---|---|
| p_santa_maria | O paquete desaparecido | Keep. |
| t0_cassanje | A revolta da Baixa do Cassange | Documentary; optional sharper: **As sementes queimadas**. |
| t0_marco | O Norte de Angola | Generic; **A 15 de Março** (clean, date-as-title in the manner of *A Abrilada*). |
| t0_abrilada | A Abrilada | Keep; gloss in text. |
| t1_chegada | As primeiras tropas | Keep. |
| t1_onu | Nova Iorque condena | Keep. |
| t2_goa | Goa | Too bare; **Trinta e seis horas** (ties all three outcomes) or **O Estado da Índia**. |
| t2_balanco | O balanço do ano | Flat; **A mensagem de fim de ano** (names the decision). |
| t3_estudantes | A Cidade Universitária | Acceptable; optional **O Dia do Estudante** or **O luto académico**. |
| t3_reformas | O Código e os colonos | Keep. |
| t4_estudos | Estudos Gerais | Keep. |
| t4_guerra | A guerrilha aprende | Keep. |
| t5_conselho | O Conselho Ultramarino | Institutional-flat; **A trincheira jurídica** or **O parecer do Conselho**. |
| t5_moreira | O ministro incómodo | Keep. |

### 3.5 Openings and closings

Strong openings already: S13 (`O telefone toca antes das sete da manhã.`), S124, S190, S361. Weak openings and replacements:

- S248 `Chegaram a Luanda os primeiros contingentes.` → `LUANDA, MAIO DE 1961 — Chegaram os primeiros contingentes; o Norte continua às escuras.` (more like a military telegram; or keep "RELATÓRIO" and add a line of sender/stamp).
- S412 `O ano acaba em surdina.` — good; keep.
- S521 `Adriano Moreira tem pronto um Código do Trabalho Rural para as províncias de África: contrato escrito, salário mínimo, proibição das culturas obrigatórias, protecção das terras das comunidades.` — strong; keep (fix spelling).
- S694 `O Conselho Ultramarino reúne-se para rever a Lei Orgânica do Ultramar.` → `Em Outubro, o Conselho Ultramarino reúne-se para rever a Lei Orgânica do Ultramar.` — fine; keep after lowercase fix.
- S124 `A 15 de março...` — keep after rewrite (§5.1).

Strong closings to preserve: S271, S347, S507, S797. Weak closings to sharpen:

- S99 `Os colonos do Norte tomam nota: o Governo hesita.` — keep, it is good. Only cut "É pouco, e é tarde" (see §5.4).
- S440 `a guerra continua, e o Governo não disse quanto tempo.` — good.
- S730 `Em Nova Iorque...` — fix as above.
- S82 ending `O punho fecha-se com força — e é quando fecha que o braço começa a cansar-se.` — good; keep.
- S57(?) no.

### 3.6 Calendar and game-logic contradictions (P0)

1. **Turn 0 briefing vs scenes.** B30 is dated 9 March 1961, its lead is the Santa Maria's return (16 February) and its agenda lists the April coup. Meanwhile the first scene in the turn (t0_cassanje) is dated `Fevereiro de 1961`. A player receives a 9 March newspaper, then plays a February scene. **Fix:** date the briefing edition `Lisboa · quarta-feira, 1 de fevereiro de 1961 · 10 centavos`, lead `O SANTA MARIA CONTINUA DESAPARECIDO` (or `O MUNDO PROCURA O SANTA MARIA`), sub `Paquete não chegou a Miami. Governo fala em pirataria; Marinha e aliados procuram o navio no Atlântico.`, and rewrite items/agenda (§6.2). Then t0_cassanje `Fevereiro de 1961` follows naturally; t0_marco 20 March; t0_abrilada 13 April.
2. **t0_marco (20 March) outcome S153** says `A ordem sai a 13 de abril`. This is the date of the Aprilada and of Salazar's radio speech. Either move the scene to `12 de abril de 1961` (t0_abrilada is the night of 13 April; the scene order still works: council by day → coup night) or keep 20 March and phrase the outcome without a date, then put the 13 April quote in t0_abrilada's aftermath (or in the `forca` outcome as a flash-forward: `A 13 de abril, à noite, já com o Governo remodelado, Salazar anuncia pelo rádio...`). Recommendation: keep 20 March as the decision; rewrite S153 as: `A ordem sai nos dias seguintes, e a 13 de abril, à noite, Salazar anuncia ao país pelo rádio e pela televisão: «A explicação é Angola, e andar rapidamente e em força é o objetivo que vai pôr à prova a capacidade de decisão da Nação.» Nos dias seguintes, navios e aviões começam a despejar em Luanda os primeiros contingentes. O país percebe que há uma guerra; os que partem, também.` — and in t0_abrilada `assume`/`purga` outcomes add `À noite, Salazar explica ao país que assumiu a Defesa porque a explicação é Angola.` (so both branches fit).
3. **t0_cassanje date.** The strike began 4 January 1961; the armed repression ran February–March 1961. Set `dateLabel: 'janeiro de 1961'` if the decision is whether to crush the strike at birth (then the briefing of 1 February arrives *after* the decision — impossible), or keep `fevereiro de 1961` and word the document as the repression decision: the strike is in its fourth week, peasants have burned seeds/cut roads/killed a foreman, the company demands troops. The second option preserves briefing (1 Feb) → scene (February) → t0_marco (March) → abrilada (April). Recommend: keep `fevereiro de 1961`, rewrite S64 to past tense (`recusam-se a semear desde 4 de janeiro`, `já queimaram as sementes`, `Um capataz foi morto a 12 de janeiro` [HD]) and codex C155/C159 to say strike from 4 January, repression from early February. **Do not** write "Fevereiro" as the start of the revolt.
4. **B62 branch contradiction.** Fixed in §6.2.

---

## 4. Clarity to the player (what a non-Portuguese reader will not know)

| Term / line | Problem | Minimal fix |
|---|---|---|
| `as Necessidades` (S40, S223, B62, C56) | Metonym never explained. | S40 `Silêncio. A Marinha e as Necessidades resolvem o caso longe dos jornais.` → `Silêncio. A Marinha e o Ministério dos Negócios Estrangeiros — as Necessidades — resolvem o caso longe dos jornais.`; B62 `Franco Nogueira nas Necessidades` → `Franco Nogueira nos Negócios Estrangeiros`; C56 `sucede a Marcello Mathias nas Necessidades` → `sucede a Marcello Mathias à frente do Ministério dos Negócios Estrangeiros (Palácio das Necessidades)`. |
| **Cotonang** (S64, S68, S74, S99, S103, S525, S567, C159) | Never identified; sounds like a place or a person. | S64 `atacaram guardas da Cotonang` → `atacaram feitores da Companhia Geral dos Algodões de Angola (Cotonang)`. S68 add gloss: `É o algodão que sustenta a região: culturas obrigatórias — cada família obrigada a semear algodão para a companhia, a preços fixados por ela —, cadernetas de dívidas e entregas.` C159 expand (see §7). |
| `cadernos de trabalho`, `cadernos de encargos`, `só recebeu um caderno` (S68, S74, S87, S531) | Unclear; "caderno de encargos" is a public-works tender document, not a cotton term. | Replace with the period instrument (verify term with History Desk: `caderneta`): S68 `cadernetas`; S74 rewritten in §3.1; S531 `que só recebeu um caderno` → `que só recebeu uma caderneta de dívidas`; S87 `os cadernos voltam a encher-se` → `as cadernetas voltam a encher-se`. |
| **Abrilada** (S186-195) | Keyword only in title/eyebrow; non-Portuguese players won't connect "Abrilada" to an April coup attempt. Codex exists but no hook. | Add to the rewritten S190: `...para consumar a substituição — a que ficará a chamar-se a Abrilada.` And to S194: `Do lado de lá, ninguém disparou um tiro: a intentona de abril acabou numa sala, sem tiros e sem mortos.` |
| **Goa / Estado da Índia** (S355-366) | Why Goa matters, why now, why undefendable is only implicit. | Add to S361 after the first sentence: `Goa, Damão e Diu eram os últimos territórios portugueses na Índia, cercados por uma União Indiana que reclamava a sua devolução desde 1947; Lisboa recusava negociar.` |
| **4 de Fevereiro de 1961 / MPLA** (absent from S124-140) | The war's other founding date is missing from the scenes; MPLA appears only at S638 with no expansion and no codex entry. | In S128 after `A Libéria já pediu...`: `A 4 de fevereiro, em Luanda, grupos armados tinham atacado prisões e esquadras; o MPLA — Movimento Popular de Libertação de Angola — reivindica esse dia como o primeiro da luta armada.` |
| **FNLA / GRAE** (S638) | Acronyms unexplained; "um governo no exílio" unnamed. | Rewrite S638 (§5.1) with full names Frente Nacional de Libertação de Angola (FNLA) and Governo Revolucionário de Angola no Exílio (GRAE). |
| **sanzalas** (S294, S545) | Angolan term unknown to outsiders. | S294 `Nas fazendas e nas sanzalas` → `Nas fazendas e nas sanzalas — as povoações africanas —`; add codex entry or gloss once, then use freely. |
| **Reunião Inter-Associações / Dia do Estudante** (S464, B137) | Who banned what, and why students commemorate 24 March. | S464: `A Reunião Inter-Associações — o órgão que coordenava as associações académicas de Lisboa — decidiu desafiar a proibição.` Add in the document/codex: `O Dia do Estudante, celebrado a 24 de março, era a única data em que os estudantes podiam lembrar publicamente os seus mortos e reclamar autonomia associativa; o Ministério da Educação Nacional, de Lopes de Almeida, proibira as comemorações e mandara fechar a cantina.` [HD verify the historical meaning of 24 March before publishing.] |
| **ilhas adjacentes** (S694) | Glossed in S694 (`Açores e Madeira`) — good. Keep. | — |
| **luto académico** (S468, C205) | Already glossed as `greve às aulas`; good. | — |
| **Comité dos Sete** (S412) | Named without explanation. | `Em Nova Iorque foi criado o Comité dos Sete para tratar dos territórios sob administração portuguesa.` → `Em Nova Iorque, a Assembleia-Geral criou o Comité dos Sete para ouvir Portugal sobre os territórios sob administração portuguesa.` |
| **luso-africano** (S730) | Unclear category/person. | Replace per §3.3. |
| **Governo-Geral / governador-geral** (S361) | Fine with `Vassalo e Silva`; optionally add `(governador em Goa desde 1958)` [HD]. | Optional. |
| **"o senhor"** (S200) | Register, §2.2. | — |
| **RTP/Emissora Nacional** | Not needed in prose; if you add the 13 April broadcast, `pelo rádio e pela televisão` is enough. | — |

---

## 5. Sensitivity and historical rigour

### 5.1 Both sides seriously: give the African actors voice, politics and division (P0)

The product bible's pillar 2 ("liberation movements authored with equal rigour, their own logic and their own internal conflicts") is not yet honoured in the slice. Every speaking voice is a Portuguese state figure (Moniz, Lopes Alves, Moreira, Nogueira, Caetano, Costa Gomes). UPA, FNLA, MPLA and PAIGC appear only as threats or objects of intelligence reports; the Cassange peasants appear as a "cult" and a security problem. Concrete changes:

1. **S124 — remove the primitivist drumbeat and tell the documented event on both sides:**

   Current: `A 15 de março, ao som de tambores, milhares de homens armados de catanas e espingardas de caça atravessaram a fronteira do Congo e caíram sobre fazendas, povoações e postos no Norte de Angola. A União das Populações de Angola, de Holden Roberto, reclama a acção. As primeiras notícias são um catálogo de horror: famílias de colonos mortas, trabalhadores africanos mortos, casas queimadas, gente em fuga para o mato e para o Congo.`

   Replacement: `A 15 de março, a UPA — União das Populações de Angola, de Holden Roberto — lançou ataques coordenados sobre fazendas, povoações e postos do Norte de Angola. Muitos dos atacantes vieram do Congo; muitos eram trabalhadores das próprias roças, armados de catanas, espingardas de caça e algumas armas de fogo. Morreram famílias de colonos e famílias africanas, queimaram-se casas e colheitas, e milhares de pessoas fugiram para o mato e para o Congo. A UPA reivindica os ataques como o início da luta armada.` [History Desk to verify "milhares" against the 150,000-refugee figure and whether "armas de fogo" is accurate; the original "reclama a acção" must go regardless.]

2. **S175 — no flippancy:**

   Current: `E no Norte, a UPA passeia-se por povoações onde já não há bandeira portuguesa.`
   Replacement: `E no Norte, a UPA instala-se em povoações onde já não há bandeira portuguesa.`

3. **Add an African political voice in the scenes.** Cheapest: a `document` block in t0_marco after S140 quoting a documented UPA statement (History Desk can source Holden Roberto's 1961 statement, available in the UPA/GRAE/FNLA document collection at marxists.org — verify before quoting) and a `document` block or expanded narrator in t4_guerra:

   Current S638: `SITUAÇÃO EM ANGOLA — A UPA fundiu-se com outros grupos e formou a FNLA; em abril constituiu um governo no exílio. Mantém bases no Congo e reaparece onde não há tropa. O MPLA instala-se nos Dembos e em Luanda. As colunas portuguesas reocupam povoações de dia; à noite, o sertão é de quem o conhece. O dispositivo precisa de mais homens, ou de mais asas, ou de melhores olhos.`

   Replacement: `SITUAÇÃO EM ANGOLA — A UPA fundiu-se com o Partido Democrático de Angola e formou a FNLA (Frente Nacional de Libertação de Angola); em abril proclamou em Leopoldville o Governo Revolucionário de Angola no Exílio (GRAE), presidido por Holden Roberto. Mantém bases no Congo e reaparece onde não há tropa. O MPLA (Movimento Popular de Libertação de Angola), derrotado em Luanda em fevereiro de 1961, sobrevive em pequenos grupos nos Dembos e reorganiza-se no exílio; acusa a FNLA de se vender a Washington, enquanto a FNLA acusa o MPLA de servir Moscovo. Os dois movimentos disputam entre si quem fala por Angola. As colunas portuguesas reocupam povoações de dia; à noite, o mato é de quem o conhece. O dispositivo precisa de mais homens, ou de mais asas, ou de melhores olhos.` [HD verify FNLA/GRAE dates and the Dembos/Leopoldville details; note MPLA only reinforced Dembos from 1964 and Neto only escaped to Léopoldville in 1962 — the wording above is deliberately cautious.]

4. **Cassange — let the movement speak its own language and grievances** (S64):

   Current: `RELATÓRIO RESERVADO — Província de Angola, distrito de Malanje. Na Baixa do Cassange, os cultivadores recusam-se a semear. Queimaram as sementes de algodão e atacaram guardas da Cotonang. Por trás da recusa corre um culto, dizem que de Maria, que manda não trabalhar para os brancos. A companhia exige mão forte. A administração local pede instruções.`

   Replacement: `RELATÓRIO RESERVADO — Província de Angola, distrito de Malanje. Na Baixa do Cassange, os cultivadores recusam-se a semear desde 4 de janeiro. Queimaram as sementes de algodão, rasgaram cadernetas, cortaram estradas e atacaram feitores da Companhia Geral dos Algodões de Angola (Cotonang); um capataz foi morto. Dizem seguir «Maria» — um movimento religioso que mistura preces católicas e cultos do Congo — e recusam-se a pagar impostos e a trabalhar para os brancos. A companhia exige mão forte. A administração local pede instruções.` (Keeps the regime's bafflement without the broken syntax and without reducing the movement to "um culto".)

5. **Codex fiction flags for every real speaker** (quality-bar §7: only documented words in real mouths; invented dialogue must be flagged). Currently only `botelho` (C39) and `nogueira` (C58) carry `fiction` notes. Add the same one-line note to `moreira`, `caetano`, `vassalo` (if you add the speech), and any new real speaker. Example for Moreira: `fiction: 'Os discursos do Conselho de Ministros são ficcionados a partir das posições documentadas; as reformas, datas e diplomas são históricos.'`

### 5.2 Violence with weight, not spectacle (P0/P1)

- **S87 (esmagar):** `A revolta é esmagada em poucos dias. Há mortos que os boletins não contam. A Cotonang respira; os cadernos voltam a encher-se. Na Baixa do Cassange fica um silêncio novo, e a certeza, entre quem sobreviveu, de que o Estado só sabe responder de uma maneira.` → `A revolta é esmagada em poucas semanas. Companhias de caçadores e aviões da Força Aérea varrem e bombardeiam as sanzalas: os relatórios militares contam duzentos a trezentos mortos entre os revoltosos; missionários e a oposição falam em milhares. A Cotonang respira; as cadernetas voltam a encher-se. Na Baixa do Cassange fica um silêncio novo — e a certeza, entre quem sobreviveu, de que o Estado só sabe responder de uma maneira.` (Numbers are the documented range of estimates: 173 official; 200–300 in commanders' reports; much higher in Pélissier/anticolonial estimates — present as contested, cite in codex [HD].)
- **S110 (cotonang):** `A companhia e o administrador entendem-se como sempre: à bastonada. A revolta apaga-se sem chegar aos jornais de Lisboa. Em Luanda e na Baixa, ninguém a esquece.` → `A companhia e o administrador entendem-se como sempre: os capatazes e a polícia local tratam do assunto, e ao fim de umas semanas já ninguém fala da Baixa. Não houve inquérito, nem números, nem notícia — só um silêncio que em Luanda e na Baixa ninguém esquece.` ("à bastonada" makes atrocity sound like a schoolyard scuffle.)
- **S486 (reprimir) and the academic crisis** — `em maio, centenas de estudantes são detidos numa greve de fome na cantina` conflates two facts. Replacement: `Em maio, a polícia e a PIDE ocupam as universidades e detêm centenas de estudantes; na cantina da Cidade Universitária, estudantes presas fazem greve de fome.` (Casa Comum, comunicado das estudantes presas, 11 May 1962; total detentions 800–1,200 per sources [HD].)
- **Good already:** S124 lists settler and African dead together; C168 states both UPA killings and the scale of reprisals (but change `fazem dezenas de milhares de vítimas` → `matam dezenas de milhares de angolanos` — "vítimas" sanitises; and source the figures).

### 5.3 Real people — fairness and accuracy fixes (P0/P1)

| Person / file:line | Issue | Replacement |
|---|---|---|
| **Costa Gomes** S256-258 | In May 1961 he had just been dismissed as Army under-secretary for the Abrilada and sent to Beja; he could not be advising Salazar. He was a reform-minded officer who later publicly defended a political solution. | Preferred: move scene to `Junho de 1961` and replace speaker with `General Venâncio Deslandes`, role `Governador-Geral e Comandante-Chefe de Angola` (in office from 23 June 1961; he created the Estudos Gerais link and the "plano Deslandes"). Or keep May and use `General Monteiro Libório, comandante-chefe em Angola` (in office until June 1961). Keep Costa Gomes for a codex entry and later books. |
| **Américo Tomás** C25-29 | Name spelled `Thomaz`; role understated as `sobretudo simbólico`; "consagrou" garbled. | `name: 'Américo Tomás'`; paragraph 1 → `Almirante da Marinha, eleito Presidente da República em 1958 contra Humberto Delgado, candidato da oposição, numa eleição em que este denunciou fraude. Em 1959 o Governo aboliria o sufrágio direto, passando o Presidente a ser eleito por um colégio eleitoral.` Paragraph 2 → `O cargo é institucionalmente subordinado ao Presidente do Conselho, mas Tomás não é uma figura decorativa: em abril de 1961 recusa o pedido de Botelho Moniz para demitir Salazar e é decisivo no desfecho da Abrilada; em 1968 escolherá Marcelo Caetano para lhe suceder.` |
| **Salazar's residence** C18 | Wrong: he lived at Palacete de São Bento from May 1938, not "numa casa modesta perto de São Bento". | See §1.5. |
| **PIDE** C141 | `responsável pela censura, vigilância, prisão e interrogatório` — press censorship was a separate apparatus (Comissão de Censura, dependente da Presidência do Conselho desde 1944), not a PIDE department. | `Polícia política do regime, responsável pela repressão, vigilância, prisão e interrogatório de opositores, dentro e fora do país. A censura prévia à imprensa tinha aparelho próprio, dependente da Presidência do Conselho, e funcionava em paralelo com a PIDE.` (Add: PIDE created 1945, succeeded PVDE; colonial delegations Luanda, Bissau, Lourenço Marques.) |
| **Vassalo e Silva** C94 | `evitando um massacre inútil` states his justification as narrator fact. | `Perante a invasão indiana, desobedece à ordem de resistir até ao fim e assina a rendição incondicional a 19 de dezembro, alegando evitar um massacre inútil.` (Also S377: `alegando evitar um massacre inútil`.) |
| **Botelho Moniz / Abrilada** S190-194, C174-177 | Scene makes the plotters a vague "grupo de oficiais"; codex omits Costa Gomes, Beleza Ferraz, Gomes de Araújo, and the aim of removing Tomás; "Esta madrugada" invents a night action. | S190/194: rewrite per §3.4/§5.4: `Ao início da tarde, o Ministro da Defesa e um grupo de oficiais reuniram-se na Cova da Moura para consumar a substituição — é a Abrilada.` Add: `O plano era convencer o Presidente da República a demitir Salazar; quando Tomás recusou, alguns oficiais falaram em pronunciamento.` S194: `Botelho Moniz, Almeida Fernandes — o Ministro do Exército —, Vasco Lopes Alves, Ministro do Ultramar, e o subsecretário do Exército, coronel Costa Gomes, foram exonerados «a seu pedido», como dizia o decreto. Do lado de lá, ninguém disparou um tiro.` [HD confirm final ranks: Almeida Fernandes coronel, Costa Gomes tenente-coronel.] C177: `...Salazar demite o ministro da Defesa, general Botelho Moniz, o ministro do Exército, coronel Almeida Fernandes, o subsecretário do Exército, tenente-coronel Costa Gomes, e substitui o chefe do Estado-Maior-General; no mesmo dia assume a Defesa, Mário Silva o Exército e Adriano Moreira o Ultramar. A 4 de maio, Franco Nogueira assume os Negócios Estrangeiros.` |
| **Marcelo Caetano** S474, C66 | Caetano is well drawn as a regime insider protecting the University, but `recuar` makes him a liberal without limits; `primeiro-ministro` anachronism; resignation date right (5 April 1962). | Speech fixes §2.2; `recuar` outcome addition §3.3; codex fine; add `fiction` note for the invented dialogue. |
| **Franco Nogueira** C56 | "nas Necessidades" unexplained; otherwise fair and sharp. | See §4 and §1.4. |
| **Adriano Moreira** S200, S418, S531, S587, S700, S762 | Consistently the moral voice; needs self-interested calculation and his real limits (reform as weapon of war and of diplomacy; lusotropicalismo; his reforms did not give political rights). | Add to S531 or S587 a cold clause: e.g., S531 after `...não precisam de recrutar ninguém.` add `Não lhe proponho isto por altruísmo, Senhor Presidente: proponho-lho porque cada sanzala sem lei é uma base para a UPA.` Also add the colonist counter-voice (§3.3). S762: `uns quantos colonos convencidos de que o Governo lhes pertence` → `uns quantos funcionários convencidos de que o Estado ainda pode ser reformado.` |
| **Salazar** C17-20 | `A 13 de abril de 1961 assume também a Defesa Nacional` — historically correct; add the nuance that he held Defence until 1965? [HD verify], and keep the fiction note. | Small addition optional: `...depois da Abrilada; mantém a pasta da Defesa até 1965.` [HD verify]. |
| **Holden Roberto / Agostinho Neto / Amílcar Cabral** C101-112 | Accurate as far as they go; no codex entry for Neto/MPLA; Cabral entry ends in 1963 with no link to 1962. | Add MPLA/Neto entry and "UPA, FNLA e GRAE" entry (§7). |

### 5.4 No moralising narrator (P1)

The narrator is mostly dry and good. Lines that tell the player what to conclude:

- S99 `É pouco, e é tarde, mas em Lisboa fica registada a ideia incómoda de que a ordem não se compra só com força.` → `É pouco, e chega tarde para os que morreram nas semanas anteriores. Em Lisboa, a Cotonang protesta; os colonos do Norte tomam nota: o Governo hesita.` (replaces editorial "ideia incómoda de que a ordem não se compra só com força" with political consequences).
- S486 `Os jornais não dão uma linha. Pela primeira vez, uma geração inteira descobre na própria pele o que é o Estado Novo.` → `Os jornais não dão uma linha. Nos corredores das faculdades, os boatos correm mais depressa do que os comunicados; em Coimbra, a Associação Académica prepara o próximo.` (shows instead of announcing a generation's awakening).
- S387 `— e o regime mostra, por uma vez, que sabe contar vidas.` → cut; see §3.3 replacement.
- E70 `E talvez seja essa a lição deste ano:` → cut (see §3.2).
- Keep S36 `O mundo viu o regime humilhado.` — short, factual enough; keep S440 final sentence; keep S718 `os que pediam reformas dentro do regime ficam sem argumentos.` (consequence, not sermon).

### 5.5 History Desk verification register (before print)

All are concrete claims in the four files; mark `[HD]` in the tracker:

1. S8 date: when did Lisbon formally learn of the Santa Maria seizure (22–24 Jan 1961)? Ship: 600 passengers + 300 crew; 3rd pilot Nascimento Costa; stops La Guaira + Willemstad (Curaçao); Recife 2 Feb; Lisbon 16 Feb — confirmed (EN Wikipedia; Torre do Tombo; Revista da Armada).
2. S59/C159: Baixa do Cassange strike from 4 Jan 1961 (António Mariano, "Maria", "água de Maria", Kimbanguism); repression Feb–Mar (4 Feb 4th CCE moved to Malanje; air force; napalm disputed — DW says no napalm in first attack, other accounts say napalm used from PV-2 Harpoons); casualties contested: 173 official, 200–300 commanders' reports, 524 shot per Mons. Neves, Pélissier ~7,000, anticolonial ~10,000. Choose wording that presents estimates as estimates.
3. S146-153: exact wording and timing of 13 April 1961 speech (radio ~21h, TV ~1.5h later; newspapers 14 April). Quote confirmed: "A explicação é Angola, e andar rapidamente e em força é o objectivo que vai pôr à prova a capacidade de decisão da Nação."
4. S194/S213/S231/C177: 13 April 1961 decrees (Salazar Defence, Brigadeiro Mário Silva Army, Adriano Moreira Ultramar, replacing Botelho Moniz, coronel Almeida Fernandes, contra-almirante Vasco Lopes Alves; Costa Gomes and CEMGFA Beleza Ferraz also removed; Gomes de Araújo new CEMGFA); official formula "exonerados a seu pedido"; Aprilada aim included removing Tomás; Moniz met Elbrick.
5. S243-258: Costa Gomes role; choose Deslandes (23 June 1961) or Monteiro Libório (until June 1961).
6. S308: Res. 163 (9 June 1961) adopted 9-0-2, France and UK abstained, US voted in favour; text deplores "large-scale killings and severely repressive measures" and calls for facilities for a Sub-Committee; GA Res. 1603 (20 April 1961) had already declared Angola non-self-governing. `A delegação portuguesa já abandonou os trabalhos da Assembleia-Geral em protesto` — unverified; either source it or cut.
7. S356-398/C194-197: Indian operation 17–19 Dec 1961; Dabolim bombed; surrender signed 20h30 on 19 Dec after ~36 hours; ~45,000 Indian troops; ~3,000 Portuguese prisoners (verify); Vassalo e Silva tried and expelled; Salazar telegram wording "apenas poderá haver soldados e marinheiros vitoriosos ou mortos" (verify via published telegrams).
8. S412: Comité dos Sete created December 1961 (GA resolution 1699 (XVI), 19 Dec 1961? [HD]).
9. S464-507/C202-206: 24 March 1962 police in Cidade Universitária; Cantina closed 23 March; luto académico decreed 26 March; Caetano resigns 5 April; May occupation of universities, 800–1,200 detained; 11 May women's hunger strike in Cantina; role of RIA.
10. S521-567/C210-215: Código do Trabalho Rural = Decreto n.º 44 309, 27 April 1962 (not Decreto-Lei); revokes Código do Trabalho Indígena (Decreto n.º 16 199); Estatuto dos Indígenas revoked by DL n.º 43 893, 6 Sept 1961; Estudos Gerais by DL n.º 44 530, 21 Aug 1962; 1963 Lei Orgânica = Lei n.º 2119, 24 June 1963; ILO mission timing [HD]; 97% illiteracy source [HD].
11. S638: FNLA formed March 1962 (UPA + PDA); GRAE proclaimed March/April 1962; MPLA situation in 1962 (not "instalado nos Dembos e em Luanda").
12. S756: `Salazar ouviu dele, no regresso do plenário, que era impossível continuar a linha descentralizadora` — who told whom? Research note says Salazar refused the decentralising line; make the subject unambiguous [HD].
13. C17-18: Salazar Defence 13 April 1961; Palacete de São Bento residence 1938–1970; stroke Sept 1968.
14. C122: 1958 election figures official 758,998 vs 236,528 (~23–25%); direct suffrage abolished 1959.
15. C131: `nação plurirracial e multicontinental` — verify whether this is 1951 constitutional wording or later rhetoric.
16. C168: ~300 settlers killed, tens of thousands of African victims, 150,000 refugees — add sources to the dossier before the slice ships.
17. C214: order the reform chronology by date (Oct 1962 Conselho; 4 Dec 1962 Moreira dismissed; 1963 Lei Orgânica).

---

## 6. Briefings and the four newspapers

### 6.1 Overall diagnosis

- **All six editions are the same official paper.** `masthead` is `Diário da Nação` in every turn; the other three papers only exist as one-line report quotes in EN. The player never hears *A Hora*, *A Tribuna* or *Correspondência de Londres* in the briefing, where the front pages live. Add an optional field to the interface and render it:

```ts
export interface Briefing {
  // ...
  press?: { paper: string; line: string }[];
}
```

- **The editions are too generic.** Leads like `GOVERNO PREPARA O ANO DE 1962` (B89) could belong to any regime; the *Diário da Nação* should sound like the official salazarist morning paper: "nota oficiosa", "obra do Governo", "paz e progresso", "Portugal uno e indivisível", euphemism for war (`operações de pacificação`, `bandoleiros`, `terroristas`), Catholic piety, emigration notices, sport. Headlines all-caps are right; add a sub-headline in lower case, and dates/issue numbers.
- **Interface copy in `Screens.tsx`** is static: `Ano XXXV · N.º 10.412` and `Certificada pela Censura · Não se responsabiliza o jornal por doutrinas subversivas` never change. Vary issue number/date per turn, and verify the period censor formula with facsimiles (`Visto da Censura`? `Aprovado pela Censura`?) [HD].
- **Memos** all use the same neutral voice; period bureaucracy has more variety: `Informa-se Vossa Excelência…`, `Cumpre-me levar ao conhecimento de V. Ex.ª…`, `Pedido urgente de decisão`, numbered paragraphs, initials at the foot, stamps (`Reservado`, `Confidencial`, `Muito secreto`), `Assunto:`.

### 6.2 Per-turn fixes

| Turn | Current | Problem | Replacement / fix |
|---|---|---|---|
| **0** B30 | `edition: 'Lisboa · Quinta-feira, 9 de Março de 1961 · 10 centavos'`; lead `'O SANTA MARIA REGRESSA AO TEJO'`; sub `'Paquete entrou hoje em Alcântara. Governo reafirma autoridade do Estado.'` | Date 9 March vs lead of 16 Feb; agenda (B56) lists April coup; briefing arrives after the Cassange scene if that is dated February. | Edition → `'Lisboa · quarta-feira, 1 de fevereiro de 1961 · 10 centavos'`. Lead → `'O SANTA MARIA CONTINUA DESAPARECIDO'`. Sub → `'Paquete não chegou a Miami. Governo fala em pirataria; Marinha e aliados procuram o navio no Atlântico.'` Items: `Angola — 'Comunicado do Governo-Geral de Angola desmente boatos: «A calma reina no distrito de Malanje.»'`; `Mundo — 'Em Nova Iorque, crescem as pressões para que a ONU discuta a situação de Angola.'`; `Emigração — 'Milhares de portugueses continuam a partir para França e para o Brasil à procura de trabalho.'` Memo: subject `'Província de Angola — situação no Norte e na Baixa do Cassange'`, paragraph 1: `'Na Baixa do Cassange, os cultivadores recusam-se a semear algodão desde 4 de janeiro; a Cotonang pede mão forte. No Norte, chegam notícias de agitação da UPA a partir de bases no Congo.'` Agenda: replace `'A tentativa de golpe militar de abril'` with `'Os rumores em Lisboa e a disciplina nas Forças Armadas'` (foreshadows without spoiling). |
| **1** B60-85 | sub: `'Governo reorganizado: Salazar assume a Defesa. Moreira no Ultramar, Franco Nogueira nas Necessidades.'` | False on the `perdoa` branch (Salazar does not take Defence); "Necessidades"; "acção" in memo; date no day. | Make sub flag-dependent: `f.aberturaAbril1961 ? 'Governo de abertura nacional: Botelho Moniz mantém a Defesa. Moreira no Ultramar, Franco Nogueira nos Negócios Estrangeiros.' : 'Governo reorganizado: Salazar assume a Defesa. Moreira no Ultramar, Franco Nogueira nos Negócios Estrangeiros.'` Edition as §1.3. Memo line B81 `pede uma linha de acção: reocupação das povoações, defesa dos centros urbanos ou acção com guias locais.` → `pede uma linha de ação: reocupação das povoações, defesa dos centros urbanos ou atuação com guias locais.` |
| **2** B88-113 | lead `'GOVERNO PREPARA O ANO DE 1962'`; sub `'Ano marcado pela guerra em Angola e pela pressão internacional. Orçamento será discutido no Conselho.'` | Dull, and buries the Goa escalation that dominates the turn. | Lead → `'NOVA DELI AMEAÇA GOA: LISBOA NÃO CEDE'`. Sub → `'Nehru exige negociações sobre o Estado da Índia. Governo reafirma que Goa, Damão e Diu são Portugal.'` Item `Índia` can stay; memo stays (good). |
| **3** B116-141 | item `Ultramar`: `'Novo Código do Trabalho Rural provoca protestos de associações de colonos em Angola e Moçambique.'`; sub `'Reitor de Lisboa apela à calma.'` | Code is still an anteprojeto in February (published 27 April); Caetano didn't "appeal to calm", he protested the ban. | Item → `'Anteprojeto do Código do Trabalho Rural provoca protestos de associações de colonos em Angola e em Moçambique.'` Sub → `'Governo mantém proibição do Dia do Estudante. Reitor de Lisboa protesta contra a proibição.'` |
| **4** B144-169 | sub `'Governo estuda criação de estudos universitários em Angola e Moçambique.'`; item B154 uses `“ ”`; item Angola `'Movimento nacionalista anuncia governo no exílio.'` | Decree is ready, not "under study" (contradicts memo); curly quotes; unnamed movement. | Sub → `'Decreto que cria os Estudos Gerais Universitários em Angola e em Moçambique pronto para publicação.'` Item → `'A FNLA, de Holden Roberto, proclama em Leopoldville o Governo Revolucionário de Angola no Exílio (GRAE).'` B154 → `«ou mais homens, ou mais asas, ou melhores olhos».` |
| **5** B172-197 | solid; minor | `Correntes unitarista, federalista e autonomista` vs research note's `integracionistas`, `federalistas`, `realistas`. Keep the scene's terms but align with History Desk's final labels. | Add `(Açores e Madeira)` after `ilhas adjacentes` in B193. Good period touch already: `Crise em Cuba mantém o mundo em suspenso.` |

### 6.3 The four newspapers: voice bible + sample lines

Define each paper once (masthead strapline or codex) and never let them sound alike:

- **Diário da Nação** — official morning broadsheet of the "situação", 10 centavos, 6 pages, "Ano XXXV". Voice: solemn, euphemistic, enumerative, Catholic-patriotic; headlines in caps with a lower-case sub; phrases: `nota oficiosa`, `obra do Governo`, `a Nação una e indivisível`, `paz e progresso`, `forças da ordem`, `terroristas`, `províncias ultramarinas`. Never reports bad news first; buries it in the last column.
- **A Hora** — Lisbon evening popular daily, 50 centavos, 4 pages, lives under prior censorship. Voice: human-scale, oblique, letters to the editor, court cases, weather, football, emigration ads; says the truth by what it omits or prints in three lines at the bottom of page 4. Never announces its own censorship in a headline (the current EN line `Censura corta 3 das 5 páginas` is meta, not in-world).
- **A Tribuna (circular clandestina)** — two-page cyclostyled underground sheet (opposition left/republican-socialist), dates rare, numbered slander-free paragraphs, "Operários e estudantes!", concrete facts the official press suppresses. Voice: clipped, indignant, organised; quotes workers' and soldiers' letters.
- **Correspondência de Londres** — typescript bulletin of a Portuguese exile/diplomatic correspondent in London (define: *boletim confidencial de um correspondente português em Londres*, 4 pages, subscription). Voice: dry British understatement, compares Lisbon to *The Times*/*The Guardian* and to Westminster gossip, reads the UN, NATO and the City; ironic, never passionate.

**Suggested replacements for EN lines (the same four voices in the quarterly report):**

- EN 591-597 *Diário da Nação*: keep both lines, add period colour: low control → `'GOVERNO REAFIRMA DETERMINAÇÃO: «Portugal não recua em Angola»'`; high control → `'ESFORÇO DE GUERRA: «A ordem avança em Angola»'` — fine.
- EN 599-604 *A Hora*: low opinion → `'«Não sabemos o que se passa em Angola», escreve uma mãe numa carta à redação. O jornal publica-a na página 6, entre a meteorologia e o resultado do Benfica.'`; high opinion → keep `'Carta de um leitor: «Quem paga esta guerra somos nós — e os que não voltam.»'` (good).
- EN 606-610 *A Tribuna*: keep both lines (good); maybe add a masthead detail `'A Tribuna (circular clandestina, 2 páginas)'`.
- EN 612-617 *Correspondência de Londres*: low international → `'«Lisboa está cada vez mais só em Nova Iorque. Em Londres, os jornais falam de Angola em coluna interior — e de Goa na primeira página.»'` (replaces `compassar as condenações`, odd verb); high international → keep `'«Em Nova Iorque, a delegação portuguesa começa a ser ouvida com mais atenção. Não por simpatia — por curiosidade.»'` (excellent).

**Sample press strip for the briefing (`press` field), one per turn:**

| Turn | A Hora | A Tribuna | Correspondência de Londres |
|---|---|---|---|
| 0 (Fev 1961) | `«Angola: calma nas províncias», garante o Governo-Geral. Na página 4, o anúncio de um vapor para França — e 312 passageiros.` | `«O algodão da Baixa do Cassange é pago a preço de fome. Camponeses queimam sementes e rasgam cadernetas. Quem responde por eles?»` | `«Em Londres, o caso Santa Maria ocupa as primeiras páginas há uma semana; em Lisboa, o Governo fala de pirataria. Whitehall estuda o precedente.»` |
| 1 (Mai 1961) | `«Chegaram os primeiros soldados a Luanda», diz o Governo. As cartas dos leitores falam de filhos de vinte anos e de passagens para França.` | `«Já vão tropas para Angola — e ainda ninguém explicou ao País o que se passou em Malanje e no Norte. O silêncio da Cotonang é o silêncio do Estado.»` | `«O Conselho de Segurança prepara nova resolução sobre Angola. Em Washington, o Departamento de Estado fala em «reformas» — Lisboa ouve e não responde.»` |
| 2 (Set 1961) | `«Nova Deli fala de Goa», titula em primeira página. Nas outras, o preço do bacalhau e o trânsito na Baixa.` | `«Anatema contra o colonialismo em Nova Iorque; em Lisboa, o Governo responde com a Constituição. Goa, Damão e Diu são as próximas vítimas — ou o próximo pretexto.»` | `«Nehru não é homem de ameaças vãs. Em Londres, Whitehall lembra que o Tratado de Windsor não cobre Goa; em Lisboa, ninguém quer ouvir.»` |
| 3 (Fev 1962) | `«Proibido o Dia do Estudante», avisa o Ministério. A Cidade Universitária está calada; em Coimbra, os estudantes falam em luto académico.` | `«O Governo proíbe o Dia do Estudante e fecha a cantina. Os estudantes de Lisboa e Coimbra votam greve às aulas. A Universidade não é um quartel — ou é?»` | `«Londres olha para a crise universitária em Lisboa com cepticismo: um reitor do regime contra o Governo. Em Nova Iorque, a questão colonial volta à Assembleia-Geral.»` |
| 4 (Jun 1962) | `«Estudos universitários em Angola e Moçambique», promete o Governo. Em Lisboa, as associações de estudantes continuam sem sede e sem jornal.` | `«Continuam as prisões, os despedimentos, as culturas obrigatórias. O Ultramar é uma fazenda e Lisboa, a casa do feitor.»` | `«A FNLA de Holden Roberto proclama governo no exílio em Leopoldville; em Washington, há quem o receba. Moscovo e Pequim tomam nota.»` |
| 5 (Out 1962) | `«Crise em Cuba: o mundo em suspenso», titula. Nas cartas, fala-se de Goa outra vez — e do preço do pão.` | `«O Conselho Ultramarino discute a Lei Orgânica entre portas. Moreira quer autonomia; os colonos querem a sua cabeça. O País não sabe nada disto — e é assim que o Governo gosta.»` | `«A crise dos mísseis de Cuba empurra Angola para as páginas interiores. Lisboa oferece as Lajes e reza para que Washington se lembre. Whitehall, discreto, fala de «compreensão».»` |

(These are suggestions to give distinct voices; History Desk should check every factual reference — e.g., the Lajes base and the timing of the Cuba crisis, October 1962.)

---

## 7. Suggested "arquivo" codex entries and flavour documents (for later)

Twelve codex entries and three flavour documents, ordered by usefulness to the existing slice:

1. **Cotonang — Companhia Geral dos Algodões de Angola** *(Instituições e termos)*. Luso-Belgian cotton company founded in 1926, concession holder in the Malanje–Lunda zone from 1947; compulsory cotton, fixed prices, company stores and cadernetas. Explains the economy behind Baixa do Cassange and why the company's demands weighed on Lisbon.
2. **Culturas obrigatórias e cadernetas** *(Instituições e termos)*. How forced cotton worked in practice: the company assigned a plot, supplied seed, bought the crop at below-market prices and recorded debts and deliveries in the caderneta. Two lines that make the "caderno" the scene keeps mentioning concrete and document its legal basis.
3. **Agostinho Neto e o MPLA** *(Pessoas)*. Poet and physician, honorary president of the MPLA while in prison; the 4 February 1961 attacks in Luanda and the MPLA claim; his escape to Léopoldville in 1962 and the rivalry with FNLA/GRAE. Fills the biggest codex gap in the slice (the MPLA has no entry).
4. **UPA, FNLA e GRAE** *(Instituições e termos)*. From UPA (Holden Roberto) to the FNLA merger with the PDA (March 1962) and the GRAE proclaimed in exile (April 1962); support from Kinshasa/Washington versus MPLA's Soviet/Cuban ties. Explains the document in t4_guerra and why "the enemy" is plural.
5. **O movimento de Maria e o 4 de Janeiro** *(Cronologia e lugares)*. António Mariano, Kimbanguist and Catholic prophecy, "água de Maria", refusal of cotton and taxes in the Baixa do Cassange; the strike of 4 January 1961 and the air-and-infantry repression of February–March. Gives the peasants a name, a language and a grievance instead of "um culto".
6. **O Estatuto dos Indígenas e a reforma de 1961** *(Instituições e termos)*. The dual legal regime (indígenas vs assimilados), forced labour and the 1954 Estatuto; Decreto-Lei n.º 43 893 of 6 September 1961 abolished it, but did not give most Africans political rights. Context for Moreira's "reformas" and their limits.
7. **As ilhas adjacentes — Açores e Madeira** *(Instituições e termos)*. Their special administrative statutes under the Estado Novo (juntas gerais, limited autonomy) and the 1962 proposal to study a similar statute for Cabo Verde. Essential to understand Moreira's argument at the Conselho Ultramarino.
8. **O Conselho Ultramarino e a Lei Orgânica do Ultramar** *(Instituições e termos)*. Advisory body and the Lei Orgânica of 1953; the October 1962 parecer on decentralisation, federalism and Cabo Verde; the 1963 revision (Lei n.º 2119) that denied political autonomy. Explains what the player is deciding in t5_conselho.
9. **O "Comentário" de Marcelo Caetano** *(Cronologia e lugares)*. The text attributed to Caetano proposing a federal solution (chambers, provincial representation); how it circulated in 1962 and why "federalismo à Caetano" became a term of abuse. Ties the Caetano of the Conselho to the Caetano of the student crisis.
10. **O Dia do Estudante e a Reunião Inter-Associações** *(Cronologia e lugares)*. What 24 March meant, the RIA and the Cantina, the Estádio Universitário plenaries, the "luto académico" in Lisbon and Coimbra, Caetano's resignation (5 April), the May detentions and the women's hunger strike. One entry that makes the academic crisis comprehensible.
11. **A censura e o exame prévio** *(Instituições e termos)*. The censorship apparatus under the Presidency of the Council (since 1944), the Comissão de Censura, cuts and "vistos", and the difference between prior censorship and PIDE repression. Lets the player read the newspapers and the memo stamps as instruments, not decoration.
12. **A emigração para França** *(Instituições e termos)*. Mass economic emigration in the 1950s–60s, remittances, clandestine departures and draft evasion; why every briefing has a column about boats to France and Brazil. Grounds the home front that pays for the war.
13. **Flavour document — "Relatório da Cotonang ao Ministério do Ultramar" (janeiro de 1961)**. A one-page facsimile on company letterhead: cotton output figures, "indisciplina" in the Baixa, a request for troops and "mão forte"; paired with the t0_cassanje document. Shows colonial economy and state capture in the company's own words (marked fiction/period reconstruction).
14. **Flavour document — "Telegrama do Governo-Geral de Angola ao Ministério do Ultramar" (4 de fevereiro de 1961)**. A teleprinter sheet with stamps and truncated lines reporting attacks on Luanda prisons and the Baixa unrest; a visual and textual contrast to the Diário da Nação of the same week.
15. **Flavour document — "Carta de uma estudante de Lisboa a uma amiga de Coimbra" (maio de 1962)**. A handwritten letter with censor's blacked-out lines and an ink stamp ("Visto — Censura"), describing the Cantina, the hunger strike and the silence of the newspapers. Puts the student crisis in a personal voice without spectacle.

---

## 8. Quick priority checklist

**P0 (before showing outside the studio):** §1.2 orthography; §1.3 months lowercase; §1.4 guillemets; §1.5 decree numbers/names; §2.1 narrator "tu"; §2.2 dialogue address; §3.2 flag-aware endings; §3.6 calendar/speech/date contradictions; §6.2 turn 0/1/3/4 briefing fixes; §5.1 S124/S175/S638 and African voice; §5.2 Cassange weight; §5.3 Costa Gomes, Tomás, Salazar residence, PIDE/censorship, Abrilada; §4 Cotonang/Necessidades/Abrilada/Goa.

**P1 (literary gain):** §3.1 scene-specific hardening; §3.3 speech block for Goa and colonist voice in t3_reformas; §3.4 titles; §5.4 de-moralising; §6.3 four-paper voice bible and `press` strip; EN press lines.

**P2 (polish):** §3.5 openings/closings; codex entries 1–15; extra period details in memos; interface newspaper issue numbers.

---

## Sources consulted for the factual checks in this review

- Santa Maria: Wikipedia EN "Santa Maria hijacking"; Torre do Tombo virtual exhibition "O assalto ao 'Santa Maria'"; Revista da Armada via RSM.
- 13 April 1961 speech and Aprilada: Luís Nuno Rodrigues, "Militares e Política: a Abrilada de 1961 e a Resistência do Salazarismo", *Ler História* 65 (2013), journals.openedition.org/lerhistoria/447; RTP Ensina "Para Angola, rapidamente e em força"; Arquivo Histórico da Presidência da República, decree of 13-04-1961; Museu da Presidência (Américo Tomás biography).
- Baixa do Cassange: John P. Cann, "Baixa do Cassange — Catalyst for righting a wrong", *Revista Militar*; "Greve da Baixa do Cassange", Wikipédia PT; DW "Angola: Revolta da Baixa de Cassange foi há 60 anos" (4 Jan 2021); guerra colonial.pt "Cassange um acontecimento exemplar".
- Goa: RTP Ensina "Ocupação de Goa, Damão e Diu pela União Indiana"; Museu do Aljube "Operação Vijay"; BNP Vassalo e Silva collection note.
- Academic crisis 1962: "Crises académicas do Estado Novo", Wikipédia PT; esquerda.net "Crise de 1962"; *Ler História* 617; Casa Comum (comunicado das estudantes presas na cantina, 11 May 1962).
- Código do Trabalho Rural: Diário da República, Decreto n.º 44 309, de 27 de abril de 1962; Lei n.º 2119, de 24 de junho de 1963 (Wikipédia PT); Decreto-Lei n.º 43 893, de 6 de setembro de 1961 (DRE).
- Costa Gomes: Museu da Presidência biography; Ler História 447.
- Resolução 163: UN Digital Library voting record (S/PV.956, 9 June 1961) and Refworld text.
- Censura: "Censura em Portugal", Wikipédia PT; RTP Ensina "Censura prévia".
- Salazar residence: "Palacete de São Bento", Wikipédia PT (residence May 1938–July 1970).
- FNLA/GRAE/MPLA: African American Registry (Holden Roberto); "Governo Revolucionário de Angola no Exílio", Wikipédia PT; EBSCO/Country Studies on MPLA in Dembos; "Frente Nacional de Libertação de Angola", Wikipédia PT.
