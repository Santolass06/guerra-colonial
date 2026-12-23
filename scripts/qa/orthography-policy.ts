import * as ts from 'typescript';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import exceptionData from '../../research/sources/orthography-exceptions.json';
import ruleData from '../../research/sources/orthography-pt-pt-rules.json';

export interface LegacyRule {
  legacy: string;
  replacement: string;
}

export interface LegacyHit {
  index: number;
  length: number;
  form: string;
  replacement: string;
}

export interface HistoricalException {
  file: string;
  fragment: string;
  forms?: string[];
  source: string;
  note: string;
}

export interface OrthographyHit extends LegacyHit {
  file: string;
  line: number;
  excerpt: string;
  exception: number | null;
}

export interface TextFragment {
  start: number;
  end: number;
  value: string;
}

export interface FileScan {
  source: string;
  fragments: TextFragment[];
  warnings: string[];
}

export interface ProjectScan {
  files: number;
  fragments: number;
  hits: OrthographyHit[];
  warnings: string[];
  unusedExceptions: number[];
}

export const LEGACY_RULES: LegacyRule[] = ruleData.map(({ legacy, replacement }) => ({ legacy, replacement }));

export const VISIBLE_KEYS = new Set([
  'pt', 'label', 'title', 'text', 'paragraphs', 'outcome', 'role', 'name', 'letter',
  'letterParagraphs', 'from', 'kicker', 'eyebrow', 'line', 'dateLabel', 'days', 'speaker',
  'summary', 'letterTitle', 'agenda', 'memoParagraphs', 'edition', 'lead', 'sub', 'memoFrom',
  'memoRole', 'memoSubject', 'press', 'note', 'daysLater', 'seeds', 'blurb', 'aideLine',
  'period', 'chapter', 'short', 'credit', 'changeNote', 'situationPt', 'textPt', 'labelPt',
  'detailPt', 'aliases', 'category', 'fiction', 'accessibility', 'outcomeHidden', 'hiddenTitle',
  'coverStory', 'narrative', 'warnings', 'intro', 'tagline', 'workTitle', 'workingTitle',
  'publisherLabel', 'publisherValue', 'team', 'teamHeading', 'photosHeading', 'photosIntro',
  'illustrationsHeading', 'illustrationsP1', 'illustrationsNoCredit', 'illustrationsP2',
  'illustrationsFictionalLabel', 'illustrationsFictional', 'illustrationsHistoricalLabel',
  'illustrationsHistorical', 'illustrationsArt', 'placesHeading', 'placesIntro', 'fontsHeading',
  'fontsLabel', 'fonts', 'librariesLabel', 'libraries', 'noticesText', 'rtpHeading',
  'rtpIntroBefore', 'rtpNoMedia', 'rtpIntroAfter', 'disclaimerHeading', 'disclaimer',
  'accessibilityHeading', 'contactHeading', 'contactWebsite', 'contactEmail', 'contactFull',
  'situationLabel', 'calloutsHeading', 'sourcePrefix', 'keyTitle', 'keyBase', 'keyObjectivo',
  'keyDesembarque', 'keyPonto', 'keyTerra', 'keyRio', 'keyMar', 'keyAr', 'masthead', 'subtitle',
  'blocks', 'letterParagraphs', 'memo', 'agendaItems', 'items', 'paragraph', 'headline',
  'terreno', 'efectivo', 'baixas', 'data', 'fonte', 'activePoints',
  'falha', 'parcial', 'historico', 'sucesso', 'excepcional',
]);

const EXCEPTIONS = exceptionData as HistoricalException[];
const SKIPPED_FILES = new Set(['en.ts', 'enCodex.ts']);
const EN_DICTIONARY_ID_KEYS = new Set(['falha', 'parcial', 'historico', 'sucesso', 'excepcional']);
const VISIBLE_ATTRIBUTES = new Set(['alt', 'title', 'aria-label', 'label', 'placeholder']);
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function matchCase(replacement: string, original: string): string {
  if (original === original.toLocaleUpperCase('pt-PT')) return replacement.toLocaleUpperCase('pt-PT');
  const first = original.charAt(0);
  if (first === first.toLocaleUpperCase('pt-PT')) {
    return replacement.charAt(0).toLocaleUpperCase('pt-PT') + replacement.slice(1);
  }
  return replacement;
}

