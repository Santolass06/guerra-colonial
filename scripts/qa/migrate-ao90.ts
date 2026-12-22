import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { exceptionIndexForHit, legacyHits, readVisibleFragments, scanProductSources } from './orthography-policy';

interface Edit {
  start: number;
  end: number;
  replacement: string;
  form: string;
}

const write = process.argv.includes('--write');
const root = 'src';
const before = scanProductSources(root);
const editsByFile = new Map<string, Edit[]>();
const walk = (dir: string): string[] => {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.tsx?$/.test(entry) && entry !== 'en.ts' && entry !== 'enCodex.ts' ? [path] : [];
  });
};

for (const path of walk(root)) {
  const file = `${root}/${relative(root, path).split(sep).join('/')}`;
  const scan = readVisibleFragments(path);
  const edits: Edit[] = [];
  for (const fragment of scan.fragments) {
    for (const hit of legacyHits(fragment.value)) {
      if (exceptionIndexForHit(fragment.value, file, hit) >= 0) continue;
      edits.push({
        start: fragment.start + hit.index,
        end: fragment.start + hit.index + hit.length,
        replacement: hit.replacement,
        form: hit.form,
      });
    }
  }
  if (edits.length) editsByFile.set(path, edits);
}

let replacements = 0;
for (const [path, edits] of editsByFile) {
  const scan = readVisibleFragments(path);
  let source = scan.source;
  edits.sort((a, b) => b.start - a.start);
  for (const edit of edits) {
    source = source.slice(0, edit.start) + edit.replacement + source.slice(edit.end);
    replacements++;
  }
  console.log(`${path}: ${edits.length} replacements [${[...new Set(edits.map((edit) => edit.form))].slice(0, 12).join(', ')}]`);
  if (write) writeFileSync(path, source);
}

const after = scanProductSources(root);
console.log(JSON.stringify({
  mode: write ? 'write' : 'dry-run',
  filesChanged: editsByFile.size,
  replacements,
  remaining: after.hits.filter((hit) => hit.exception === null).length,
  exempt: after.hits.filter((hit) => hit.exception !== null).length,
  warnings: after.warnings,
  unusedExceptions: after.unusedExceptions,
  beforeVisibleHits: before.hits.filter((hit) => hit.exception === null).length,
}, null, 2));
