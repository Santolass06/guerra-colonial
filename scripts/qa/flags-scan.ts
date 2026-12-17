import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
function walk(dir: string): string[] {
  const out: string[] = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(ts|tsx)$/.test(f)) out.push(p);
  }
  return out;
}
const files = walk('src');
const written = new Map<string, string[]>();
const read = new Map<string, string[]>();
const add = (m: Map<string,string[]>, k: string, where: string) => { if (!m.has(k)) m.set(k, []); m.get(k)!.push(where); };
for (const file of files) {
  const txt = readFileSync(file, 'utf8');
  // flags: { key: ... } literals (single-line object keys)
  for (const m of txt.matchAll(/flags:\s*\{([^}]*)\}/g)) {
    for (const km of m[1].matchAll(/(?:^|,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g)) add(written, km[1], file);
  }
  for (const m of txt.matchAll(/\[\s*[`'"]ans_\$\{[^}]+\}[`'"]\s*\]/g)) add(written, 'ans_<requestId>', file);
  for (const m of txt.matchAll(/flag:\s*'([a-zA-Z0-9_]+)'/g)) add(written, m[1], file);
  for (const m of txt.matchAll(/flags\.([a-zA-Z_][a-zA-Z0-9_]*)/g)) add(read, m[1], file);
  for (const m of txt.matchAll(/flags\[['"]([a-zA-Z_][a-zA-Z0-9_]*)['"]\]/g)) add(read, m[1], file);
  for (const m of txt.matchAll(/f\.([a-zA-Z_][a-zA-Z0-9_]*)/g)) add(read, m[1], file);
  for (const m of txt.matchAll(/flags:\s*\{\s*\[`([^`]+)`\]/g)) add(written, m[1], file);
}
console.log('Written flags:', written.size);
console.log('Read flags:', read.size);
console.log('\nWritten but never read statically:');
for (const [k, where] of [...written.entries()].sort()) if (!read.has(k)) console.log(' ', k, '<-', [...new Set(where)].join(', '));
console.log('\nRead but never written statically:');
for (const [k, where] of [...read.entries()].sort()) if (!written.has(k)) console.log(' ', k, '<-', [...new Set(where)].join(', '));
