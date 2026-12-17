# Sound & Atmosphere Brief — v1

Date: 2026-12-16. Owner: Sound & Atmosphere lead. Status: production-ready brief for the vertical slice **“1961 · O Ano Horrível — Livro I (1961–1962)”**. **Update 2026-12-17:** the game now spans Livros I–VI (1961–1976, 35 turns, 7 final endings); procedural audio v0 is implemented behind cue IDs, but the recorded-score cue list and ending mappings below still target the slice and must be revised for the 10 ending families before commissioning (flagged by Production & Release, `plan/production-log.md`).
Applies to: `src/App.tsx` phase machine, `src/ui/*`, `src/content/era1961/endings.ts`. Does not modify product code.
Companions: `plan/product-bible.md` (§4 pillar 6, §7 tone), `plan/quality-bar.md` (§6 accessibility, §8 music standard, §9 Sound done), `README.md`.

**CEO brief:** “música intrigante, relaxante e pensativa” — intriguing, relaxing, thoughtful; Suzerain-style polish. Current gap: no audio at all.

---

## 0. Executive summary

- **Seven cue families, eleven music files**: a single hummable motif (the *Motivo da Cifra*) carried across Title, Office/Prologue, Morning Edition, Council/Dialogue, War Table, Quarter's Reckoning, and four epilogue variants keyed to the existing `endingId` values (`abertura`, `guerra`, `punho`, `golpe`).
- **Music is a bookend, not wallpaper.** The game is a reading game: long passages run on office/press room tone plus tactile paper-and-stamp SFX. Looping music plays on Title, Prologue, Briefing and War Room; Scene, Report and Epilogue cues are composed foreground-plus-thinning-coda and yield to ambience. Only tension tiers keep a quiet bed under a scene.
- **Tension is felt, not shouted.** Two cues (Council, War Table) carry a sample-locked *Base* + *Tension* stem pair driven by a pure `tensionTier(state)` helper derived from existing `coupRisk` and meters — no simulation changes. Tension means low strings, pedal points, semitone shadow, shortwave static — never marches, brass fanfares, or “Hollywood Africa”.
- **Zero new dependencies.** A ~300-line typed Web Audio engine in `src/audio/` (lazy `AudioContext`, four buses, duck + low-pass, fades, SFX audio sprite, streamed one-shots) covers everything; no Howler/Tone.js needed.
- **Fully mute-safe, autoplay-correct, loudness-checked.** Sound unlocks on first gesture only; Master/Music/SFX/Ambience sliders, Mute and “Sons reduzidos” persist under the existing `guerra-colonial-settings-v1` key with backward-compatible migration. Every asset is delivered in `.ogg` + `.m4a`, true peak ≤ −1 dBTP, integrated loudness −16.5 to −22 LUFS depending on role.

---

## 1. Creative direction

### 1.1 What we learned from the references

