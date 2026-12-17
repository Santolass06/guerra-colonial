import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

describe('agent operating docs (compaction survival)', () => {
  it('routes every session through AGENTS.md and CLAUDE.md', () => {
    expect(readFileSync('CLAUDE.md', 'utf8').trim()).toBe('@AGENTS.md');
    const agents = readFileSync('AGENTS.md', 'utf8');
    expect(agents.split('\n').length).toBeLessThanOrEqual(80);
    for (const needle of [
      'plan/agent-playbook.md',
      'plan/CONTEXT.md',
      'plan/lessons.md',
      'plan/decisions.md',
      'npm run check',
      'npm run proof',
      'subagent',
      'Game Tester',
      'Verification & Planning',
      'Exhaustive Hypothesis Tester',
      'André Santos',
      'Santolass06',
    ]) {
      expect(agents, `AGENTS.md missing ${needle}`).toContain(needle);
    }
  });

  it('keeps behaviour, roles, push identity and mistakes in the playbook and lessons', () => {
    const playbook = readFileSync('plan/agent-playbook.md', 'utf8');
    for (const needle of [
      'History Desk',
      'Writing Room',
      'Game Design',
      'Art & Interface',
      'Engineering',
      'Localisation',
      'Sound & Atmosphere',
      'Game Tester',
      'André Santos',
      '152297920+Santolass06@users.noreply.github.com',
      'compaction',
      'never** appears as git author',
      'Never edit product code',
      'research/qa/',
    ]) {
      expect(playbook, `playbook missing ${needle}`).toContain(needle);
    }
    const lessons = readFileSync('plan/lessons.md', 'utf8');
    expect(lessons).toContain('subagent');
    expect(lessons).toContain('Studio Director');
    expect(lessons).toContain('André Santos');
  });
});
