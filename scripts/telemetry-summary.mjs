#!/usr/bin/env node
// Local dev telemetry reader: summarizes the latest play session from /tmp/opencode/guerra-telemetry.jsonl
// Usage: node scripts/telemetry-summary.mjs [--all] [--json] [path]
import { existsSync, readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const jsonOut = args.includes('--json');
const all = args.includes('--all');
const file = args.find((a) => !a.startsWith('--')) || process.env.TELEMETRY_LOG || '/tmp/opencode/guerra-telemetry.jsonl';

if (!existsSync(file)) {
  console.log(`No telemetry log at ${file}. Play the dev preview (VITE_TELEMETRY=1) first.`);
  process.exit(0);
}

const events = [];
for (const line of readFileSync(file, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  try {
    events.push(JSON.parse(line));
  } catch {
    /* skip malformed line */
  }
}

const bySession = new Map();
for (const ev of events) {
  const sid = ev.sessionId || 'unknown';
  if (!bySession.has(sid)) bySession.set(sid, []);
  bySession.get(sid).push(ev);
}

function summarize(sid, evs) {
  evs.sort((a, b) => String(a.ts).localeCompare(String(b.ts)) || (a.seq ?? 0) - (b.seq ?? 0));
  const start = evs.find((e) => e.type === 'session_start') || evs[0];
  const evidenceClass = /HeadlessChrome|Playwright|PhantomJS/i.test(String(start?.userAgent ?? ''))
    ? 'automated-qa'
    : 'unclassified';
  const first = evs[0];
  const last = evs[evs.length - 1];
  const durationMin = ((new Date(last.receivedAt || last.ts).getTime() - new Date(first.receivedAt || first.ts).getTime()) / 60000).toFixed(1);
  const phases = evs.filter((e) => e.type === 'phase_change').map((e) => `${e.from}→${e.to}@t${e.turn}`);
  const scenes = evs.filter((e) => e.type === 'scene_enter');
  const choices = evs.filter((e) => e.type === 'choice_made');
  const turns = evs.filter((e) => e.type === 'turn_resolved');
  const theatre = evs.filter((e) => e.type === 'theatre_cue');
  const ending = evs.find((e) => e.type === 'ending_reached');
  const settings = evs.filter((e) => e.type === 'settings_changed');
  const modals = evs.filter((e) => ['archive_open', 'settings_open', 'help_open', 'credits_open', 'menu_open', 'manual_save'].includes(e.type));
  const result = {
    sessionId: sid,
    evidenceClass,
    humanPlaytestEvidence: false,
    firstEvent: first.ts,
    lastEvent: last.ts,
    durationMin: Number(durationMin),
    meta: start
      ? {
          lang: start.lang,
          fontScale: start.fontScale,
          reduceMotion: start.reduceMotion,
          viewport: start.viewport,
          userAgent: start.userAgent,
          campaignSave: start.campaignSave,
          guidedSave: start.guidedSave,
        }
      : null,
  };
  const lines = [];
  lines.push(`SESSION ${sid}  ${result.firstEvent} → ${result.lastEvent}  (${durationMin} min)`);
  lines.push(`  evidence: ${evidenceClass === 'automated-qa' ? 'AUTOMATED QA — not human playtest evidence' : 'UNCLASSIFIED — human playtest not verified'}`);
  if (result.meta) lines.push(`  meta: ${JSON.stringify(result.meta)}`);
  lines.push(`  events: ${evs.length} | phases: ${phases.length} | scenes: ${scenes.length} | choices: ${choices.length} | turns resolved: ${turns.length} | theatre cues: ${theatre.length} | settings changes: ${settings.length} | modals/actions: ${modals.length}`);
  if (settings.length) lines.push(`  settings: ${settings.map((e) => `${e.lang || ''}/${e.fontScale || ''}${e.reduceMotion ? '/reduce' : ''}`).join(', ')}`);
  if (modals.length) lines.push(`  modals/actions: ${modals.map((e) => e.type + (e.entryId ? `:${e.entryId}` : '')).join(', ')}`);
  if (turns.length) {
    lines.push('  turns:');
    for (const t of turns) {
      const reqs = (t.orders?.requests || []).map((r) => `${r.title}: ${r.label ?? r.answer} (${r.cost ?? 0})`).join(' | ');
      const ops = (t.orders?.operacoes || []).join(', ') || '—';
      lines.push(`    t${t.turn}${t.guided ? ' [guided]' : ''} ${t.reportTitle || ''} — reserves ${t.reserves}, Angola ${Math.round(t.theatres?.angola?.controlo ?? 0)}/${Math.round(t.theatres?.angola?.guerrilha ?? 0)}/${Math.round(t.theatres?.angola?.apoio ?? 0)}, ops: ${ops}`);
      if (reqs) lines.push(`      decisions: ${reqs}`);
      if (t.warnings?.length) lines.push(`      warnings: ${t.warnings.join(' || ')}`);
      if (t.orders) lines.push(`      orders: contingent ${t.orders.contingente}k | ramos ${JSON.stringify(t.orders.ramos)} | doutrina ${JSON.stringify(t.orders.doutrina)}${t.turnDurationMs ? ` | phase ${Math.round(t.turnDurationMs / 1000)}s` : ''}`);
    }
  }
  if (theatre.length) {
    lines.push('  theatre:');
    for (const th of theatre) lines.push(`    t? ${th.opName || th.opId} ${th.sceneId} phase ${th.phaseIndex}/${th.phases} grade=${th.grade ?? '—'} exposed=${th.exposed ?? '—'} alt=${th.alternateHistory ?? '—'}`);
  }
  if (choices.length) {
    lines.push('  choices:');
    for (const c of choices) {
      lines.push(`    ${c.sceneId} (${c.title || ''}) → ${c.choiceId}: ${c.label || ''}${c.dwellMs ? ` [${Math.round(c.dwellMs / 1000)}s]` : ''}`);
    }
  }
  if (ending) {
    lines.push(`  ENDING: ${ending.endingId} — ${ending.title} | turn ${ending.turn} | successor ${ending.successor ?? '—'} | elapsed ${Math.round((ending.elapsedMs || 0) / 1000)}s | reserves ${ending.reserves}`);
  } else {
    lines.push('  ENDING: not reached yet (in progress)');
  }
  result.turns = turns;
  result.choices = choices;
  result.ending = ending;
  result.phases = phases;
  return { result, lines };
}

const sessions = [...bySession.entries()].map(([sid, evs]) => summarize(sid, evs));
if (all) {
  if (jsonOut) console.log(JSON.stringify(sessions.map((s) => s.result), null, 2));
  else for (const s of sessions) console.log(s.lines.join('\n') + '\n');
} else {
  const latest = sessions[sessions.length - 1];
  if (!latest) {
    console.log('No sessions found.');
    process.exit(0);
  }
  if (jsonOut) console.log(JSON.stringify(latest.result, null, 2));
  else console.log(latest.lines.join('\n'));
}
