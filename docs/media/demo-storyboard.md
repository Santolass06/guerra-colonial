# Gameplay demo storyboard — 20–30 s GIF / video

Practical shot list for a short README / social demo recorded from the running app after the next build.
Target: **8 shots, 29.5 s master cut** (plus a 20 s cutdown). Capture at **1440×900, 30 or 60 fps**, no browser chrome, pointer kept still unless clicking.

- **Interactive run (`Novo Governo`):** shows real choices, request cards and consequences.
- **Guided run (`A História Original`):** deterministic, no choices ("Modo guiado — a História segue o seu curso…"). Fastest for clean, repeatable footage of any year; switches the council screen to «A História segue o seu curso».
- **Suggested capture setup:** two prepared saves in `npm run dev` / `npm run preview` (Playwright `recordVideo`, 1440×900) — (1) a fresh 1961 run for shots 1–4 and 6, (2) a mid-campaign save at 1964 I (Tridente available) or a 1974 run for shots 5 and 7. If live capture slips, the stills in `proof/` named below are usable as animatic/B-roll placeholders.

## Master cut (29.5 s)

| # | Time | Screen / action | Caption (PT, pre-AO90) | Source / reference |
|---|------|-----------------|------------------------|--------------------|
| 1 | 0.0–2.8 | **Start screen.** Green cover, gold «Quinto Império», «História de Semi-Ficção Portuguesa». Slow 6% push-in; pointer drifts to «Novo Governo» (or «A História Original»). | `Quinto Império — História de Semi-Ficção Portuguesa` / `Livros I–VI · 1961–1976` | `proof/01-start.png` (older build: confirm the «A História Original» button is visible in the new capture) |
| 2 | 2.8–6.0 | **Prologue letter → briefing.** Click «Abrir o gabinete»; cut to «janeiro — abril de 1961». Hold on the framed *Diário da Nação* front page («O SANTA MARIA CONTINUA DESAPARECIDO»), tilt down to «Situação em Angola» and the «RESERVADO» memo. | `Um governo novo. O Ultramar em chamas.` | `proof/02-prologue.png`, `proof/05-briefing-1961-I.png` |
| 3 | 6.0–10.2 | **Scene beat by beat.** Prologue scene: dialogue blocks appear on click, speaker portrait in view; pick a choice; hold on the «alguns dias depois» interlude card (Dr. Nuno de Vasconcelos / D. Helena de Sousa) and the consequence text. | `Cada decisão tem rosto. E consequência.` | `proof/03-scene-santa-maria.png`, `proof/04a-interlude-scene-santa-maria.png`, `proof/04b-scene-santa-maria.png` |
| 4 | 10.2–13.8 | **Conselho de Ministros** — «As decisões do trimestre». Pan across requester portraits («Pedidos do trimestre», 0/7 answered), click one option («Conceder em parte»), show contingent / «Esforço e doutrina» splits, then «Fechar o Conselho e aguardar o relatório →». Guided variant: «A História segue o seu curso» with «Decisões históricas do trimestre». | `Pedidos, orçamento, tropas: governe.` | `proof/08-warroom-requests.png`, `proof/09-warroom-filled-t0.png`; guided: capture fresh |
| 5 | 13.8–17.8 | **Teatro de Operações — Tridente.** 1964 operation: schematic map of Guiné · arquipélago de Como, phase rail («Fase 1 · O desembarque», «Fase 2 · Cachil e a retirada»), animated route and text beat; cut to «Verificação da fase» card (progress, outcome, «História alternativa» badge only if the recorded plan diverges). | `Planeie a operação. Viva o desfecho.` | `proof/71a-theatre-beat-tridente-teatro.png`, `proof/theatre-preview-02-launch.png`, `proof/theatre-preview-03-verify.png` |
| 6 | 17.8–20.3 | **Report.** «Relatório de situação — 1961 · I»: «O que se passou», «Indicadores nacionais» bars, «Ecos na imprensa». Quick 8% push-in, no scrolling. | `O país responde. Números e nomes.` | `proof/10-report-t0.png` |
| 7 | 20.3–24.3 | **PREC.** Cut on the 1974 briefing «A Hora Nova» (April–September 1974); click «Abrir o Conselho de Ministros →» → «As decisões do período» with PREC currents and decisions; one 1 s beat on a PREC scene caption. | `1974. A guerra acaba. A revolução começa.` | `proof/80-briefing-prec-1974.png`, `proof/prec-preview-03-decisions.png` |
| 8 | 24.3–29.5 | **Epilogue → end card.** Ending title + «As suas decisões» / «O que fica para depois de 1974» (or 1976); 0.8 s glimpse of the Archive (optional B-roll); dissolve to a static end card using `docs/media/hero.png` with `Cada decisão deixa marca.` and `github.com/Santolass06/guerra-colonial`. | `Cinco finais para 1961–74. Mais cinco depois da revolução.` → end card: `Cada decisão deixa marca.` | `proof/15-epilogue.png`, `proof/15b-epilogue-full.png`, `proof/prec-preview-04b-ending-full.png`, `proof/12-archive.png` |

**End-card counts:** five 1961–74 endings (`abril`, `acordo`, `democracia`, `punho`, `junta`) lead to the epilogue; the three open ones continue into PREC, which adds five post-PREC endings and the two 1974 dark epilogues. Caption: «Cinco finais para 1961–74. Mais cinco depois da revolução.» — safe and accurate.

## 20 s cutdown

Keep shots **1 → 2 → 4 → 5 → 7 → 8**: 1 (2.2 s), 2 (2.4 s), 4 (3.4 s), 5 (3.8 s), 7 (3.2 s), 8 (5.0 s). Drop the scene beat and the report; the council, the theatre map and the PREC/ending carry the loop.
For a square/vertical cut, reframe each shot around the dominant column (title lockup, newspaper, map, ending title) and keep the caption above the safe area.

## Captions & finishing

- Style: lower third on a paper strip `#f7f0e0` (92% opacity), ink `#1f1b16`, oxblood accent `#7c2d23`, EB Garamond italic for the line, Barlow Condensed small caps for the kicker; 56–64 px at 1440×900. Fade in/out 0.25 s; keep each caption on screen at least 1.6 s.
- Transitions: hard cuts inside a flow (letter → briefing, council → report), 300 ms cross-dissolve between chapters. One subtle stamp/boom accent on the end card.
- Audio: procedural score and paper/stamp/click effects from the app (record tab/system audio); duck music −6 dB under captions. If the audio is silent, ship as GIF/MP4 without music rather than adding unlicensed tracks.
- Polish checks before export: no English fallback notices («… mantém-se em português nesta versão»), no error toasts, no empty war room, pointer hidden while holding; PT captions follow pre-1990 orthography (acção, objectivo, actual, etc.); file size target: GIF ≤ 8 MB at 1280×800/15 fps, MP4 (H.264, yuv420p, faststart) preferred for README embeds.
- Ending frame: export one clean 1600×800 still of the end card and reuse `docs/media/hero.png` / `hero-en.png` so the demo and README share the same lockup.