| Source | What they do (verified) | What we take | What we refuse |
|---|---|---|---|
| **Suzerain** — composer & sound designer James Spence; 26-track OST; themes named after states (*Optimism, Scandal, Critical, Diplomacy, Suspense, Summary, Downfall…*) | Spence composed all music and designed Prologue and UI SFX; worked from “narrative instruction” for each in-game month ([ModDB, 2019](https://moddb.com/games/suzerain/news/introducing-james-spence), [Bandcamp](https://jamesspence.bandcamp.com/album/suzerain-original-soundtrack)). Core-theme approach: post-rock/ambient, “more human, guitar-driven soundscape… to reflect Anton himself”, no bombastic score ([Steam news, 11 Jun 2025](https://store.steampowered.com/news/app/1207650); [Torpor 2025 Broadcasts](https://torporgames.com/2025-broadcasts)). Post-launch they reworked music implementation to make the “audioscape more dynamic”, added tracks incl. a hidden suspense cue ([Torpor 2021 Broadcasts](https://torporgames.com/broadcasts-2021)), recorded voices for special 2.0 moments and the national anthem ([Torpor 2023 Broadcasts](https://torporgames.com/2023-broadcasts)), and later had the themes recorded by Filmorchester Babelsberg. Reviews praise the intelligent calming→intense flow ([Redbrick](https://redbrick.me/review-suzerain)) but criticise looping tracks too long and minimal sound design ([TheXboxHub](https://thexboxhub.com/suzerain-review), [3rd-strike](https://3rd-strike.com/suzerain-review)). | Emotion-named core cues; guitar-led, human, un-bombastic identity; narrative-directed per-phase cues; shipped UI SFX as part of the identity; revisit implementation after launch. | Long single loops that wear out; minimal UI feedback; copying the post-rock electric-guitar sound — our identity is Portuguese acoustic/chamber + office machinery, not Sordland. |
| **Papers, Please** — Lucas Pope | With no budget for wall-to-wall music, Pope focused on ambience and triggered booth sounds; the rubber stamp is a “solid THUNK” on mouse-down, papers rustle, keys ping; theme is a bookend on the title screen ([Gamasutra/GD Road to the IGF](https://gamedeveloper.com/design/road-to-the-igf-lucas-pope-s-i-papers-please-i-), [devlog](https://fguillen.github.io/PapersPleaseDevlogScrap)). | Tactile, dry, physical SFX make a document interface feel good; music can be a bookend; stamps land on press, not release. | — |
| **Frostpunk / This War of Mine** — Piotr Musiał | Frostpunk: “frozen” stretched sound beds; emotional layer carried by a string quartet (viola/cello focus); themes evolve with instrumentation; Musiał distinguishes “vertical” stem/bridge adaptivity from over-fragmented horizontal interactivity and warns against over-scripting player feeling ([interview pt 1](https://ustatkowanygracz.pl/piotr-musial-interview-part-1), [pt 2](https://ustatkowanygracz.pl/piotr-musial-interview-2)). This War of Mine: raw, slightly unpolished electric guitar + ambient soundscapes; shelter music is “comforting” to contrast with night suspense; they tried region-specific Balkan instruments and returned to universal guitar ([Black Screen Records, 2025](https://blackscreenrecords.com/blogs/news/this-war-of-mine-piotr-musial)). | Two-layer vertical adaptivity only (calm base + tension stem); comfort/office as home base contrasted with crisis; leave emotional space rather than over-directing; avoid region-marker instrumentation as shortcut. | Fully generative/fragmented systems; regional “flavour” instruments used as texture. |
| **Crusader Kings III** — Andreas Waldetoft, Philip Wareborn | Recorded a deep palette of period instruments (bagpipes, hurdy-gurdy, etc.) and built a dynamic music system ([Dev Diary #32: Going Medieval on Audio](https://www.crusaderkings.com/news/dev-diary-32-going-medieval-on-audio); [waldetoft.com](https://andreaswaldetoft.com/)). | Authentic period timbres recorded or played properly; a dynamic system only as deep as the content needs. | Endless epic-strategy bombast. |
| **80 Days** — Laurence Chapman (inkle) | Single strong theme written to Jon Ingold’s brief “bold, stark, and somewhere on the borders of jazz”; memorable melodic identity in a text-first game ([Laurence Chapman](https://laurencechapman.com/), [inkle press kit](https://www.inklestudios.com/press/80days/)). | One memorable main theme; travel/phase cues as variations of it. | — |
| **Cultist Simulator** — Maribeth Solomon, Brent Barkman, Micky Erbe | Text/card-table interface; atmospheric, arcane OST released separately ([Weather Factory Bandcamp](https://weatherfactory.bandcamp.com/album/cultist-simulator-ost), [Steam OST](https://store.steampowered.com/app/988320/)). | Mood-led score; the table is the stage, so tactile object sounds carry minute-to-minute feedback. | — |
| **Return of the Obra Dinn** — Lucas Pope | No music during ship exploration; classical flashback music provides “dramatic punctuation”; one theme per chapter with two alternating variations act as “subtle landmarks to orient” the player ([Gamasutra/GD Road to the IGF](https://gamedeveloper.com/business/road-to-the-igf-lucas-pope-s-i-return-of-the-obra-dinn-i-)). | No music under investigation/reading by default; per-chapter/per-ending variation as orientation; music as landmark, not filler. | — |

### 1.2 Five mood pillars

1. **A pergunta por responder — intrigue without menace.** A six-note motif that never fully resolves: a rising fourth, two descending steps, a drop and a lift back to the dominant. Modal harmony with one borrowed colour chord (♭VI) keeps the music curious and slightly uneasy, not frightening.
2. **O gabinete antes das notícias — thoughtful calm.** Space to think. Slow tempi (56–76 BPM in reading cues), sparse felt piano, nylon-string viola, Portuguese guitar harmonics, warm low strings, long silences. The music is never louder than thought.
3. **Papel e aço — the machinery of the State.** The period texture of Lisbon 1961 is analogue bureaucracy: letter sheets, broadsheets, rubber stamps, typewriter keys, teleprinters, rotary phones, adding machines, shortwave static, wall clocks. Rhythm in “Edição da Manhã” and “Mesa de Guerra” comes from office machinery and muted low strings — not drum kits.
4. **Peso, não glória — the war at the table.** The war is in the room as paper, maps, telegrams and casualty figures. Tension is low strings, pedal points, heartbeat pulse, semitone shadow (E♭ over D), shortwave heterodyne and a restrained Portuguese guitar tremolo. Never marches, brass fanfares, snare rolls, choirs or trailer “braams”.
5. **Português, não postal ilustrado.** Identity comes from Portuguese guitar (*guitarra portuguesa*: 12 steel strings in six courses, pear-shaped, Lisbon tuning, bright metallic decay and *trinado*; Coimbra tuning one step lower in C — [patrimonios.pt](https://patrimonios.pt/en/guitarra-portuguesa), [Lisboa em Fado](https://lisboaemfado.com/guides/the-portuguese-guitar-and-its-twelve-strings), [Fado Magazine](https://fadomagazine.com/articles/portuguese-guitar)), nylon viola, instrumental fado-adjacent melancholy, reed organ/harmonium, warm clarinet, and the sound of Emissora Nacional / shortwave radio in 1961 ([RTP Antena 1](https://antena1.rtp.pt/rtpantena1/a-emissora-nacional-nos-anos-60-entre-a-propaganda-e-mudanca), [EHNE](https://ehne.fr/en/encyclopedia/themes/material-civilization/between-control-and-liberty/shortwave-broadcasters-operated-portuguese-political-opposition-1960-1970s)). No vocals, no fado pastiche, no Bollywood/Latin accordion clichés.

### 1.3 What to avoid (hard rules)

- **No bombast:** no heroic brass, no military marches, no snare rolls, no orchestral “epic” builds, no trailer braams, no risers.
- **No exoticism:** no “African drums”, “tribal” chants, “Oriental” reeds or generic “danger” percussion. In this Lisbon slice, Africa arrives mediated through Lisbon documents, press and radio — the sonic world is Lisbon plus shortwave. Future seats (Angola, Guiné, Moçambique, or liberation-movement leadership) get their own researched, locally consulted palettes; they are never used as atmosphere for menace.
- **No fado pastiche:** no wailing vocalist, no quoting known fados, no Amália imitations, no full fado-house band in the office. Instrumental colour only.
- **No propaganda needle-drops:** no period marches, anthems, fado recordings, radio broadcasts, newsreels, film audio or 1960s pop hits unless explicitly cleared; nothing sampled from commercial recordings.
- **No wall-to-wall loops:** Suzerain’s most common criticism is repetition. Every cue longer than a scene header gets either composed variation, a thinning coda, or a short loop with an adaptive companion.
- **No musical punctuation on human cost:** casualty numbers and the human-cost panel get no sting, chime, drum or “sad” cue — only low ambience and, if the player has chosen it, the score. Silence is the cue.
- **No jump-scare or harsh UI:** no buzzers, no cartoon stamps, no harsh beeps; blocked actions are a soft muted wood “tok”.
- **No audio-only information:** every state remains fully legible with sound off (existing Quality Bar rule).

### 1.4 Period palette — authentic, original, legally clean

**Instruments / timbres:** nylon-string viola (fingerstyle); guitarra portuguesa (Lisbon tuning, lead ornaments, harmonics, restrained *trinado* — never continuous fado tremolo); felt piano; bowed cello / double bass; warm chamber string pad (violas/cellos, few players, no epic ensemble); harmonium/reed organ; warm low clarinet; muted pizzicato low strings; brushed rim/clicks; office-machinery percussion (typewriter key, adding-machine tick, stamp pressed into paper, paper slide); shortwave static and heterodyne whistles; tape hiss/room noise. No electric guitar, no synth leads, no choir, no big drums.

**Foley sources (1961 Lisbon, office):** stiff letter paper, broadsheet newspaper, rubber stamp on paper, mechanical typewriter (pica/elite keys, carriage return), teleprinter/telex, rotary telephone bell and dial, adding-machine/rotary counter, filing-cabinet drawer, fountain-pen nib, wooden desk tap, wall clock, distant electric tram/car, heavy door, muffled newsroom through glass, rain on window (night). Radio references: Emissora Nacional (including *A Voz do Ocidente* shortwave from 1961), Rádio Clube Português, opposition shortwave stations — used only as abstract static/carrier textures, never intelligible speech or music.

**Originality & rights:** everything is either (a) commissioned original composition and performance, (b) self-recorded foley, (c) CC0/public-domain foley with a logged source, or (d) synthesis. Sample libraries are allowed only with a commercial licence that permits use in a distributed game, trailers, and an OST; most EULAs forbid redistributing raw samples — so ship only baked mixes, never raw sample-library stems. No AI voice cloning or synthetic impersonation of real historical people.

---

## 2. Original score

### 2.1 The main theme: *Motivo da Cifra* (Cipher Motif)

A question that never quite lands. Key centre **D** (Dorian/Aeolian mixture), 3/4, ♩ = 76.

| Element | Specification |
|---|---|
| **Pitch** | A4 – D5 – C5 – B4 – G4 – A4 |
| **Degrees (D)** | 5 – 1 – ♭7 – 6 – 4 – 5 |
| **Intervals** | +P4, −M2, −m2, −M3, +M2 |
| **Rhythm (3/4, one bar per group)** | `A4` dotted quarter, `D5` eighth | `C5` quarter, `B4` dotted quarter, `G4` eighth | `A4` half tied into the next bar’s rest — an unanswered “and…?” |
| **Harmony (4-bar cycle)** | `Dm(add9)` \| `G/D` (major IV — the Dorian light) \| `B♭maj7` (borrowed ♭VI — the intrigue) \| `A7sus4` → `A7` (unresolved dominant). Bass: D – D – B♭ – A. |
| **Character** | Felt piano or nylon viola states it plainly, unhurried, like thinking aloud; guitarra portuguesa answers with a short ornament or harmonics, never doubling the whole melody. |
| **Transformations** | **Lift (A Semente):** raise the 7th to C♯ in D major: `A–D–C♯–B–G–A` (still 5–1–7–6–4–5, all diatonic), slower, warmer, ends on `G(add9)`/D. **Elegy (A Guerra Instalada):** original minor form on solo guitarra portuguesa + nylon viola over a cello pedal; ends on the unresolved A. **Closed (O Punho Fechado):** motif truncated to `A–D–C`, repeated lower and slower; ends on D. **Fracture (A Cadeira Treme):** motif broken to its first two notes over a cello pulse and a semitone shadow (E♭/D); ends unresolved. **Tension stem language:** no melody — pedal D, ♭2 colour (E♭), a B–C–B tremolo “sigh”, shortwave swell — so it layers over any base statement without clashing. |

This motif is the only required melody in the brief. Composers may vary voicings, textures and exact rhythms, but the interval signature and the unresolved final A must remain recognisable in Title, Office, Council, and all four epilogues.

### 2.2 Cue list (7 families, 11 files)

| ID | Cue title | Game state(s) | File(s) |
|---|---|---|---|
| MC-01 | **«A Cifra do Governo»** (Main Theme) | `phase === 'start'` | `mc01_cifra_do_governo` |
| MC-02 | **«Gabinete, 7h30»** | `phase === 'prologue'`, low office bed under Archive | `mc02_gabinete_7h30` |
| MC-03 | **«Edição da Manhã»** | `phase === 'briefing'` | `mc03_edicao_da_manha` |
| MC-04 | **«Palavra Dada»** (layers: *A Palavra* / *A Suspeita*) | `phase === 'scene'` | `mc04_palavra_dada_base`, `mc04_palavra_dada_tension` |
| MC-05 | **«Mesa de Guerra»** (layers: *Expediente* / *Ultimato*) | `phase === 'warroom'` | `mc05_mesa_de_guerra_base`, `mc05_mesa_de_guerra_tension` |
| MC-06 | **«Contas do Trimestre»** | `phase === 'report'` | `mc06_contas_do_trimestre` |
| MC-07 | **«O Que Fica»** — 4 ending variants | `phase === 'epilogue'`, chosen by `state.endingId ?? 'guerra'` | `mc07_abertura` (*A Semente*), `mc07_guerra` (*A Guerra Instalada*), `mc07_punho` (*O Punho Fechado*), `mc07_golpe` (*A Cadeira Treme*) |

Plus three 3–4 s music-bus stings derived from the motif: `sting_warm`, `sting_tense`, `sting_heavy` (see §2.4).

### 2.3 Cue sheets

All music files are stereo, 48 kHz source mastered to 24-bit WAV; integrated loudness measured per ITU-R BS.1770 / EBU R128; true peak ≤ −1 dBTP (4× oversampled); loop points must be sample-exact with no click (zero-crossing or 10 ms baked micro-crossfade) and no silence gap.

**MC-01 · «A Cifra do Governo» — Main Theme / Title**
- **Use:** Start screen. The first music the player hears; must state the whole thesis in under 15 s.
- **Instrumentation:** felt piano (motif), nylon-string viola (arpeggios), guitarra portuguesa (answers, harmonics, one restrained *trinado* at bar 13), warm low strings pad, soft bowed bass, faint tape/room air.
- **Tempo / feel:** 3/4, ♩ = 76, 24 bars ≈ 57 s seamless loop. Curious, warm, slightly melancholic; “intriguing, relaxing, thoughtful” in one piece. Dynamic arc: bars 1–8 piano + viola; 9–16 guitarra portuguesa answer + strings; 17–20 B♭maj7/G lift; 21–24 settle back onto the unresolved A7sus4 so the loop restarts like a returning question.
- **Loop:** seam at the tied A over bar 24 → bar 1; 0.0 s is the first piano note with 30 ms pre-roll room; no fade at seam.
- **Adaptive:** none. Equal-power crossfade 1.5 s to next cue on “Novo Governo”/“Continuar”.
- **Loudness:** −18 LUFS integrated; true peak ≤ −1 dBTP; LRA ≤ 8 LU.

**MC-02 · «Gabinete, 7h30» — Prologue / Private Office**
- **Use:** Prologue letter (`phase === 'prologue'`), looped quietly; optional low bed when Archive is open during interstitials.
- **Instrumentation:** felt piano single notes and long decays, nylon viola, guitarra portuguesa harmonics, bowed bass, warm low pad; ≥ 50% air between phrases; no percussion (the wall clock lives in ambience, not the music).
- **Tempo / feel:** 4/4 (or 3/4), ♩ = 60, 12 bars ≈ 48 s seamless loop. Patient, private, early-morning; motif stated once by piano (bars 1–4), answered by guitar harmonics (9–12), with the ♭VI chord appearing only as a two-beat shadow.
- **Loop:** 48 s seamless; last two bars leave only pad and room.
- **Adaptive:** none. Played at −3 dB trim under the letter.
- **Loudness:** −22 LUFS integrated; TP ≤ −1 dBTP.

**MC-03 · «Edição da Manhã» — Briefing / Newspaper**
- **Use:** Briefing screen (newspaper + memo + agenda + Angola situation).
- **Instrumentation:** warm low clarinet (curious countermelody), nylon viola ostinato, muted pizzicato low strings, soft brushed rim/click, typewriter-key and adding-machine ticks used as a dry 8th-note clock, shortwave static swells, felt piano bass notes. No brass.
- **Tempo / feel:** 4/4, ♩ = 92, 24 bars ≈ 63 s seamless loop. Industrious, wry, alert — a 1961 radio-bulletin theme heard through a chamber ensemble in the next room; intriguing rather than jaunty. Bars 1–8 foregound, 9–16 clarinet + guitarra portuguesa counter-line, 17–24 thin to ostinato and static so looping is unobtrusive.
- **Loop:** seamless 24 bars; intro bar is loop-safe.
- **Adaptive:** none for P0; P1 optional “crisis stinger” is the Tension stem texture, not a new cue.
- **Loudness:** −19 LUFS integrated; TP ≤ −1 dBTP.

**MC-04 · «Palavra Dada» — Council Scenes / Dialogue**
- **Use:** `phase === 'scene'`, both the prologue Santa Maria scenes (`turn === -1`) and quarterly council scenes.
- **Stems (sample-locked, identical length, same tempo/bar grid):**
  - **Base «A Palavra»:** nylon viola fingerstyle, felt piano, soft chamber strings, bowed bass; the motif’s most reduced, breathing statement; sparse, low-mid, non-fatiguing over reading. No high-frequency melody above ~3 kHz except brief guitar harmonics.
  - **Tension «A Suspeita»:** bowed cello/bass pedal on D, harmonium/reed organ sustained E♭ (♭2), low soft heartbeat pulse (60–70 BPM quarter-note muting), guitarra portuguesa B–C–B tremolo sigh far in the stereo field, shortwave static swells, occasional muted low tom; **no melodic lead** so it can sit over Base.
- **Tempo / feel:** 4/4, ♩ = 72, 12 bars ≈ 40 s seamless loop. Intimate, suspended, questioning; harmony moves Dm(add9) → Gm/D → B♭maj7 → A7sus4 with the melody deliberately unfinished at the seam.
- **Composition of file:** each stem 40 s; stem sum target −18 LUFS, TP ≤ −1 dBTP (measure the sum, not just stems). Loop seam treated as above; both stems share the exact same start/end sample and must be launched at the same `AudioContext` time (remainder of previous loop computed from `ctx.currentTime` so layers never drift).
- **Adaptive / reading rule (see §4.3):** on scene mount the cue starts at reading duck with Base; Tension added by `tensionTier(state)`:
  - Tier 0 (calm): Base at reading duck; after the first 18–20 s of the loop has played, the director fades the cue out over 2 s to ambience-only — no music under the rest of the long read. If the player chooses earlier, the cue is un-ducked for the outcome instead.
  - Tier 1 (uneasy): Base continues at reading duck under the whole scene; Tension fades in at the outcome if the outcome tone is not `warm`.
  - Tier 2 (crisis — same thresholds as the `golpe` ending): Base + Tension enter quietly at reading duck; on outcome, music bus un-ducks to Full and `sting_heavy` may double the first downbeat.
  - On “Continuar →”: 0.8 s fade-out; next scene restarts cleanly.
- **Loudness:** Base −21 LUFS solo; Tension −21 LUFS solo; sum −18 LUFS; TP ≤ −1 dBTP.

**MC-05 · «Mesa de Guerra» — War Room**
- **Use:** `phase === 'warroom'` (allocation, contingent, doctrine, operations, confirm).
- **Stems:**
  - **Base «Expediente»:** muted low strings col legno/pizzicato pulse in 4/4, felt-piano ostinato built from the motif’s first four notes (A–D–C–B), adding-machine/typewriter-key clock, soft rim click, nylon viola harmonics, bowed bass. Analytical, steady, quietly engrossing — a planner’s pulse, not battle music.
  - **Tension «Ultimato»:** low toms/heartbeat at half-time, shortwave static and carrier whine, high string cluster (minor 2nd/4th, pp), harmonium low fifths, sparse guitarra portuguesa tremolo. No brass, no snare rolls, no risers.
- **Tempo / feel:** 4/4, ♩ = 96, 16 bars ≈ 40 s seamless loop. Base stays under the whole screen; Tension fades in over 1.5 s when `tensionTier(state) ≥ 1` **or** the player arms an operation / exhausts the extraordinary envelope (local `setLayer('tension', true)` override from `WarRoom`).
- **Confirm:** `confirm_orders` composite — stamp + ledger thump + `resolve_boom`; music fades out 1.0 s into Report.
- **Loudness:** Base −19 LUFS solo; Base + Tension sum −16.5 LUFS; TP ≤ −1 dBTP.

**MC-06 · «Contas do Trimestre» — Report**
- **Use:** `phase === 'report'` (narrative, warnings, war stats, indicators, human cost, press echoes).
- **Instrumentation:** felt piano (motif fragments), solo cello, nylon viola, soft string pad, bowed bass, room air; no pulse or percussion.
- **Tempo / feel:** 4/4, ♩ = 66, 16 bars ≈ 58 s, **one-shot (not looped)**, composed as foreground + coda:
  - Bars 1–6 (~22 s): foreground elegy — thoughtful, sober, non-triumphant, neither victory nor punishment; motif stated by cello, answered by piano.
  - Bars 7–10 (~15 s): thinning — piano only, chords open up, level drops naturally ~6 dB.
  - Bars 11–16 (~22 s): coda — single held pad/room tone fading to silence by the end of the file. Under reading it is gone; the screen then runs on `amb_press_room` only.
- **Human-cost rule:** no additional SFX or sting for casualty figures; no musical accent on scroll. Warnings/press ticks are P1/P2 and remain below ambience level.
- **On “Avançar / Fechar o Livro I”:** `page_turn` + `ui_confirm`; 0.8 s fade if the cue is still sounding; transition to next cue.
- **Loudness:** −20 LUFS integrated; TP ≤ −1 dBTP.

**MC-07 · «O Que Fica» — Epilogue (4 variants, one-shot)**

All four: 60–70 s, one-shot with a composed ending (never looped), structured as **foreground epigraph (~20–24 s) → transition (~6 s) → sparse under-reading coda (~30–35 s) that fades to silence**; after that the screen rests on ambience/night room tone. Played at Full on mount; Archive/Settings overlay ducks −12 dB. Each variant quotes the *Motivo da Cifra* under the rule above.

| File / ending id | Ending title | Key / tempo | Instrumentation & arc | Final sonority |
|---|---|---|---|---|
| `mc07_abertura` (`abertura`) | **A Semente** | D major, ♩ = 68, ~70 s | Nylon viola & felt piano state the lifted major motif (`A–D–C♯–B–G–A`); guitarra portuguesa harmonics, warm strings, soft bowed bass, faint air. Quiet hope, not triumph; no brass, no choir. | `G(add9)` → D, open and warm |
| `mc07_guerra` (`guerra`) | **A Guerra Instalada** | D minor/Dorian, ♩ = 60, ~66 s | Solo guitarra portuguesa (restrained *trinado*) + nylon viola; solo cello pedal; distant low strings pad. Elegiac, patient, sorrowful without despair; historical weight, no action music. | Unresolved A7sus4 with a single piano A above |
| `mc07_punho` (`punho`) | **O Punho Fechado** | D minor, ♩ = 56, ~60 s | Low felt piano + harmonium, muted low strings, bowed bass; motif truncated to `A–D–C` repeated lower; guitarra portuguesa absent as melody (only a low damped string texture). Cold, closed, still. | Low D with a dull damped bass thud, no release |
| `mc07_golpe` (`golpe`) | **A Cadeira Treme** | D minor with ♭2 (E♭), ♩ = 64, ~62 s | Cello/bass heartbeat pulse, harmonium cluster, truncated motif, distant muffled side-drum/feet texture (far, non-march), shortwave static swells, occasional guitarra tremolo. Cold tension, no catharsis, no jump scare. | E♭ over D, unresolved semitone fading on static |

- **Loudness:** −18.5 LUFS ±0.5 integrated each; TP ≤ −1 dBTP; consistent perceived level across variants (no variant louder than another).

### 2.4 Outcome stings (music bus, P0)

Short responses when a scene outcome panel appears; derived from the motif’s interval language, tuned to sit over MC-04 or alone over ambience. 2.5–4 s, −18 LUFS short-term, TP ≤ −1.5 dBFS, baked reverb, no transient spike.

| Sting | Tone rule (default, tunable) | Musical content |
|---|---|---|
| `sting_warm` | outcomeTone = `warm` | Motif head (A–D) on felt piano + warm G-major add9 string swell resolving gently. |
| `sting_tense` | `tense` (default/neutral or mixed-negative) | Dm(add9) → A7sus4; cello step down, low soft pulse; unresolved. |
| `sting_heavy` | `heavy` (net ≤ −5, any of autoridade/exercito/ordem ≤ −3 with net < 0, or tier reaches 2) | Low bowed bass D + harmonium E♭ shadow, motif stopped after two notes; 3.5 s tail. |

Pure helper (`src/audio/policy.ts`), unit-tested:

```ts
const net = sum(choice.effects?.meters ?? {});
if (afterTier === 2 && net <= 0) return 'heavy';
if (net <= -5) return 'heavy';
if (net < 0 || (choice.effects?.meters?.autoridade ?? 0) <= -3
  || (choice.effects?.meters?.exercito ?? 0) <= -3
  || (choice.effects?.meters?.ordem ?? 0) <= -3) return 'tense';
if (net >= 3) return 'warm';
return 'tense';
```

`tensionTier(state)` (same file, imports `coupRisk` from `content/era1961/endings`; `src/sim` untouched):

```ts
export type TensionTier = 0 | 1 | 2;
export function tensionTier(s: GameState): TensionTier {
  const risk = coupRisk(s);
  if (risk >= 58 || s.meters.autoridade <= 30 || s.meters.exercito <= 28) return 2; // mirrors 'golpe'
  if (risk >= 45 || Math.min(s.meters.autoridade, s.meters.exercito, s.meters.ordem, s.meters.opiniao) < 35) return 1;
  return 0;
}
```

### 2.5 Loudness targets (summary)

Game loudness practice runs from about −24 LUFS for TV/console to −18 LUFS for handheld, with true peak ≤ −1 dBTP ([Designing Sound / Audiokinetic](https://designingsound.org/2013/02/20/different-loudness-ranges-for-console-and-mobile-games/), EBU R128 / ITU-R BS.1770). Our slice targets desktop-browser + headphones/speakers, with low dynamic range because it is a reading game:

| Role | Integrated loudness | True peak | Notes |
|---|---|---|---|
| Master output (all buses at defaults, busiest cue) | ≈ −18 to −16 LUFS, never above −16 LUFS short-term | ≤ −1 dBFS | Master limiter ceiling −1 dBFS; no clipping, no inter-sample overs |
| Title MC-01 / Epilogues MC-07 | −18 / −18.5 LUFS ±0.5 | ≤ −1 dBTP | Reference level of the game |
| War Room sum MC-05 | −16.5 LUFS | ≤ −1 dBTP | Loudest intentional cue; still no bombast |
| Briefing MC-03 | −19 LUFS | ≤ −1 dBTP | |
| Report MC-06 | −20 LUFS | ≤ −1 dBTP | |
| Scene MC-04 | Base/Tension each −21 LUFS; sum −18 LUFS | ≤ −1 dBTP | Measured as stem sum |
| Office MC-02 | −22 LUFS | ≤ −1 dBTP | Quietest cue |
| Ambience loops | −24 to −27 LUFS | ≤ −3 dBTP | Sit 8–12 dB under music; further ducked −6 dB under `resolve_boom` |
| Stings | −18 LUFS short-term | ≤ −1.5 dBFS | No loudness jump over the cue underneath |
| SFX | Perceptual balance; primary actions peak −3 to −6 dBFS; no SFX peak > −3 dBFS | ≤ −1 dBFS | Short sounds judged by momentary/short-term loudness + listening, not integrated LUFS |

Measure every delivered file with `ffmpeg -af ebur128=peak=true` (or a commercial meter) and record the numbers in `plan/audio-loudness.md`; CI/check script fails on out-of-tolerance or > budget size.

---

## 3. Sound design

### 3.1 Principles

- **Tactile, dry, period-true, quiet.** SFX live in the same room as the score: paper, wood, rubber, steel, glass. Short (40–500 ms typical), mono unless stated, lightly band-limited with baked room, no subwoofer boom except `resolve_boom`, no cartoon exaggeration.
- **Proportional and distinct.** Primary actions (confirm, choose, stamp, boom) are clearly audible; secondary actions (back, tabs) are lighter; no two adjacent controls share the exact same sample (use 2–3 round-robin variations or pitch/level variation).
- **Procedural-on-press.** Button sounds fire on `pointerdown`/keydown activation (or click for keyboard), never on release or on a timer. Stamps land on press; steppers tick per step.
- **Rate limiting.** Consecutive repeats of the same SFX ID within 45 ms collapse into one; stepper ticks alternate 2–3 samples and ±1–2 semitone pitch jitter so held keys do not machine-gun.
- **No undertale of casualty numbers.** Nothing plays for human-cost figures, casualties or the word “mortos”.
- **Baked, not processed live.** All reverb/room character is baked into files; the live graph adds no convolver per SFX. This keeps CPU and memory near zero.
- **One sprite for P0 SFX.** All P0 SFX live in a single audio sprite (`p0-sprite.ogg` + `.m4a`, offsets/durations in generated `src/audio/p0-sprite.json`), one fetch, one decoded buffer, polyphonic playback by creating `AudioBufferSourceNode`s at offsets. P1/P2 may add a second lazily-loaded sprite.

### 3.2 Event list (complete for the slice)

Priority legend: **P0** = must ship for the slice first hands-on; **P1** = next polish pass, before G2 sign-off if budget allows; **P2** = nice-to-have/backlog. “Wire” names the existing component/handler where the trigger belongs.

| ID | Event / trigger | Sound design recipe | Bus | Asset / tier | Wire |
|---|---|---|---|---|---|
| `ui_confirm` | Primary buttons: Novo Governo, Continuar, Abrir o gabinete, Abrir o Conselho de Ministros →, Continuar →, Avançar/Fechar o Livro I →, Fechar | Soft wooden/paper tap + tiny low desk body; 90–140 ms; 2 round-robin; gates/compresses cleanly | SFX | P0 | `Screens.tsx`, `SceneView.tsx`, `ReportView.tsx`, `App.tsx` modal buttons |
| `ui_back` | Secondary/quiet/ghost buttons: Arquivo, Definições, Arquivo histórico, Fechar ✕, backdrop close | Lighter paper/click, 70–110 ms, 2 RR | SFX | P0 | `TopBar.tsx`, `Screens.tsx`, `Archive.tsx`, `App.tsx` |
| `ui_toggle` | Switches: mute, reduced sound, reduce motion; title sound toggle | Small mechanical switch click, 70–90 ms; “on” slightly brighter than “off”; also **is** the audible confirmation when un-muting (plays on the SFX bus only after unmute) | SFX | P0 | `App.tsx` settings, title toggle |
| `modal_open` / `modal_close` | Archive or Settings opens/closes | Soft paper-sheet slide + quiet chair/drawer air, 220–300 ms; close shorter and softer | SFX | P0 | `App.tsx` (`archiveOpen`, `settingsOpen`) |
| `paper_open_letter` | Prologue “Abrir o gabinete” / prologue letter mounts | Stiff letter sheet lifted and squared on desk, 400–550 ms | SFX | P0 | `Screens.tsx` `PrologueIntro` |
| `newspaper_rustle` | Entering `briefing` (mount, not on every re-render) | Broadsheet folded/handled, 900–1400 ms, soft stereo, no crinkle spikes | SFX | P0 | `Screens.tsx` `BriefingScreen` mount |
| `stamp_memo` | “Reservado” stamp on memo card first becomes visible (IntersectionObserver, once per visit) or 500 ms after briefing mount if not observable | Soft rubber stamp pressed onto paper: low-mid thunk + paper give, 180–260 ms; not a cartoon slam; asset `stamp_soft` | SFX | P0 | `Screens.tsx` `BriefingScreen` memo ref |
| `choice_select` | Any choice button clicked | Fountain-pen nib/pen tap on desk + paper settle, 120–180 ms; weighty, final | SFX | P0 | `SceneView.tsx` `onChoose` / choice button |
| `sting_warm` / `sting_tense` / `sting_heavy` | Outcome panel appears (`chosenChoiceId` goes non-null) | §2.4 outcome stings, music bus | Music | P0 | `useAudioDirector` on choice transition |
| `page_turn` | Scene “Continuar →”, Report next-turn button | Single sheet turned, 350–500 ms, 2 RR | SFX | P0 | `SceneView.tsx`, `ReportView.tsx` |
| `stepper_tick` | Allocation +/- and contingent +/- steppers | Mechanical rotary counter/adding-machine click, 55–80 ms; inc brighter, dec lower; 2–3 RR; rate-limit 45 ms | SFX | P0 | `WarRoom.tsx` `setAlloc`, `setContingente` (only when value changes) |
| `ui_blocked` | Stepper at 0/max or envelope exhausted (currently a silent no-op); invalid/disabled action attempt | Dull damped wood “tok”, 80–110 ms, quiet; never a buzzer | SFX | P0 | `WarRoom.tsx` `setAlloc`/`setContingente` early-return paths |
| `doctrine_select` | Doctrine card chosen | Index-card/file-tab flick + low wood tap, 130–180 ms | SFX | P0 | `WarRoom.tsx` `setDoctrine` |
| `operation_toggle` | Operation card toggled on/off | Clipboard metal clip + paper slide, 150–200 ms; off is a softer reverse | SFX | P0 | `WarRoom.tsx` `toggleOp` |
| `confirm_orders` | War Room confirm (valid orders): composite `stamp_soft` → `resolve_boom` → `paper_settle` | Stamp + ledger cover thump + soft low boom, 1.4–1.8 s total | SFX | P0 | `WarRoom.tsx` `onConfirm` |
| `resolve_boom` | Report mount (softer −3 dB) and Epilogue mount; component of `confirm_orders` | Soft low tom / bowed-timpani-sub 55–80 Hz with paper/room transient, 1.2–1.6 s, slow attack (not a trailer braam, no distortion) | SFX | P0 | `useAudioDirector` on `phase` report/epilogue; `confirm_orders` composite |
| `paper_settle` | Report/Epilogue mount together with `resolve_boom` | Stack of paper squared on a desk, 300–450 ms | SFX | P0 | same |
| `tab_switch` | Archive category tabs | Card/file-divider tap, 90–120 ms | SFX | P1 | `Archive.tsx` tab buttons |
| `archive_item_select` | Archive entry selected | Paper slip + soft tick, 80–100 ms | SFX | P1 | `Archive.tsx` list buttons |
| `warning_tick` | Report warning line enters viewport (once per line) | Teleprinter/telegraph tick, 60–80 ms, quiet, max 1 per 150 ms | SFX | P1 | `ReportView.tsx` warnings IntersectionObserver |
| `epilogue_reveal` | Epilogue ending card fades in (if not already covered by `resolve_boom`) | Reuse `resolve_boom` softer −4 dB; no extra asset | SFX | P1 | `useAudioDirector` epilogue mount |
| `press_tick` | Press echo item enters viewport (once per item) | Faint rotary-dial/teleprinter blip, 60 ms; optional | SFX | P2 | `ReportView.tsx` press list |
| `slider_tick` | Volume slider step (detent feedback) | Soft detent tick, 40 ms, throttled 70 ms; preview only on SFX/Ambience sliders | SFX | P2 | `SettingsAudio` |
| `choice_hover` / `choice_focus` | Choice button hover (pointer only, never keyboard focus) | Barely audible paper/pen tick; disabled in reduced-sound mode | SFX | P2 | `SceneView.tsx` |
| `pool_zero` | Extraordinary envelope reaches exactly 0 while stepping | One soft desk-bell/felt-piano note (not a reward chime) | SFX | P2 | `WarRoom.tsx` |
| `scene_enter` | Scene card settles | Soft chair/paper breath, 250 ms; disabled in reduced mode | SFX | P2 | `SceneView.tsx` |
| `error_soft` | Disabled confirm / generic blocked click (other than stepper) | Reuse `ui_blocked` | SFX | P2 | `WarRoom.tsx` confirm |

**P0 SFX asset total:** 16 P0 SFX assets (23 sprite regions once round-robins/states are counted: `ui_confirm` ×2 RR, `ui_back` ×2 RR, `ui_toggle` ×2 states, `modal_open`, `modal_close`, `paper_open_letter`, `newspaper_rustle`, `stamp_soft`, `choice_select`, `page_turn` ×2 RR, `stepper_tick` ×3, `ui_blocked`, `doctrine_select`, `operation_toggle` ×2, `resolve_boom`, `paper_settle`), total raw length ≈ 15–20 s; compressed sprite ≤ 350 kB (`.ogg` ≈ 160–220 kB, `.m4a` ≈ 250–350 kB).

### 3.3 What deliberately has no sound

- Casualty figures, human-cost panel, “mortos” counters, meter bars changing on report load (information is visual; silence carries weight).
- Text typing/reveal (there is no typewriter text animation; do not add per-character ticks).
- Autosave, page scroll, viewport resize, background tab events.
- Hover sounds in reduced-sound mode.

---

## 4. Ambience

### 4.1 Ambience beds (stereo, 48 kHz, seamless loops; decoded to buffers for gap-free looping)

| ID | Bed | Content (no intelligible speech, no music) | Length / loudness | Use | Tier |
|---|---|---|---|---|---|
| AMB-01 | `amb_lisbon_office` — **São Bento office, early morning** | Deep room tone; soft wall-clock tick around 1 Hz low in mix; occasional distant street (tyre hum, far tram bell, muffled car); building creak, window/air; very rare muffled door/voice through thick door. Natural cycles so the 48 s loop is not obvious. | 48 s stereo loop; −26 LUFS solo; TP ≤ −3 dBTP | `prologue`, `scene`, `start` (under title at −8 dB), `epilogue` tail; the default bed of the game. | P0 |
| AMB-02 | `amb_press_room` — **Distant press / newsroom through glass** | Muffled typewriter bursts, teleprinter/telex clatter, a far rotary phone ring, low press-hall rumble, faint fluorescent/room hum; no clear voices. | 48 s stereo loop; −27 LUFS solo; TP ≤ −3 dBTP | `briefing` (blended under MC-03), `report` (primary bed), `warroom` (quiet layer under MC-05 at −6 dB). | P0 |
| AMB-03 | `amb_shortwave` — **Shortwave tension layer** | Faint heterodyne whistle, drifting carrier, static swells, band noise — abstract, no speech or melody. | 30 s stereo loop; −30 LUFS solo; TP ≤ −6 dBTP | Crisis layer: fades in at tension tier 1 (very low, −8 dB) and tier 2 (−3 dB) across scene/briefing/report/warroom/golpe epilogue; adds period radio pressure without a new cue. | P1 |
| AMB-04 | `amb_night_office` — **Late-night office** | Rain on a window, slow clock, occasional wind/creak, empty street far below; lonelier than AMB-01. | 45 s stereo loop; −27 LUFS solo | Epilogue coda/tail and `golpe`; optional low title bed at night. | P2 |

**Ambience one-shots (P2, optional):** distant door close, chair creak, single far phone ring, paper slide — randomized every 25–60 s inside AMB-01/AMB-02 at −6 to −10 dB relative to the bed, **disabled in reduced-sound mode**, never overlapping the first 3 s of a scene. (Randomization is presentation, not logic; no gameplay depends on it.)

### 4.2 Phase bed map

| Phase | Ambience bed(s) |
|---|---|
| `start` | None by default at first launch; if audio is already unlocked/returning, AMB-01 at −10 dB (P1) |
| `prologue` | AMB-01 (primary) |
| `scene` | AMB-01; + AMB-03 at tier ≥ 1 |
| `briefing` | AMB-02 at −4 dB under music, rising to 0 dB as MC-03 thins/ducks |
| `warroom` | AMB-02 at −6 dB; + AMB-03 at tier ≥ 1 or operation armed |
| `report` | AMB-02 (primary; carries the long read after MC-06 coda); + AMB-03 at tier 2 |
| `epilogue` | AMB-02 fades out on mount and is replaced by AMB-04 (night) after the MC-07 coda (or immediately at low level under it) |

All ambience changes crossfade 1.5–2.0 s. Beds are ducked −6 dB for 250 ms → release 600 ms whenever `resolve_boom`/`confirm_orders` fires.

### 4.3 The reading rule — how music ducks under scenes

The screen is a document; the player reads at their own pace. Therefore:

1. **Scene (`Palavra Dada`):** on scene mount, MC-04 starts at the **reading duck** on the music bus (see §5.4: −9 dB + low-pass 2.2 kHz, 500 ms ramp). Tier 0 cues are allowed to finish their opening window (~18–20 s of the loop, enough to set the room) and then fade out over 2 s to ambience-only. Tier 1/2 keep a quiet base/tension bed because the political room itself is tense. If the player chooses before the opening window ends, the cue is simply un-ducked for the outcome. The outcome panel releases the duck to **Full** (0 dB, LPF bypassed) and fires the matching sting; the “Continuar” button fades the cue 0.8 s and the next scene starts fresh. Because the cue is a loop restart at scene start, no progress state is lost if the player alt-tabs or saves.
2. **Report (`Contas do Trimestre`):** the cue is written to thin itself (foreground → coda). The bus is at a −2 dB trim, not Full; after the coda the screen runs on AMB-02. No timer drives this — the arrangement does.
3. **Briefing (`Edição da Manhã`):** this is a short, scannable front page rather than a long read, so the loop plays at **Bed** (reading duck, no fade-out); it is only ~20–40 s of player time and has a clear “Abrir o Conselho” exit into War Room.
4. **Archive / Settings overlays:** music bus moves to **Overlay duck** (−12 dB, LPF 4 kHz) while either modal is open, regardless of phase; restore on close. This keeps the world present while the player reads history entries.
5. **Focus loss / hidden tab:** fade master to 0 in 150 ms, pause/suspend, resume on visibility without restarting the cue (§5.5).

Duck states (music bus only):

| State | Gain | Low-pass | Ramp |
|---|---|---|---|
| Full | 0 dB | bypass (20 kHz) | 400 ms |
| Bed (reading) | −9 dB | 2.2 kHz, Q 0.5 | 500 ms in / 800 ms out |
| Overlay | −12 dB | 4 kHz, Q 0.5 | 350 ms |
| Fade-out (cue exit) | −60 dB (then stop/release) | unchanged | 800–1200 ms; title→next 1500 ms |

Ducking is implemented by scheduling `musicDuckGain.gain` and `musicDuckFilter.frequency` with `setTargetAtTime`/`linearRampToValueAtTime` against `ctx.currentTime` — never CSS/React timers.

---

## 5. Technical specification (web / React / Vite stack)

Stack: Vite 7 + React 19 + TypeScript 5.9, no audio dependency today. Everything below is in `src/audio/` (new) plus small edits to `src/App.tsx`, `src/ui/SettingsAudio.tsx` (new), and existing UI handlers. **No new npm package.**

### 5.1 File layout

```
public/audio/                         # copied as-is; referenced via import.meta.env.BASE_URL
  sfx/
    p0-sprite.ogg  p0-sprite.m4a      # P0 audio sprite (decoded to one AudioBuffer)
    p1-sprite.ogg  p1-sprite.m4a      # P1 sprite, lazy (P1)
  music/
    mc01_cifra_do_governo.{ogg,m4a}
    mc02_gabinete_7h30.{ogg,m4a}
    mc03_edicao_da_manha.{ogg,m4a}
    mc04_palavra_dada_base.{ogg,m4a}
    mc04_palavra_dada_tension.{ogg,m4a}
    mc05_mesa_de_guerra_base.{ogg,m4a}
    mc05_mesa_de_guerra_tension.{ogg,m4a}
    mc06_contas_do_trimestre.{ogg,m4a}
    mc07_abertura.{ogg,m4a} mc07_guerra.{ogg,m4a} mc07_punho.{ogg,m4a} mc07_golpe.{ogg,m4a}
    sting_warm.{ogg,m4a} sting_tense.{ogg,m4a} sting_heavy.{ogg,m4a}
  ambience/
    amb_lisbon_office.{ogg,m4a} amb_press_room.{ogg,m4a} amb_shortwave.{ogg,m4a} amb_night_office.{ogg,m4a}
src/audio/
  policy.ts        # PURE, no DOM: tensionTier, outcomeTone, cueFor(view), duckFor(view), volumes, settings migration
  manifest.ts      # typed cue/sfx/ambience metadata (ids, files, loop, stems, tiers, sprite offsets from p0-sprite.json)
  p0-sprite.json   # generated by scripts/build-audio-sprite.mjs (offsets/durations)
  engine.ts        # singleton AudioEngine (Web Audio only; no React imports)
  director.ts      # useAudioDirector(view) React hook + one-shot cue trigger helpers (imports engine + policy)
src/ui/
  SettingsAudio.tsx # accessible audio settings section rendered inside App.tsx settings modal
scripts/
  build-audio-sprite.mjs  # ffmpeg-based sprite builder + loudness report (dev tool, not runtime)
tests/
  audio-policy.test.ts    # pure policy + migration tests (Vitest, node env)
scripts/proof.mjs         # extended: audio unlock/cue/mute/reduced checks + settings screenshot
```

Asset delivery formats (per MDN [Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs) and current browser support): **every asset ships twice** — `.ogg` (Opus or Vorbis, smaller, preferred) and `.m4a` (AAC-LC in MP4, universal fallback, including Safari where Ogg/Opus support is inconsistent). Encoders: music/ambience `.ogg` Opus ~96–112 kbps stereo (Vorbis q5 acceptable), `.m4a` AAC-LC 128–160 kbps stereo; SFX sprite Opus ~96 kbps / AAC 128 kbps; source masters 48 kHz/24-bit WAV kept outside `public/` in `assets-src/audio/` (git-lfs or studio drive, not shipped). Runtime probes support once (`new Audio().canPlayType(...)` + try/catch on `decodeAudioData`) and caches the winning extension; if `.ogg` decode fails, retry `.m4a`. All paths prefixed with `import.meta.env.BASE_URL` so `vite preview` and the future Tauri wrapper work unchanged.

### 5.2 Web Audio graph

```
                         ┌───────────────┐
 MediaElementSource ───► │  musicIn      │   (streamed one-shots: MC-06, MC-07 variants)
 AudioBufferSource  ───► │  (per cue)    │
                         └──────┬────────┘
                                ▼
 AudioBufferSource(s) ─► [cueTrimGain] ─► [musicDuckGain] ─► [musicDuckFilter LPF] ─► [musicVolume] ──┐
                                                                                                          │
 AudioBufferSource(s) ─────────────────► [sfxVolume] ─► [sfxComp (limiter, ratio 12, thr −6 dB, knee 0)] ─┤
                                                                                                          ├─► [masterGain] ─► [masterLimiter] ─► destination
 AudioBufferSource(s) (ambience loops) ─► [ambIn] ─► [ambCrossfadeGain] ─► [ambDuckGain] ─► [ambVolume] ──┘
```

- **Buses:** `masterGain` → `masterLimiter` (DynamicsCompressorNode as safety: threshold −1 dBFS, knee 0, ratio 20, attack 0.003 s, release 0.25 s) → `ctx.destination`. Four user buses: `masterVolume` (feeds the limiter directly), with `musicVolume`, `sfxVolume`, `ambienceVolume` each feeding `masterGain`; `musicDuckGain` + `musicDuckFilter` (BiquadFilter, lowpass) sit inside the music chain after per-cue trim; `ambDuckGain` sits in the ambience chain. SFX chain has its own gentle compressor (`sfxComp`: threshold −6 dB, ratio 12, knee 0, attack 0.002 s, release 0.12 s) so stacked SFX never clip.
- **User volume mapping:** slider `v ∈ [0,1]` → `gain = v * v` (perceptual); defaults `master 0.8, music 0.7, sfx 0.8, ambience 0.7`. Mute sets `masterGain` target to 0 (not `ctx.suspend()`, so state/persistence and UI ticks remain predictable) and cancels all pending audio; un-muting restores. Reduced-sound multiplies master by 0.5 (−6 dB) on top of the user value, drops ambience one-shots/P1/P2 decorative SFX and suppresses `choice_hover`/`scene_enter`.
- **One `AudioContext`**, created lazily on unlock, never per component; `latencyHint: 'playback'`; let the browser pick its native sample rate (decodeAudioData resamples).
- **Two playback paths:**
  1. **Decoded buffers** (`AudioBufferSourceNode`): all SFX (sprite), stings, and looping/adaptive cues MC-01, MC-02, MC-03, MC-04 (2 stems), MC-05 (2 stems), and the ambience loops. Sample-accurate gapless looping (`loop = true`, `loopStart/loopEnd` at sample-exact points) and sample-locked stems: compute the next loop start as `ctx.currentTime + (loopLen - ((ctx.currentTime - startAt) % loopLen))` and schedule both stems with the same start time so they never drift. Memory math (48 kHz context, stereo, float32): 1 min ≈ 23 MB; MC-01 57 s ≈ 21.9 MB, MC-02 48 s ≈ 18.4 MB, MC-03 63 s ≈ 24.2 MB, MC-04 pair 40 s ≈ 30.7 MB, MC-05 pair 40 s ≈ 30.7 MB, stereo ambience 48 s ≈ 18.4 MB (mono 48 s ≈ 9.2 MB if memory-constrained). Release buffers when their phase ends (drop references; revoke media nodes) so only one music set is decoded at a time.
  2. **Streamed one-shots** (`HTMLAudioElement` → `MediaElementAudioSourceNode` → cue trim): MC-06, all four MC-07 variants, and (memory-constrained mobile fallback) single-mix MC-01/02/03/05 plus a short-fade ambience loop. `preload = 'metadata'` until the phase is next, then `'auto'`; `onended` stops/cleans. One-shots are never decoded to buffers, so decoded memory stays bounded to the current loop set + ambience + sprite.
- **Lesson from Suzerain:** plan the graph so cues can be looped cleanly and layers re-balanced after launch without touching content code (policy + manifest are data).

### 5.3 Preloading & performance budget

| Phase / moment | What loads |
|---|---|
| Page load, before gesture | **Nothing audio-heavy**: no AudioContext, no fetch. Only JS module (~4–6 kB gzip). Zero network cost to first paint. |
| First user gesture (`unlock()`) | Create/resume context; fetch + decode P0 SFX sprite (≤ 350 kB, decode ≤ 40 ms typical, asynchronously — UI never blocks); start/queue the audio target for the current view. Fetch current view's cue in parallel. |
| Entering a phase | Fetch (and decode if buffer loop) the next cue/ambience; prefetch the likely-next cue after the screen is interactive: briefing → warroom, warroom → report, report → next briefing, epilogue → none. Do not preload future epilogues (only fetch the chosen `endingId`). |
| Leaving a phase | Fade, stop sources, disconnect `MediaElementSource`, null buffer refs; keep SFX sprite. |

**Budgets (hard, checked by script/proof):**
- Initial JS added by audio: ≤ 6 kB gzip; **0 new npm dependencies**.
- P0 compressed audio payload ≤ 9 MB total (SFX sprite ≤ 0.35 MB; ambience beds ≤ 1.8 MB; music files as delivered; typical ≈ 6–8 MB). Full slice incl. P1 ≤ 14 MB compressed.
- Decoded buffer memory peak ≤ 64 MB at 48 kHz context (worst case scene or War Room: 2 stems 40 s = 30.7 MB + one stereo ambience 48 s = 18.4 MB + SFX sprite 3 MB ≈ 52 MB; Briefing loop 63 s ≈ 24.2 MB set ≈ 45 MB; Title ≈ 43 MB). One-shot streamed cues (MC-06, MC-07) are never decoded; previous-phase buffers are released on transition.
- Audio CPU: no AudioWorklet, no ConvolverNode, no per-SFX filter chains; ≤ 8 concurrent SFX voices (oldest stolen); no allocations in animation frames; expected audio CPU < 3% on a 2020 laptop. Only state/phase transitions and a throttled `timeupdate`/scheduled check for the tier-0 scene fade touch JS.
- Startup: cold start unchanged (< 5 s desktop, per Quality Bar); audio init never blocks first paint or input.

### 5.4 Settings schema, autoplay unlock, accessibility

**Settings extension (backward compatible):**

```ts
interface AudioSettings {
  master: number;   // 0..1 default 0.8
  music: number;    // 0..1 default 0.7
  sfx: number;      // 0..1 default 0.8
  ambience: number; // 0..1 default 0.7
  muted: boolean;   // default false
  reduced: boolean; // "Sons reduzidos", default false: decorative P1/P2 SFX off, hover/scene_enter off,
                    // ambience one-shots off, master −6 dB, essential confirmations + music kept
}
interface Settings { fontScale: number; reduceMotion: boolean; audio: AudioSettings }
```

- `DEFAULT_SETTINGS` gains `audio: DEFAULT_AUDIO`. `loadSettings()` must deep-merge `audio` (`{ ...DEFAULT_AUDIO, ...(parsed.audio ?? {}) }`) so existing saved settings from `guerra-colonial-settings-v1` migrate without loss.
- Persist on every change to the same key. Clamp slider values 0–1 in 5-point steps (0, 5, …, 100%). Apply immediately with `setTargetAtTime` (τ = 0.03 s), not by reloading.
- UI: new “Som” section in the Definições modal (`SettingsAudio.tsx`): switches (`role="switch"`, `aria-checked`) for **Silenciar som** and **Sons reduzidos**, and four labelled native `<input type="range" min="0" max="100" step="5">` sliders (Volume geral, Música, Efeitos, Ambiente) with visible numeric `%`, `aria-valuetext`, keyboard operable; disabled when muted (values preserved). Text in PT-PT, keys in code (`settings.audio.master` etc.) for future localisation. Settings note updated. Sliders apply live; changing SFX volume plays one soft `ui_toggle` confirmation tick (not on every drag step in P0).
- **Title screen sound control:** compact icon/toggle in the corner of `StartScreen` (“Som ligado / Som desligado”, `role="switch"`), reading the same `settings.audio.muted`; visible before any sound plays.

**Autoplay unlock (per [MDN Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay) and [Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)):**

1. No `AudioContext` at module import; no `new Audio()` playback at load. Browsers block programmatic audio before a user gesture and create contexts suspended.
2. Register a one-time capture-phase listener set on `window` for `pointerdown`, `keydown`, `touchend` (plus `{ once: true }` per event type; fired on the first real gesture anywhere). In the handler call `engine.unlock()`: if `muted` → do nothing (do not create a context); else create `AudioContext`, `await ctx.resume()`, build buses, load sprite, then sync to current view. A `pointerdown` capture listener runs before React’s `onClick`, so clicking “Novo Governo” directly unlocks the context in the same gesture as the phase change.
3. Also call `void engine.unlock()` at the top of `startNewGame`, `continueGame` and any primary handler that can fire without a preceding pointerdown (keyboard activation triggers `keydown` first, so the window listener already covers it; the explicit call is the safety net).
4. `engine.unlock()` is idempotent and returns a single promise; if `ctx.state === 'suspended'` after a gesture attempt, attach a one-time retry on the next gesture and show no sound yet. Never log unhandled rejections.
5. Media elements: only call `.play()` from inside the unlock chain / a user-gesture-initiated transition after the context has been unlocked; catch `NotAllowedError` and defer to the next gesture.
6. If `window.AudioContext` is missing or construction throws, the engine degrades to a no-op (`playSfx`/`playCue` do nothing; UI never breaks).

**Accessibility & reduced-sound:**
- Game is 100% playable muted; no information, timing, warning or outcome exists only in sound (Quality Bar §6).
- Mute (`M` shortcut toggles `settings.audio.muted` when focus is not in a text/range control; visible state in Settings + title toggle; optional speaker button in `TopBar`).
- `Sons reduzidos` switch as defined above; independent of `reduceMotion`/`prefers-reduced-motion` (motion setting never implicitly mutes sound, and vice versa).
- Keyboard and screen-reader users get the same switch/slider controls (`role="switch"`, `aria-checked`, `<label>`, `aria-valuetext`, focus visible, Escape closes modal unchanged).
- Volume sliders do not cause sudden loudness: unlocking fades master in from 0 to target over 400 ms; cue starts fade in 600 ms; phase transitions crossfade (no hard starts/stops), important for hyperacusis/tinnitus users.
- No audio-only stings for warnings: report warnings and danger states remain visual/text; sounds are always secondary.

### 5.5 Visibility, focus and error handling

- `document.visibilitychange`: when hidden → ramp master to 0 over 150 ms, then `ctx.suspend()` and pause any active `HTMLAudioElement` after the ramp; when visible → `ctx.resume()` (no gesture needed after prior unlock), restore master, re-sync loop/stems if the cue should be playing; if resume rejects, retry on next gesture.
- `pagehide`/`beforeunload`: stop media elements (prevents lingering audio on bfcache restore).
- Missing/failed asset: one console warning (not an unhandled rejection), cue/SFX skipped silently, game continues. Proof asserts **zero console errors** on the happy path.
- No timers for logic; one-shot scheduling uses `AudioContext.currentTime`; the tier-0 scene fade check uses the loop's scheduled start time + `timeupdate`/rAF-free `setTimeout` computed from the cue metadata (acceptable presentation timing, cleared on scene unmount).

### 5.6 Wiring into the existing phase machine (`src/App.tsx`)

Current `App.tsx`: `state.phase ∈ 'start' | 'prologue' | 'scene' | 'briefing' | 'warroom' | 'report' | 'epilogue'`; `settings` state persisted under `SETTINGS_KEY`; `overlays` render `Archive` and the inline Settings modal; handlers `startNewGame`, `continueGame`, `onChoose`, `onAdvanceScene`, `onOpenCouncil`, `onConfirmOrders`, `onNextTurn`.

Additions (no restructuring):

1. `App.tsx`: extend `Settings`/`DEFAULT_SETTINGS`/`loadSettings` with `audio`; add `useAudioDirector({ phase: state.phase, turn: state.turn, sceneIndex: state.sceneIndex, endingId: state.endingId, tension: tensionTier(state), chosenChoiceId: state.chosenChoiceId, choiceEffects: currentChoice(state)?.effects, archiveOpen, settingsOpen, audio: settings.audio })` once near the top (after state declarations). The hook owns all *state-driven* music/ambience/duck/`resolve_boom` decisions and calls `engine.setVolumes(settings.audio)` in an effect.
2. `App.tsx` handlers: call `void unlockAudio()` at the top of `startNewGame` and `continueGame`; add global `M` shortcut (ignoring inputs/ranges/modals or allowing within modal except when typing) toggling `settings.audio.muted`; `SettingsAudio` component inside the settings modal between “Reduzir animações” and “Partida em curso”; pass `soundOn`/`onToggleSound` into `StartScreen`.
3. `StartScreen` (`Screens.tsx`): corner sound switch; title music is started by the director once unlocked — if the very first gesture is the sound switch turning sound on, `unlock()` runs and MC-01 fades in on the title; if it turns sound off, nothing starts.
4. One-shot SFX are called directly where the action happens (typed `playSfx(id)` from `src/audio/director.ts`), so no prop drilling: exact wiring points per §3.2 table.
5. `scripts/proof.mjs`: audio-safe automated run. Expose a dev/test-only debug hook `window.__gcAudio` (guarded by `import.meta.env.DEV || location.search.includes('audioDebug')`) returning `{ contextState, currentCue, layers, lastSfx, volumes, unlocked }`. Proof asserts: before first click `unlocked === false` and `contextState === 'none'`; after clicking “Novo Governo”, `contextState === 'running'`; cue matches phase through all 7 phases including one epilogue variant; mute switch sets effective master 0 and screen still completes; reduced-sound toggle persists across reload; settings modal screenshot with “Som” controls; 0 console errors. A separate `scripts/audio-check.mjs` validates loudness/TP/sizes against §2.5/§5.3.

**Phase → audio target table (the director's truth table):**

| View | Music cue | Music bus | Ambience | Notes / one-shots |
|---|---|---|---|---|
| `start` | MC-01 loop | Full, −2 dB trim | AMB-01 at −10 dB (P1; none on first launch) | Starts only after unlock + not muted; 400 ms master fade-in; `openArchive`/`settingsOpen` → Overlay duck |
| `prologue` | MC-02 loop | Full, −3 dB trim | AMB-01 | `modal` → Overlay duck |
| `scene` | MC-04 Base (+ Tension by tier) | Bed; see §4.3 | AMB-01 (+ AMB-03 P1 tier ≥ 1) | Tier 0 fades out ~20 s after loop start if still reading; outcome → Full + `sting_*`; Continue → 0.8 s fade |
| `briefing` | MC-03 loop | Bed | AMB-02 → rises as MC-03 thins/ducks | Mount: `newspaper_rustle`; memo visible: `stamp_memo`; open council → 1.0 s fade |
| `warroom` | MC-05 Base + Tension | Full (−1 dB trim) | AMB-02 −6 dB (+ AMB-03 P1) | Tension when `tier ≥ 1` or operation armed/envelope exhausted; confirm → `confirm_orders` + 1.0 s fade |
| `report` | MC-06 one-shot (arranged foreground + coda) | Full, −2 dB trim | AMB-02 primary (+ AMB-03 P1 tier 2) | Mount: `resolve_boom` (−3 dB) + `paper_settle`; next → `page_turn`; no sounds for human cost |
| `epilogue` | MC-07 `state.endingId ?? 'guerra'` one-shot | Full | AMB-02 out → AMB-04 (night) after coda | Mount: `resolve_boom` (−4 dB) + `paper_settle`; after cue ends, ambience only; `openArchive`/`settingsOpen` → Overlay duck |
| Archive / Settings open (any phase) | unchanged | Overlay duck | unchanged | `modal_open`/`modal_close`; `tab_switch`, `archive_item_select` (P1) |

`state.phase === 'start'` renders `StartScreen` before the `<div className="app ...">` branch; the hook must be called before those returns (top of `App`) so hook order stays stable.

---

## 6. Production plan

### 6.1 In-house vs commissioned

| Workstream | Who | Method / tools | Deliverable |
|---|---|---|---|
| Audio engine, policy, director hook, settings UI, proof/test wiring | Engineering + Sound lead | TypeScript + Web Audio API; no new deps; Vitest for pure policy; Playwright debug hook | `src/audio/*`, `SettingsAudio.tsx`, extended proof, tests |
| P0/P1 UI SFX (sprite) | Sound lead in-house | Self-recorded foley (stamp on paper, 1960s typewriter, adding machine or synth transient layers, rotary phone, new spring, broadsheet, letter paper, wooden desk, nib) + synthesis for `resolve_boom`/`ui_blocked`; edited in a DAW/Audacity; 2–3 RR variations; baked room; ffmpeg sprite build | `p0-sprite.{ogg,m4a}` + JSON, loudness table |
| Ambience beds AMB-01/02 (P0), AMB-03 (P1), AMB-04 (P2) | Sound lead in-house | CC0/public-domain foley recordings with source log + synthesis/noise beds + careful editing; no intelligible voices; seamless loop construction in DAW | 4 stereo loops in both codecs |
| Score: 7 cue families (11 files), Tension stems, 3 stings | **Commissioned composer** (+ players) | Original composition on the *Motivo da Cifra*; real guitarra portuguesa, nylon viola, cello, felt piano (or high-quality licensed virtual instruments with live Portuguese guitar/viola/cello overdubs); mix/master to spec; 2 revision rounds | 48 kHz/24-bit WAV masters, loop points, stems, loudness sheet, both compressed codecs for integration |
| Licensing register & contracts | Studio Director + legal review | Written composer agreement; foley/CC0 source table; sample-library EULA check; contributor releases for instrumentalists | `plan/audio-licensing.md` (or `licensing/audio-register.md`) signed before publish |
| QA & proof | Engineering + Sound lead | Loudness script, size budgets, Playwright proof, manual listen on laptop speakers / headphones / phone, muted/ reduced-sound passes | Evidence for Quality Bar DD3/DD4 |

**Commission scope (indicative):** roughly 12 minutes of finished music across 11 files and 3 stings, plus stems and 2 revision rounds; 3–4 weeks elapsed including player sessions. **Indicative budget for CEO decision (not a quote): €4,000–9,000** for the slice score (composer fee + player session(s) + mixing/mastering; varies with live players and buyout terms). In-house foley/ambience/engine is Sound + Engineering sprint time, not cash outlay.

**Why not royalty-free tracks for the main score:** a generic “cinematic ambient” library would erase the Portuguese/office identity the brief is built on, create repetition and licensing ambiguity for OST/trailers, and cannot deliver the shared motif and sample-locked stems. Royalty-free/CC0 assets are used only for foley/ambience beds (logged) and as internal temp scratch until the commissioned cues arrive; manifest cue IDs stay fixed so final masters drop in by filename without code changes.

### 6.2 Licensing note

- **Composer/players:** written agreement before sessions; worldwide, perpetual, irrevocable licence (or assignment where local law permits) for the game, DLC, updates, trailers, marketing, streams, and an optional soundtrack release; delivery of WAV masters, stems, loop points and session files; composer credit (“Música original: …”); 2 revision rounds and defined acceptance against §2.5 loudness/format spec. Portuguese/EU authors’ rights include inalienable moral rights and economic rights are typically licensed/assigned in writing — have counsel review the contract.
- **Sample libraries / virtual instruments:** commercial licence permitting use in distributed games, trailers and OST; **never** ship raw library samples or unmixed stems if the EULA forbids redistribution; keep EULA PDF/screenshot on file.
- **Foley & ambience:** prefer self-recorded; otherwise CC0 or public-domain sources with URL, author, licence and download date logged; avoid “free for personal use” libraries; no sampling of commercial music, films, radio broadcasts, newsreels, fado records, speeches, or any real person’s voice.
- **No synthetic impersonation:** no AI voice cloning of Salazar, ministers, or any real person; the slice has no voice-over at all.
- **Register:** one row per shipped asset: id, file(s), origin (in-house / CC0 URL / composer / library), licence, contributor, date, loudness numbers, checksum, sign-off.

### 6.3 Milestones (next sprint → G2)

| Milestone | Target | Contents | DD evidence |
|---|---|---|---|
| **M0 — Brief approved** | Day 1–2 | This brief signed by Studio Director; composer brief + contract started; foley shot-list; settings UX approved. | DD0; signed brief |
| **M1 — Audio foundation + foley** | Week 1 | `src/audio/` engine + policy + manifest; `SettingsAudio` + title sound toggle + migration + `M` shortcut; P0 sprite recorded/edited/encoded; AMB-01/02 built; composer sketches of Motif + MC-01/MC-04 listened to and approved. | DD1/DD2; unit tests green; proof shows unlock + mute + reduced sound |
| **M2 — Score first pass wired** | Week 2–3 | All 7 cue families + stings delivered as approved masters (or final demos) and wired through manifest; reading duck/tier logic live; P1 SFX/AMB-03 if on track; loudness/TP report generated; listen test on 3 playback devices. | DD2; E2E proof all phases with audio; loudness sheet |
| **M3 — Mix, accessibility, gate evidence** | Week 3–4 | Stem pair for MC-04/MC-05 live and drift-checked; loudness/TP/size budgets pass; muted and reduced-sound full playthroughs; `proof/summary.json` + settings screenshot; licensing register complete; CEO listens on title, one scene tier 0/2, war room, one epilogue. | DD3; Quality Bar §8/§9 signed; gate G2 audio layer |
| **M4 — Polish / release-ready** | Post-G2 | P2 extras (ambience one-shots, press ticks), temp cues replaced by live-player final recordings if sampled, OST-friendly album masters, credits added, archival of session files. | DD4; lesson entry in `plan/lessons.md` |

**Risks & counters:** composer slips → manifest slots take approved demos, M3 ships what exists and marks pending cues; Ogg decode differences → `.m4a` fallback and decode-fallback proof; loudness creep on live players → measured masters, script gate; repetition (the Suzerain critique) → adaptive stems + composed codas + 7 families; scope creep → P0 list frozen at M1.

---

## 7. P0 / P1 / P2 implementation checklist (next sprint)

### P0 — must ship for the slice first hands-on

**Sound & assets**
- [ ] Approve the 5 pillars, *Motivo da Cifra* sketch, cue titles and epilogue variant mapping.
- [ ] Record/edit/encode P0 foley sprite: 16 entries per §3.2 (`ui_confirm`×2, `ui_back`×2, `ui_toggle`×2, `modal_open`, `modal_close`, `paper_open_letter`, `newspaper_rustle`, `stamp_soft`, `choice_select`, `page_turn`×2, `stepper_tick`×3, `ui_blocked`, `doctrine_select`, `operation_toggle`×2, `resolve_boom`, `paper_settle`); ≤ 350 kB per codec; TP ≤ −1 dBFS.
- [ ] Produce/edit AMB-01 `amb_lisbon_office` and AMB-02 `amb_press_room` (48 s seamless stereo loops, −26/−27 LUFS, TP ≤ −3 dBTP, no intelligible voices).
- [ ] Commission/deliver all 11 music files + 3 stings per §2.3–2.4 (MC-01, MC-02, MC-03, MC-04 base, MC-04 tension, MC-05 base, MC-05 tension, MC-06, MC-07 ×4, `sting_warm/tense/heavy`); 48 kHz/24-bit masters + `.ogg`/`.m4a`; loudness/TP sheet; loop points documented.
- [ ] Complete licensing register and composer/player agreements (`plan/audio-licensing.md`).

**Engineering**
- [ ] `src/audio/policy.ts` (pure): `tensionTier`, `outcomeTone`, `cueFor`, `duckFor`, volume curve, settings migration; `tests/audio-policy.test.ts`.
- [ ] `src/audio/manifest.ts` + generated `src/audio/p0-sprite.json`; `scripts/build-audio-sprite.mjs`; paths via `BASE_URL`.
- [ ] `src/audio/engine.ts`: lazy `AudioContext` + `unlock()` (pointerdown/keydown/touchend capture, idempotent), buses + master limiter + `sfxComp`, volume mapping, mute, reduced-sound, SFX sprite playback with RR/polyphony/rate-limit, buffer loops, streamed one-shots, crossfades, music duck + LPF, ambience crossfade + duck, visibility suspend/resume, no-op fallback, zero unhandled rejections.
- [ ] `src/audio/director.ts` `useAudioDirector(...)` with the §5.6 truth table (incl. tier-0 scene fade-out, tier 1/2 beds, stings on outcome, `resolve_boom` on report/epilogue, overlay duck for Archive/Settings) and `playSfx`.
- [ ] `src/App.tsx`: extend `Settings`/defaults/`loadSettings` with `audio` (deep-merge migration); call `unlockAudio()` in `startNewGame`/`continueGame`; global `M` mute shortcut; hook `useAudioDirector` at top before early return; render `SettingsAudio` in the Definições modal; pass sound props to `StartScreen`.
- [ ] `src/ui/SettingsAudio.tsx`: “Som” section — Mute + Sons reduzidos switches, four labelled sliders with `%`/`aria-valuetext`, live apply, disabled when muted, PT-PT labels, keyboard/focus support.
- [ ] Wire one-shot SFX at the exact points in §3.2: `Screens.tsx` (Start/Prologue/Briefing/Epilogue buttons, prologue paper, briefing rustle, memo stamp), `SceneView.tsx` (`choice_select`, Continue `page_turn`), `WarRoom.tsx` (stepper ticks, `ui_blocked` on no-op paths, doctrine, operation toggle, confirm composite), `ReportView.tsx` (next `page_turn`), `TopBar.tsx`/`Archive.tsx`/`App.tsx` (`ui_back`, `ui_confirm`, modals, toggles).
- [ ] Bundle check: zero new npm dependencies; audio JS ≤ 6 kB gzip; compressed P0 audio ≤ 9 MB.

**QA / proof / docs**
- [ ] `scripts/audio-check.mjs`: validate every shipped asset's integrated loudness, TP, duration, codec pair, byte budget against §2.5/§5.3; record results in `plan/audio-loudness.md`.
- [ ] Extend `scripts/proof.mjs` + dev-only `window.__gcAudio`: pre-gesture no context; post-click `running`; cue matches every phase (one run per epilogue id or seeded ending); title sound toggle; settings audio screenshot; mute complete playthrough; reduced-sound persistence across reload; 0 console errors.
- [ ] Manual listen pass: laptop speakers, wired headphones, phone speaker (music intelligible, no clipping, no harsh SFX, stamps land on press, stepper at high repeat does not machine-gun).
- [ ] Update `README.md` status (“music/sound P0 implemented”), `plan/CONTEXT.md`, `plan/lessons.md`; confirm settings modal copy mentions sound controls.

### P1 — polish before G2 sign-off (after P0 green)

- [ ] Adaptive stems for MC-04 and MC-05 fully exercised: drift test (5-minute loop, stems aligned within 1 ms), tier transitions at 2 s/1.5 s, local War Room tension override when operation armed or envelope hits 0.
- [ ] Outcome-tone rule verified against real scene choices (warm/tense/heavy distribution sane; no `heavy` on trivial choices); tune thresholds if needed.
- [ ] P1 SFX sprite: `tab_switch`, `archive_item_select`, `warning_tick` (+ `epilogue_reveal` reuse); wire IntersectionObservers once-per-mount.
- [ ] AMB-03 `amb_shortwave` tension layer wired at tiers 1/2 and `golpe` epilogue; gain staging checked on headphones.
- [ ] Archive/Settings overlay duck + LPF verified; Archive during prologue/war room does not restart cues.
- [ ] Live-player overdubs / final score masters replace any sampled placeholder; prepare OST-ready album masters (optional).
- [ ] Prefetch tuning: briefing→warroom→report→next briefing; confirm network waterfall shows no audio blocking interactivity and total payload within budget.

### P2 — backlog / post-slice

- [ ] P2 SFX: `press_tick`, `slider_tick`, `choice_hover`/`choice_focus`, `pool_zero`, `scene_enter`; second sprite loaded lazily.
- [ ] AMB-04 `amb_night_office` for epilogue/golpe; randomized low-level ambience one-shots (door, chair, phone), disabled in reduced-sound mode.
- [ ] Title-night ambience variant for returning players; subtle “audio unlocked” UX copy if playtests show confusion.
- [ ] Optional TopBar speaker/mute button; dedicated audio settings test for screen readers.
- [ ] Per-seat/era ambience & instrumentation packs for future seats (Governor, Officer, Liberation movement) and eras (1933, 1936, 1974) with local research/consultants — never reuse “Africa = drums”.
- [ ] OST release (Bandcamp/streaming), composer liner notes on the *Motivo da Cifra*, trailer mix (−16 LUFS), vinyl/merch later as decided.
- [ ] Controller/gamepad haptics + sound mapping when Tauri/controller support lands.

---

## 8. Open decisions for the Studio Director / CEO

1. **Composer engagement & budget** for the slice score (indicative €4k–9k; live Portuguese guitar/viola/cello recommended). Without sign-off by Day 2, M2 ships approved demos and P1 replaces them.
2. **Cue titles and motif sign-off** (*A Cifra do Governo*, *Gabinete, 7h30*, *Edição da Manhã*, *Palavra Dada*, *Mesa de Guerra*, *Contas do Trimestre*, *O Que Fica* variants) — names are cheap to change now, expensive after credits/OST copy.
3. **Default sound behaviour on first visit:** sound ON (unlocks on first gesture, visible title toggle) is the recommendation; alternative is sound OFF until explicitly enabled (more conservative, weaker first impression). Brief assumes ON.
4. **P1 scope:** confirm whether adaptive stems + live overdubs are in the G2 budget or deferred after the CEO’s first hands-on.

---

## 9. References (all links accessed 2026-12-16)

**Suzerain / Torpor Games**
- ModDB, “Introducing James Spence” (29 Mar 2019): https://moddb.com/games/suzerain/news/introducing-james-spence
- James Spence, *Suzerain (Original Soundtrack)*, Bandcamp: https://jamesspence.bandcamp.com/album/suzerain-original-soundtrack
- Torpor Games, 2021 Broadcasts (Feb 2021 music design/tracks; patch notes): https://torporgames.com/broadcasts-2021
- Torpor Games, 2023 Broadcasts (voice sessions, anthem, dynamic music experiments): https://torporgames.com/2023-broadcasts
- Torpor Games, 2025 Broadcasts (Babelsberg orchestral recording; Spence quote): https://torporgames.com/2025-broadcasts
- Steam news, “Suzerain Official Soundtrack: Out Now on Vinyl” (11 Jun 2025) and Apr–May 2025 Broadcast: https://store.steampowered.com/news/app/1207650
- Reviews: Redbrick https://redbrick.me/review-suzerain · TheXboxHub https://thexboxhub.com/suzerain-review · 3rd-strike https://3rd-strike.com/suzerain-review

**Comparable games / craft**
- Game Developer, “Road to the IGF: Lucas Pope’s *Papers, Please*” (2014): https://gamedeveloper.com/design/road-to-the-igf-lucas-pope-s-i-papers-please-i- ; devlog compilation: https://fguillen.github.io/PapersPleaseDevlogScrap
- Game Developer, “Road to the IGF: Lucas Pope’s *Return of the Obra Dinn*” (2019): https://gamedeveloper.com/business/road-to-the-igf-lucas-pope-s-i-return-of-the-obra-dinn-i-
- Piotr Musiał interviews, parts 1 & 2: https://ustatkowanygracz.pl/piotr-musial-interview-part-1 · https://ustatkowanygracz.pl/piotr-musial-interview-2
- Black Screen Records, “This War of Mine: Piotr Musiał” (2025): https://blackscreenrecords.com/blogs/news/this-war-of-mine-piotr-musial
- Crusader Kings III, “Dev Diary #32: Going Medieval on Audio”: https://www.crusaderkings.com/news/dev-diary-32-going-medieval-on-audio · Andreas Waldetoft: https://andreaswaldetoft.com/
- Laurence Chapman (80 Days): https://laurencechapman.com/ · inkle press kit: https://www.inklestudios.com/press/80days/
- Cultist Simulator OST: https://weatherfactory.bandcamp.com/album/cultist-simulator-ost · https://store.steampowered.com/app/988320/

**Technical**
- MDN, Autoplay guide for media and Web Audio APIs: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- MDN, Web Audio API best practices: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices
- MDN, Web audio codec guide: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs
- Designing Sound / Audiokinetic, “Different Loudness Ranges for Console and Mobile Games” (EBU R128, ITU-R BS.1770, true peak, LRA): https://designingsound.org/2013/02/20/different-loudness-ranges-for-console-and-mobile-games/

**Period palette**
- Portuguese guitar (tunings, 12 strings, Lisbon/Coimbra): https://patrimonios.pt/en/guitarra-portuguesa · https://lisboaemfado.com/guides/the-portuguese-guitar-and-its-twelve-strings · https://fadomagazine.com/articles/portuguese-guitar
- RTP Antena 1, “A Emissora Nacional nos anos 60 entre a propaganda e mudança” (A Voz do Ocidente, 1961): https://antena1.rtp.pt/rtpantena1/a-emissora-nacional-nos-anos-60-entre-a-propaganda-e-mudanca
- EHNE, shortwave broadcasters of the Portuguese political opposition, 1960s–70s: https://ehne.fr/en/encyclopedia/themes/material-civilization/between-control-and-liberty/shortwave-broadcasters-operated-portuguese-political-opposition-1960-1970s
- *Fados e Guitarradas* (Emissora Nacional programme, 1937–1961): https://pt.wikipedia.org/wiki/Fados_e_Guitarradas
