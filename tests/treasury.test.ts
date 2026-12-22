import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { treasuryRevealed } from '../src/ui/treasury';

describe('treasury progressive disclosure', () => {
  it('hides reserves before decisions', () => {
    for (const phase of ['prologue', 'briefing', 'warroom'] as const) {
      expect(treasuryRevealed({ phase, chosenChoiceId: null })).toBe(false);
    }
    expect(treasuryRevealed({ phase: 'scene', chosenChoiceId: null })).toBe(false);
  });

  it('reveals reserves after a scene choice or turn resolution', () => {
    expect(treasuryRevealed({ phase: 'scene', chosenChoiceId: 'choice' })).toBe(true);
    for (const phase of ['report', 'theatre', 'epilogue'] as const) {
      expect(treasuryRevealed({ phase, chosenChoiceId: null })).toBe(true);
    }
  });

  it('mounts the reserve detail only while the treasury is open', () => {
    const source = readFileSync(new URL('../src/ui/TopBar.tsx', import.meta.url), 'utf8');
    expect(source).toContain('{treasuryOpen && (');
    expect(source).toContain('data-testid="treasury-value"');
  });
});
