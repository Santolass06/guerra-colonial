# Accessibility audit — 2026-12-16

Owner: Studio Director. Tool: `scripts/a11y-audit.mjs` (Playwright + in-page checks, no new dependency), run by `npm run a11y` and included at the end of `npm run check`. Report artifact: `proof/a11y-report.json`.

## Scope covered automatically

- Language (`html lang="pt-PT"`), title, single visible `<h1>` and single visible `<main id="main-content">` per screen (start, prologue, scene, briefing).
- Heading hierarchy (no skipped levels among visible headings).
- Accessible names for all visible buttons, links, inputs, switches and tabs; switches expose `aria-checked`; range inputs and form controls are labelled; no positive `tabindex`.
- Visible images have non-empty `alt` unless decorative; portraits/photos carry descriptive alt and credit.
- Text contrast (WCAG AA: 4.5:1 normal, 3:1 large) computed from rendered colours and composited backgrounds across start, prologue, scene and briefing screens.
- Visible keyboard focus (≥2px outline or box-shadow) on the start control, skip link and the first six tab stops in game (Guardar, Menu, Arquivo, Ajuda, Definições, Continuar).
- Skip link «Saltar para o conteúdo principal»: first tabbable in the in-game DOM, becomes visible on focus, moves focus to `#main-content`.
- Modals: `role="dialog"`, `aria-modal="true"`, resolving `aria-labelledby`, focus moved inside, Tab focus trap, body scroll lock, Escape close and focus restored to the trigger; also covered for settings/archive in `npm run proof`.
- Reduced motion: settings switch adds `body.reduce-motion` and collapses animation/transition durations (plus `prefers-reduced-motion` media query).
- 200% text size reflow: no horizontal overflow on the briefing at 1440px.
- Mobile 390px at 132% text: zero horizontal overflow events (Playwright proof).

## Issues found and fixed in this pass

1. **Focus lost on dark surfaces** — the rule grouping `.topbar`, `.start-screen` and `.epilogue-screen` with `:focus-visible { outline: none }` (and a dangling comma) removed focus outlines on the top bar and title screen. Split the rule: dark surfaces now use a 2px `--gold-soft` outline, while only programmatic headings/main targets suppress outlines.
2. **Muted text contrast** — `--ink-faint` (#7b6f5e) gave 4.3–4.4:1 on paper/newsprint (below 4.5:1). Darkened to #6b5f50 (≈4.9:1 on paper, >5:1 on newsprint) across captions, dates, kickers and labels.
3. **Gradient-only backgrounds** — `.topbar`, `.start-screen`, `.epilogue-screen` and `.btn-primary` had gradients without a solid `background-color` fallback, making contrast unreliable under forced-colours/old engines. Added solid fallback colours.
4. **Missing skip link** — added a keyboard skip link as the first focusable element in game, with visible-on-focus styling, and `id="main-content" tabIndex={-1}` on every screen's `<main>`.
5. **Outdated meta description** — `index.html` still said "Livro I (1961–1962)"; updated to the full 1961–1974 arc and added `theme-color`.
6. **Audit harness bugs** — corrected the skip-link order test (first tabbable, not next-after-h1), a JavaScript precedence bug in the reduced-motion duration check, and contrast sampling for gradient backgrounds.

## Remaining known limits (not blocking the slice)

- Automated checks cannot replace testing with real screen readers (NVDA/VoiceOver) or users with disabilities; recommend a manual session before release.
- Complex data visualisations (meters) expose numeric values via `aria-label`/visible text, but the decorative bars themselves are `aria-hidden`; no chart alternative beyond the text label is offered.
- Recorded audio cues do not exist yet (procedural Web Audio is non-essential and can be muted with M or settings); no audio-only information is conveyed.
- Captions/transcripts for future recorded media, and an English localisation, remain pending.
