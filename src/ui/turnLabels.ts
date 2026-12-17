import type { Lang } from '../i18n';

const MONTHS_EN: Record<string, string> = {
  janeiro: 'January',
  fevereiro: 'February',
  março: 'March',
  abril: 'April',
  maio: 'May',
  junho: 'June',
  julho: 'July',
  agosto: 'August',
  setembro: 'September',
  outubro: 'October',
  novembro: 'November',
  dezembro: 'December',
};

const SHORT_EN: Record<string, string> = {
  Jan: 'Jan',
  Fev: 'Feb',
  Mar: 'Mar',
  Abr: 'Apr',
  Mai: 'May',
  Jun: 'Jun',
  Jul: 'Jul',
  Ago: 'Aug',
  Set: 'Sep',
  Out: 'Oct',
  Nov: 'Nov',
  Dez: 'Dec',
};

const CHAPTER_PATTERNS: [RegExp, string][] = [
  [/^O Ano Horr[ií]vel · III$/, 'The Grim Year · III'],
  [/^O Ano Horr[ií]vel · II$/, 'The Grim Year · II'],
  [/^O Ano Horr[ií]vel · I$/, 'The Grim Year · I'],
];

const CHAPTERS_EN: Record<string, string> = {
  'O Ano da Prova · I': 'The Year of Trial · I',
  'O Ano da Prova · II': 'The Year of Trial · II',
  'O Ano da Prova · III': 'The Year of Trial · III',
  'O Ano da Guiné · I': 'The Year of Guinea · I',
  'O Ano da Guiné · II': 'The Year of Guinea · II',
  'O Ano da Guiné · III': 'The Year of Guinea · III',
  'O Ano dos Três Teatros · I': 'The Year of Three Theatres · I',
  'O Ano dos Três Teatros · II': 'The Year of Three Theatres · II',
  'O Ano dos Três Teatros · III': 'The Year of Three Theatres · III',
  'Orgulhosamente Sós · I': 'Proudly Alone · I',
  'Orgulhosamente Sós · II': 'Proudly Alone · II',
  'Orgulhosamente Sós · III': 'Proudly Alone · III',
  'O Ano Longo · I': 'The Long Year · I',
  'O Ano Longo · II': 'The Long Year · II',
  'O Ano Longo · III': 'The Long Year · III',
  'O Ano das Águas · I': 'The Year of Waters · I',
  'O Ano das Águas · II': 'The Year of Waters · II',
  'O Ano das Águas · III': 'The Year of Waters · III',
  'A Cadeira Vazia · I': 'The Empty Chair · I',
  'A Cadeira Vazia · II': 'The Empty Chair · II',
  'A Cadeira Vazia · III': 'The Empty Chair · III',
  'A Primavera': 'The Spring',
  'O Ano das Grandes Operações': 'The Year of Great Operations',
  'A Autonomia Progressiva': 'Progressive Autonomy',
  'O Plano de Senghor': 'The Senghor Plan',
  'O Cerco': 'The Siege',
  'O 25 de Abril': '25 April',
  'Livro VI · A Junta e a maioria silenciosa': 'Book VI · The Junta and the silent majority',
  'Livro VI · O 11 de Março': 'Book VI · 11 March',
  'Livro VI · O 25 de Abril de 1975': 'Book VI · 25 April 1975',
  'Livro VI · O Verão Quente': 'Book VI · The Hot Summer',
  'Livro VI · A Constituição': 'Book VI · The Constitution',
};

function monthsInLang(text: string): string {
  return text
    .replace(/\b(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/g, (m) => MONTHS_EN[m] ?? m)
    .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+de\s+(\d{4})\b/g, '$1 $2');
}

function mapShortMonths(text: string): string {
  return text.replace(/\b(Jan|Fev|Mar|Abr|Mai|Jun|Jul|Ago|Set|Out|Nov|Dez)\b/g, (m) => SHORT_EN[m] ?? m);
}

export function periodInLang(period: string, lang: Lang): string {
  return lang === 'en' ? monthsInLang(period) : period;
}

export function chapterInLang(chapter: string, lang: Lang): string {
  if (lang !== 'en') return chapter;
  for (const [pattern, replacement] of CHAPTER_PATTERNS) {
    if (pattern.test(chapter)) return replacement;
  }
  return CHAPTERS_EN[chapter] ?? chapter;
}

export function shortInLang(short: string, lang: Lang): string {
  return lang === 'en' ? mapShortMonths(short) : short;
}

export function turnInfoInLang(info: { period: string; chapter: string; short: string }, lang: Lang) {
  return {
    period: periodInLang(info.period, lang),
    chapter: chapterInLang(info.chapter, lang),
    short: shortInLang(info.short, lang),
  };
}
