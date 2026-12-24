# Telemetry contamination — cycle-9 audio smoke (2026-12-23)

**Status:** contaminated source preserved unedited and **excluded from all human-playtest and CC-1 acceptance evidence**. Every recorded row is automated HeadlessChrome QA, not CEO activity.

## Evidence

- File: `/tmp/guerra-cycle8-ceo-playtest-1798064089592.jsonl`
- SHA-256: `ab8b7c3b20cc7080b0f2ff662b129194e4498b92d1e42fa42318c7fa8ccad30a`
- 15 rows in two sessions; the file was not edited, filtered or truncated.
- Session `a8679e5b-bda1-4c92-8cb1-83c324a77bba`: one `session_start` at 22:15:14Z, HeadlessChrome/159.
- Session `93391ff3-f8df-4847-bc92-0a636b1b03ab`: 14 rows from 22:44:21Z to 22:44:25Z, HeadlessChrome/156: three session starts, three settings changes, two guided starts, two phase changes, two settings opens, one credits open and one guided continue.
- `scripts/telemetry-summary.mjs` classifies the latest session as `AUTOMATED QA — not human playtest evidence` and `humanPlaytestEvidence: false`.

## Root cause and impact

The Lead reused the existing Vite dev server for the cycle-9 audio smoke without first inspecting its environment. That server had `TELEMETRY_LOG=/tmp/guerra-cycle8-ceo-playtest-1798064089592.jsonl`, so the automated browser wrote into the CEO-named log instead of a fresh QA log. This bypassed the existing D30 isolation requirement; it did not change product code, saves or external systems, and must not be used as evidence of human behaviour or acceptance.

## Containment

- Preserved the contaminated file byte-for-byte with the hash above and recorded both automated sessions here.
- Stopped the dev server (PID 1383366); its background process exited 143 and `http://127.0.0.1:5173/` subsequently returned `000`.
- Required a fresh unique `TELEMETRY_LOG` for any further dev-server QA and `VITE_TELEMETRY=0` for the production-preview gate. Final gate isolation evidence is recorded in the cycle-9 implementation report.
- Existing D30 remains the governing rule; no new rule was added. Before any further browser launch, verify the server environment and log path rather than assuming an existing server is isolated.
