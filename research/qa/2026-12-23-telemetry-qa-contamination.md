# Telemetry QA contamination — 2026-12-23

## Status

`/tmp/opencode/guerra-telemetry.jsonl` is **preserved unedited** and is **not CEO playtest evidence**. Ad-hoc browser QA used development servers without isolating `TELEMETRY_LOG`, so automated sessions entered the file intended for the CEO's dev-phase playtests.

The final production proof runs had telemetry disabled and an isolated `TELEMETRY_LOG` set. They left the CEO file unchanged at **2026-12-23T07:13:35.395320175Z**, size **819,263 bytes**. The isolated gate file was absent because production proof emits no telemetry.

## Measured contamination

All rows were parsed as JSON; no malformed row was found.

| Measure | Whole current file | After the earlier audio-incident cutoff `2026-12-23T03:52:24Z` |
|---|---:|---:|
| Rows | **1,881** | **1,874** |
| `session_start` events | **642** | **635** |
| Headless `session_start` events | **642** | **635** |
| Non-headless `session_start` events | **0** | **0** |
| Distinct sessions | **334** | **327** |
| First event in scope | `2026-12-23T03:19:53.938Z` | `2026-12-23T04:20:04.089Z` |
| Last event in scope | `2026-12-23T07:13:35.278Z` | `2026-12-23T07:13:35.278Z` |

Whole-file event types:

- `session_start`: 642
- `continue_campaign`: 331
- `phase_change`: 331
- `theatre_cue`: 287
- `turn_resolved`: 287
- `archive_open`: 3

After the cutoff, the same event types were 635 / 331 / 331 / 287 / 287 / 3 respectively. Every current session has a HeadlessChrome user agent; there is no identifiable human session in this file. This does not prove that no human playtest happened elsewhere; it proves only that **this file cannot substantiate one**.

Machine-readable lead counts are retained in session evidence at `/tmp/cycle5-telemetry-contamination.json`. The log itself was not truncated, rewritten or reclassified retroactively.

## Root cause

Two separate QA workstreams used Vite development middleware without a unique telemetry destination:

1. Early objective-audio runs appended seven headless `session_start` rows between 03:19 and 03:52. The final audio script was corrected to redirect telemetry to `/tmp/guerra-audio-objective/telemetry.jsonl`.
2. Later ad-hoc map/visibility scripts repeated the same mistake at much greater volume, through 07:13. Their synthetic saves and HeadlessChrome sessions are QA fixtures, not human choices or CEO behaviour.

The summary reader previously reported the latest session without an evidence-class warning, making automated activity easy to mistake for a playtest.

## Corrective change

`scripts/telemetry-summary.mjs` now records, for every session in text, JSON and `--all` paths:

- `evidenceClass: "automated-qa"` when the initial user agent contains a recognised `HeadlessChrome`, `Playwright` or `PhantomJS` marker (case-insensitive);
- `evidenceClass: "unclassified"` otherwise;
- `humanPlaytestEvidence: false` unconditionally;
- an explicit `AUTOMATED QA — not human playtest evidence` or `UNCLASSIFIED — human playtest not verified` text line.

The existing `tests/telemetry.test.ts` suite gained two real child-process/temp-file regressions and passes **8/8**. Against the old script, both new tests fail (**2 failed / 6 passed**); after restoration, all eight pass. Temporary directories are removed in `finally`. Independent review simulated all 1,881 rows and confirmed **334/334 sessions = automated-qa**, with no path that emits a verified-human claim.

## Standing prevention rule

Every ad-hoc browser, audio or map QA run must use either:

1. a production preview with telemetry disabled; or
2. a unique `TELEMETRY_LOG` under a QA-specific temporary directory.

A shared CEO log is only for an identified human dev-phase playtest. QA evidence must record the log path and confirm that the CEO file was not written. Background servers must be stopped and their ports checked after the run.

## Residual limits

- The user-agent marker list is not an exhaustive automation detector. Marker-less headless browsers, headed Selenium and jsdom can remain `unclassified`; this is fail-closed because no session is called verified human, but the `automated-qa` label is best-effort.
- Only the earliest `session_start` user agent is inspected. Mixed-agent sessions would need a future policy; none exists in the current file.
- Playwright/PhantomJS branches, the no-`session_start` fallback and `--all` mode lack dedicated regression fixtures.
- Pre-existing reader quirks are unchanged: “latest” means last first-occurrence in file order, and an empty `--json` input prints a non-JSON notice with exit 0.
- `scripts/` is ignored by the current ESLint config; script syntax was checked with `node --check`, while the test file was linted. `HANDOFF.md` must not claim that ESLint covers `scripts/`.