export function legacyHits(text: string): LegacyHit[] {
  const hits: LegacyHit[] = [];
  for (const rule of LEGACY_RULES) {
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}_])${escapeRegExp(rule.legacy)}([\\p{L}]*)(?![\\p{L}\\p{N}_])`, 'giu');
    for (const match of text.matchAll(pattern)) {
      const form = match[0];
      const suffix = match[1] ?? '';
      const originalStem = form.slice(0, form.length - suffix.length);
      hits.push({
        index: match.index ?? 0,
        length: form.length,
        form,
        replacement: matchCase(rule.replacement, originalStem) + suffix,
      });
    }
  }
  const accepted: LegacyHit[] = [];
  for (const hit of hits.sort((a, b) => a.index - b.index || b.length - a.length)) {
    if (accepted.some((other) => hit.index < other.index + other.length && other.index < hit.index + hit.length)) continue;
    accepted.push(hit);
  }
  return accepted;
}

export function exceptionIndexForHit(text: string, file: string, hit: LegacyHit, exceptions: HistoricalException[] = EXCEPTIONS): number {
  return exceptions.findIndex((exception) => {
    if (exception.file !== '*' && exception.file !== file) return false;
    if (exception.forms && !exception.forms.some((form) => form.toLocaleLowerCase('pt-PT') === hit.form.toLocaleLowerCase('pt-PT'))) return false;
    let from = 0;
    while (from <= text.length - exception.fragment.length) {
      const start = text.indexOf(exception.fragment, from);
      if (start < 0) return false;
      if (hit.index >= start && hit.index + hit.length <= start + exception.fragment.length) return true;
      from = start + 1;
    }
    return false;
  });
}

export function findUnexpectedLegacy(text: string, file = '*', exceptions?: HistoricalException[]): LegacyHit[] {
  return legacyHits(text).filter((hit) => exceptionIndexForHit(text, file, hit, exceptions) < 0);
}

export function legacyHitsInValue(value: unknown, file = '*'): LegacyHit[] {
  if (typeof value === 'string') return findUnexpectedLegacy(value, file);
  if (Array.isArray(value)) return value.flatMap((entry) => legacyHitsInValue(entry, file));
  if (value && typeof value === 'object') return Object.values(value).flatMap((entry) => legacyHitsInValue(entry, file));
  return [];
}

function propertyName(node: ts.PropertyAssignment): string {
  return ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) ? node.name.text : '';
}

function variableName(node: ts.Node): string {
  let current: ts.Node | undefined = node;
  while (current) {
    if (ts.isVariableDeclaration(current) && ts.isIdentifier(current.name)) return current.name.text;
    current = current.parent;
  }
  return '';
}

function enclosingFunctionName(node: ts.Node): string {
  let current: ts.Node | undefined = node;
  while (current) {
    if (ts.isFunctionDeclaration(current) && current.name) return current.name.text;
    if (ts.isMethodDeclaration(current) && (ts.isIdentifier(current.name) || ts.isStringLiteral(current.name))) return current.name.text;
    if ((ts.isFunctionExpression(current) || ts.isArrowFunction(current)) && ts.isVariableDeclaration(current.parent) && ts.isIdentifier(current.parent.name)) {
      return current.parent.name.text;
    }
    current = current.parent;
  }
  return '';
}

function isPtDictionary(name: string): boolean {
  return /(?:^|_)PT(?:_|$)/.test(name) || /(?:^|_)Pt(?:_|$)/.test(name) || /Pt$/.test(name);
}

const EN_DICTIONARY_NAMES = new Set(['AUTHORED_THEATRE_ROLES']);

function isEnDictionary(name: string): boolean {
  return EN_DICTIONARY_NAMES.has(name) || /(?:^|_)EN(?:_|$)/.test(name) || /(?:^|_)En(?:_|$)/.test(name) || /En$/.test(name);
}

function isVisibleDictionary(name: string): boolean {
  return /(?:labels|blurbs|names)$/i.test(name) && !isEnDictionary(name);
}

function isVisibleVariable(name: string): boolean {
  return VISIBLE_KEYS.has(name) || /(Note|Label|Text|Title|Summary|Message|Copy|Narrative|Warning|Role|Name)$/.test(name);
}

function isVisibleFunction(name: string): boolean {
  return /(Text|Label|Narrative|Warning|Copy|Message|Error|Reason|Title|Role|Period|Chapter|Situation|Outcome|Blurb|Credit|Requirement|Headline|Press|Summary|Name)/.test(name);
}

const VISIBLE_PUSH_RECEIVERS = new Set(['warnings', 'narrative', 'notes', 'press', 'paragraphs', 'seeds', 'items', 'agenda', 'blocks', 'letters', 'headlines', 'errors', 'out', 'w', 'lines', 'extra']);

function langBranch(condition: ts.Expression): boolean | null {
  const text = condition.getText().replace(/\s/g, '');
  if (text.includes("lang==='en'") || text.includes('lang==="en"') || text.includes("lang!=='pt'") || text.includes('lang!=="pt"')) return false;
  if (text.includes("lang==='pt'") || text.includes('lang==="pt"') || text.includes("lang!=='en'") || text.includes('lang!=="en"')) return true;
  return null;
}

export function readVisibleFragments(file: string): FileScan {
  const source = readFileSync(file, 'utf8');
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const fragments: TextFragment[] = [];
  const warnings: string[] = [];
  const seen = new Set<ts.Node>();

  const add = (node: ts.Node): void => {
    if (seen.has(node)) return;
    let start = node.getStart(sourceFile);
    let end = node.getEnd();
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      start += 1;
      end -= 1;
    } else if (node.kind === ts.SyntaxKind.TemplateHead || node.kind === ts.SyntaxKind.TemplateMiddle) {
      start += 1;
      end -= 2;
    } else if (node.kind === ts.SyntaxKind.TemplateTail) {
      start += 1;
      end -= 1;
    } else if (!ts.isJsxText(node) && !ts.isIdentifier(node)) {
      return;
    }
    seen.add(node);
    const value = source.slice(start, end);
    if (value.trim()) fragments.push({ start, end, value });
  };

  const collectTemplate = (node: ts.TemplateExpression, visible: boolean): void => {
    if (!visible) return;
    add(node.head);
    for (const span of node.templateSpans) add(span.literal);
  };

  const collectAll = (node: ts.Node): void => {
    if (ts.isTemplateExpression(node)) {
      collectTemplate(node, true);
      return;
    }
    if (ts.isConditionalExpression(node) && node.condition.getText().includes('lang')) {
      const branch = langBranch(node.condition);
      if (branch !== null) collectAll(branch ? node.whenTrue : node.whenFalse);
      return;
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) {
      add(node);
      return;
    }
    ts.forEachChild(node, (child) => {
      if (ts.isPropertyAssignment(child)) {
        const name = propertyName(child);
        if (name === 'en' || name.endsWith('En')) return;
        collectAll(child.initializer);
      } else {
        collectAll(child);
      }
    });
  };

  const collect = (node: ts.Node, visible: boolean): void => {
    if (ts.isTemplateExpression(node)) {
      collectTemplate(node, visible);
      return;
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) {
      if (visible) add(node);
      return;
    }
    if (ts.isArrayLiteralExpression(node)) {
      for (const element of node.elements) collect(element, visible);
      return;
    }
    if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (ts.isPropertyAssignment(property)) collectProperty(property);
      }
      return;
    }
    if (ts.isConditionalExpression(node)) {
      const condition = node.condition.getText();
      if (condition.includes('lang')) {
        const branch = langBranch(node.condition);
        if (branch === null) {
          if (visible) warnings.push(`${file}:${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1} unclassified language conditional`);
          return;
        }
        collect(branch ? node.whenTrue : node.whenFalse, true);
      } else {
        collect(node.whenTrue, visible);
        collect(node.whenFalse, visible);
      }
      return;
    }
    if (ts.isBinaryExpression(node)) {
      collect(node.left, visible);
      collect(node.right, visible);
      return;
    }
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) {
      collect(node.expression, visible);
    }
  };

  const collectProperty = (node: ts.PropertyAssignment): void => {
    const name = propertyName(node);
    if (name === 'en' || name.endsWith('En')) return;
    const dictionary = variableName(node);
    if (isEnDictionary(dictionary) && (ts.isStringLiteral(node.name) || ts.isIdentifier(node.name))) {
      if (ts.isStringLiteral(node.name) || !EN_DICTIONARY_ID_KEYS.has(name)) add(node.name);
      return;
    }
    collect(node.initializer, isVisibleVariable(name));
  };

  const isEnglishContext = (node: ts.Node): boolean => {
    let child = node;
    let current = node.parent;
    while (current && !ts.isSourceFile(current)) {
      if (ts.isPropertyAssignment(current) && child === current.initializer) {
        const name = propertyName(current);
        if (name === 'en' || name.endsWith('En')) return true;
      }
      if (ts.isConditionalExpression(current) && current.condition.getText().includes('lang')) {
        const branch = langBranch(current.condition);
        if (branch === null) return true;
        const inWhenTrue = child === current.whenTrue;
        if (branch ? !inWhenTrue : inWhenTrue) return true;
      }
      child = current;
      current = current.parent;
    }
    return false;
  };

  const visit = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node)) {
      const name = propertyName(node);
      if (name === 'en' || name.endsWith('En')) return;
    }
    if (isEnglishContext(node)) return;
    if (ts.isPropertyAssignment(node)) collectProperty(node);
    if (ts.isVariableDeclaration(node) && node.initializer) {
      const name = ts.isIdentifier(node.name) ? node.name.text : '';
      if ((isPtDictionary(name) || isVisibleDictionary(name)) && !isEnDictionary(name)) collectAll(node.initializer);
      else if (isVisibleVariable(name)) collect(node.initializer, true);
      if (ts.isArrowFunction(node.initializer) && !ts.isBlock(node.initializer.body) && isVisibleFunction(name)) {
        collect(node.initializer.body, true);
      }
    }
    if (ts.isReturnStatement(node) && node.expression && isVisibleFunction(enclosingFunctionName(node))) {
      collect(node.expression, true);
    }
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isPropertyAccessExpression(expression) && expression.name.text === 'push' && VISIBLE_PUSH_RECEIVERS.has(expression.expression.getText())) {
        for (const argument of node.arguments) collect(argument, true);
      }
      if (ts.isIdentifier(expression) && (expression.text === 'gradeAwareWarning' || expression.text === 'levelFrom')) {
        for (const argument of node.arguments) collect(argument, true);
      }
    }
    if (ts.isJsxExpression(node) && node.expression) {
      const parent = node.parent;
      const visibleAttribute = ts.isJsxAttribute(parent) && VISIBLE_ATTRIBUTES.has(parent.name.getText());
      if (visibleAttribute || !ts.isJsxAttribute(parent)) collect(node.expression, true);
    }
    if (ts.isJsxText(node)) add(node);
    if (ts.isJsxAttribute(node) && VISIBLE_ATTRIBUTES.has(node.name.getText()) && node.initializer && ts.isStringLiteral(node.initializer)) {
      add(node.initializer);
    }
    if (ts.isConditionalExpression(node) && node.condition.getText().includes('lang')) {
      let current: ts.Node | undefined = node.parent;
      let classified = false;
      while (current) {
        if (ts.isPropertyAssignment(current) || ts.isVariableDeclaration(current)) {
          classified = true;
          break;
        }
        if (ts.isSourceFile(current)) break;
        current = current.parent;
      }
      if (!classified) collect(node, true);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return { source, fragments, warnings };
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else if (/\.tsx?$/.test(entry) && !SKIPPED_FILES.has(entry)) out.push(path);
  }
  return out;
}

export function scanProductSources(root = 'src'): ProjectScan {
  const hits: OrthographyHit[] = [];
  const warnings: string[] = [];
  const used = new Set<number>();
  const files = walk(root);
  let fragmentCount = 0;
  for (const path of files) {
    const file = relative(root, path).split(sep).join('/');
    const qualifiedFile = `${root}/${file}`;
    const scan = readVisibleFragments(path);
    fragmentCount += scan.fragments.length;
    warnings.push(...scan.warnings);
    for (const fragment of scan.fragments) {
      for (const hit of legacyHits(fragment.value)) {
        const exception = exceptionIndexForHit(fragment.value, qualifiedFile, hit);
        if (exception >= 0) used.add(exception);
        const absolute = fragment.start + hit.index;
        const line = scan.source.slice(0, absolute).split('\n').length;
        hits.push({
          ...hit,
          file: qualifiedFile,
          line,
          excerpt: fragment.value.replace(/\s+/g, ' ').trim().slice(0, 180),
          exception: exception >= 0 ? exception : null,
        });
      }
    }
  }
  return {
    files: files.length,
    fragments: fragmentCount,
    hits,
    warnings,
    unusedExceptions: EXCEPTIONS.map((_, index) => index).filter((index) => !used.has(index)),
  };
}
