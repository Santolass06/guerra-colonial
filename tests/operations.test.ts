import { describe, expect, it } from 'vitest';
import { OPERATIONS, requirementText } from '../src/content/era1961/operations';
import { requirementTextInLang } from '../src/content/era1961/en';
import { TURN_INFO, yearOfTurn } from '../src/content/era1961/briefings';

describe('operations content and calendar', () => {
  it('derives requirement years from TURN_INFO, including the annual turns 1969–74', () => {
    expect(TURN_INFO).toHaveLength(35);
    expect([0, 9, 13, 15, 20, 23].map(yearOfTurn)).toEqual([1961, 1964, 1965, 1966, 1967, 1968]);
    expect([24, 25, 26, 27, 28, 29].map(yearOfTurn)).toEqual([1969, 1970, 1971, 1972, 1973, 1974]);
    expect([30, 34].map(yearOfTurn)).toEqual([1974, 1975]);
    const op = (id: string) => OPERATIONS.find((o) => o.id === id)!;
    expect(requirementText(op('op_comandos'))).toContain('1961–1962');
    expect(requirementText(op('op_tridente'))).toContain('1964');
    expect(requirementText(op('op_grifo'))).toContain('1966');
    expect(requirementText(op('op_tete'))).toContain('1967–1968');
    expect(requirementText(op('op_mar_verde'))).toContain('1970');
    expect(requirementText(op('op_no_gordio'))).toContain('1970');
    expect(requirementText(op('op_marosca'))).toContain('1972');
    const enMarVerde = requirementTextInLang(op('op_mar_verde'), 'en', requirementText);
    expect(enMarVerde).toContain('1970');
    expect(enMarVerde).not.toContain('1969');
    const enMarosca = requirementTextInLang(op('op_marosca'), 'en', requirementText);
    expect(enMarosca).toContain('1972');
    expect(enMarosca).not.toContain('1970');
  });

  it('keeps the corrected historical anchors on the operation cards', () => {
    const op = (id: string) => OPERATIONS.find((o) => o.id === id)!;
    expect(op('op_tridente').blurb).toContain('BCav 490');
    expect(op('op_tridente').blurb).not.toContain('BCaç 490');
    expect(op('op_grifo').blurb).toContain('AB2');
    expect(op('op_grifo').blurb).not.toContain('n.º 12');
    expect(op('op_grifo').note).toContain('capitão português morre');
    expect(op('op_comandos').note).toContain('1961–62');
  });
});
