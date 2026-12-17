import { existsSync } from 'node:fs';
import { CODEX } from '../../src/content/era1961/codex';
import { EN_CODEX, codexInLang } from '../../src/content/era1961/enCodex';
import { PORTRAITS, CODEX_PORTRAITS } from '../../src/content/era1961/portraits';

const log = (...a: unknown[]) => console.log(...a);
const fail: string[] = [];
const check = (c: boolean, m: string) => { if (!c) fail.push(m); };

log('=== CODEX / EN_CODEX ===');
log('CODEX entries:', CODEX.length, 'unique ids:', new Set(CODEX.map((c) => c.id)).size);
log('EN_CODEX entries:', Object.keys(EN_CODEX).length);
const missingEn = CODEX.filter((c) => !EN_CODEX[c.id]).map((c) => c.id);
const extraEn = Object.keys(EN_CODEX).filter((id) => !CODEX.some((c) => c.id === id));
log('missing EN:', missingEn, 'extra EN:', extraEn);
for (const c of CODEX) {
  const en = EN_CODEX[c.id];
  if (!en) continue;
  if (!en.name || !en.kicker || !Array.isArray(en.paragraphs) || en.paragraphs.length !== c.paragraphs.length) fail.push(`EN parity mismatch ${c.id}: paragraphs ${en.paragraphs?.length} vs ${c.paragraphs.length}`);
  const loc = codexInLang(c, 'en');
  if (!loc.translated) fail.push(`codexInLang says untranslated ${c.id}`);
  if (loc.entry.name !== en.name || loc.entry.kicker !== en.kicker) fail.push(`codexInLang merge mismatch ${c.id}`);
  if (c.fiction !== undefined && en.fiction === undefined) fail.push(`EN missing fiction note ${c.id}`);
}
// print any entries whose EN paragraph looks identical to PT (copy-paste risk)
const identical = CODEX.filter((c) => EN_CODEX[c.id]?.paragraphs.some((p, i) => p === c.paragraphs[i])).map((c) => c.id);
log('entries with any EN paragraph identical to PT:', identical);
const enKeys = CODEX.filter((c) => EN_CODEX[c.id]);
log('sample EN names:', enKeys.slice(0, 3).map((c) => `${c.id}: ${codexInLang(c, 'en').entry.name} / ${codexInLang(c, 'en').entry.kicker}`));

log('\n=== PORTRAITS ===');
const ids = Object.keys(PORTRAITS);
const withSrc = ids.filter((id) => Boolean(PORTRAITS[id].src));
const withoutSrc = ids.filter((id) => !PORTRAITS[id].src);
log('total portraits:', ids.length, '| with src:', withSrc.length, '| without src (monograms):', withoutSrc.length);
for (const id of withSrc) {
  const p = PORTRAITS[id];
  const file = `${process.cwd()}/public${p.src}`;
  const ok = existsSync(file);
  if (!ok) fail.push(`missing portrait file ${p.src} for ${id}`);
  if (!p.credit) fail.push(`photo ${id} missing credit`);
  if (p.illustration) fail.push(`photo ${id} flagged illustration`);
  log(`  PHOTO ${id}: src=${p.src} file=${ok} credit="${p.credit}"`);
}
log('\nMonogram entries (no src):');
const realNoSrc: string[] = [];
const ficNoSrc: string[] = [];
for (const id of withoutSrc) {
  const p = PORTRAITS[id];
  if (p.fictional) ficNoSrc.push(id); else realNoSrc.push(id);
  log(`  MONO ${id}: name="${p.name}" fictional=${Boolean(p.fictional)} initials=${p.initials}`);
}
log('monogram counts: non-fictional/real:', realNoSrc.length, realNoSrc, '| fictional:', ficNoSrc.length, ficNoSrc);
log('monogram total:', withoutSrc.length);

log('\nCODEX_PORTRAITS:', Object.keys(CODEX_PORTRAITS).length);
const missingPortraitTargets = Object.entries(CODEX_PORTRAITS).filter(([, pid]) => !PORTRAITS[pid]);
const missingCodexTargets = Object.entries(CODEX_PORTRAITS).filter(([cid]) => !CODEX.some((c) => c.id === cid));
log('CODEX_PORTRAITS missing portrait:', missingPortraitTargets, 'missing codex entry:', missingCodexTargets);
const photoBackedCodex = Object.entries(CODEX_PORTRAITS).filter(([, pid]) => Boolean(PORTRAITS[pid]?.src));
const monoCodex = Object.entries(CODEX_PORTRAITS).filter(([, pid]) => !PORTRAITS[pid]?.src);
log('codex entries mapped to photos:', photoBackedCodex.length, photoBackedCodex.map(([c, p]) => `${c}->${p}`).join(', '));
log('codex entries mapped to monograms:', monoCodex.length, monoCodex.map(([c, p]) => `${c}->${p}`).join(', '));
const unMappedCodex = CODEX.filter((c) => !CODEX_PORTRAITS[c.id]).map((c) => c.id);
log('codex entries with no portrait mapping:', unMappedCodex.length, unMappedCodex.join(', '));

// new photo list vs old 8
const old8 = ['salazar', 'tomas', 'moreira', 'galvao', 'delgado', 'cabral', 'neto', 'roberto'];
const new15 = withSrc.filter((id) => !old8.includes(id));
log('new photos (15 expected):', new15.length, new15.join(', '));
for (const id of new15) {
  if (!PORTRAITS[id].credit) fail.push(`new photo ${id} missing credit`);
}
check(missingEn.length === 0, `missing EN codex: ${missingEn.join(',')}`);
check(extraEn.length === 0, `extra EN codex: ${extraEn.join(',')}`);
check(realNoSrc.length + ficNoSrc.length === withoutSrc.length, 'monogram count');
log('\nFAILURES', fail);
import('node:fs').then((fs) => {
  fs.writeFileSync('/tmp/opencode/qa-p3/logs/portraits.json', JSON.stringify({ codexCount: CODEX.length, enCount: Object.keys(EN_CODEX).length, missingEn, extraEn, identical, photoIds: withSrc, new15, realNoSrc, ficNoSrc, photoBackedCodex: photoBackedCodex.map(([c, p]) => `${c}->${p}`), monoCodex: monoCodex.map(([c, p]) => `${c}->${p}`), fail }, null, 2));
  const expected = CODEX.map((c) => ({ id: c.id, category: c.category, name: EN_CODEX[c.id].name, kicker: EN_CODEX[c.id].kicker, paragraphs: EN_CODEX[c.id].paragraphs, fiction: EN_CODEX[c.id].fiction ?? null, portraitId: CODEX_PORTRAITS[c.id] ?? null }));
  fs.writeFileSync('/tmp/opencode/qa-p3/logs/codex-en-expected.json', JSON.stringify(expected, null, 2));
});
