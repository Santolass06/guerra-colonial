import { REQUESTS } from '../../src/content/era1961/requests';
import { EN_REQUESTS } from '../../src/content/era1961/en';
const issues: string[] = [];
for (const req of REQUESTS) {
  const costs = new Set(req.options.map((o) => o.cost));
  const en = EN_REQUESTS[req.id];
  const allPt = [
    ['summary', req.summary],
    ...req.letter.map((p, i) => [`letter${i}`, p] as [string, string]),
    ...req.options.flatMap((o) => [
      [`label:${o.id}`, o.label] as [string, string],
      ...(o.consequence ? o.consequence.letter.paragraphs.map((p, i) => [`cons:${o.id}:${i}`, p] as [string, string]) : []),
    ]),
  ];
  const allEn = [
    ['summary', en.summary],
    ...en.letter.map((p, i) => [`letter${i}`, p] as [string, string]),
    ...req.options.flatMap((o) => {
      const eo = en.options[o.id];
      return eo ? [
        [`label:${o.id}`, eo.label] as [string, string],
        ...((eo.letterParagraphs ?? []).map((p, i) => [`cons:${o.id}:${i}`, p] as [string, string])),
      ] : [];
    }),
  ];
  for (const [field, text] of allPt) {
    for (const m of text.matchAll(/(\d[\d\s]*)\s*milhares/gi)) {
      const n = Number(m[1].replace(/\s/g, ''));
      if (n !== 0 && !costs.has(n)) issues.push(`${req.id} PT ${field}: mentions ${n} not in costs ${[...costs].join(',')} ("${text.slice(0, 90)}")`);
    }
  }
  for (const [field, text] of allEn) {
    for (const m of text.matchAll(/(\d[\d\s,]*)\s*thousand/gi)) {
      const n = Number(m[1].replace(/[\s,]/g, ''));
      if (n !== 0 && !costs.has(n)) issues.push(`${req.id} EN ${field}: mentions ${n} not in costs ${[...costs].join(',')} ("${text.slice(0, 90)}")`);
    }
  }
}
console.log('cost-letter issues:', issues.length, issues);
