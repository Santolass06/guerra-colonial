# Playtest kit — vertical slice "O Ano Horrível" (1961–62)

Date: 2026-12-16. Owner: QA & Playtest. Purpose: run the CEO's first hands-on and collect evidence against `plan/quality-bar.md` (experience layer, PXI scorecard, accessibility, historical rigour).

## How to run
```bash
cd guerra-colonial
npm run build && npm run preview     # http://127.0.0.1:4173
# or during development: npm run dev  # http://127.0.0.1:5173
```
Approx. duration: 20–35 minutes for the six turns + epilogue. Autosave is automatic ("Continuar" on the title screen).

## What to try (15 minutes, checklist)
1. Start → "Novo Governo": read the letter, open the cabinet; in the Santa Maria scene choose the option closest to you in 1961.
2. New turn: read the newspaper, the reserved memo, the agenda and Angola situation; open the Council.
3. In the Cassange, 15 March and Aprilada scenes, decide as Salazar might (or differently) and notice the outcome text.
4. War room: distribute the 800 thousand contos across the five areas; add a contingent (step 5 = 5,000 men); pick a doctrine; check the live reserve estimate before confirming.
5. Read the quarterly report: narrative, Angola numbers, human cost, indicators, press echoes.
6. Repeat to December 1962; reach an epilogue; open the Archive (tabs: Pessoas / Instituições e termos / Cronologia e lugares).
7. Settings: text size A+/A−, reduce motion, mute (M), music/effects sliders, reduced sound.
8. Reload mid-game: title screen → "Continuar" resumes exactly where you were.
9. Keyboard-only once: Tab/Shift+Tab, Enter/Space, Escape closes Archive/Settings/confirm; focus returns to the button that opened the modal.
10. Mobile/narrow: 390 px wide with 132% text — no horizontal scroll; top bar scrolls away.

## PXI scorecard (after one full playthrough)
Rate each statement 1 (strongly disagree) to 7 (strongly agree). This is the adapted Player Experience Inventory (Abeele et al., 2020) from `plan/quality-bar.md`:

| # | Construct | Statement |
|---|---|---|
| 1 | Ease of control | It was clear how to make decisions and use the levers of government. |
| 2 | Goals and rules | I understood what the Head of Government can and cannot do, and what was at stake. |
| 3 | Challenge | The decisions were hard because of the trade-offs, not because the game was confusing. |
| 4 | Progress feedback | The report, newspapers and theatre numbers showed me the consequences of my choices. |
| 5 | Audiovisual appeal | I liked the look, sound and feel of the game. |
| 6 | Meaning | My choices felt relevant and connected to something real. |
| 7 | Curiosity | I wanted to see what would happen next. |
| 8 | Immersion | The 1961–62 world held together: no anachronism, no broken voice. |
| 9 | Mastery | Learning the system changed my results; I would play differently next time. |
| 10 | Autonomy | Several approaches felt viable; I could govern as I saw fit. |

Open questions:
- Which decision felt hardest, and why?
- Which consequence surprised you most (or failed to arrive)?
- What pulled you out of the world (language, fact, number, UI, sound)?
- What did you want to do that the game did not let you do?
- One scene or line you would cut; one you would expand.
- Would you play the next book (1963–65)? With which seat/role?

## Evidence to attach
- Ending reached (A Semente / A Guerra Instalada / O Punho Fechado / A Cadeira Treme) and main flags you remember.
- Any console error (F12 → Console), screenshot of any visual defect.
- Time played and whether you used keyboard-only / mobile / text-scale settings.

## Known gaps (not bugs, by design for v0.1)
- No recorded music/sound yet: score and effects are synthesised live by the game (v0); listening pass pending.
- No portraits/illustrations yet (typographic identity only).
- Relationships/private-life layer not yet authored (first scenes planned after History Desk phase 2 dossiers).
- Only Angola is active; Guiné (1963) and Moçambique (1964) open in Book II.
- Other seats (Governor, Officer, Liberation movements) and eras (1933, 1936, 1974) are final-product scope, not in this slice.
- English localisation not yet.
