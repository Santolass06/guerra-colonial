import { describe, expect, it } from 'vitest';
import { cueAnchorForState, decideMountSfx, mountSfxForPhase } from '../src/audio/policy';
import { createInitialState } from '../src/sim/engine';
import type { GameState, Phase } from '../src/sim/types';

function stateIn(phase: Phase, turn = 1, endingId: string | null = null): GameState {
  return { ...createInitialState(), phase, turn, endingId };
}

describe('mount SFX policy', () => {
  it('maps phases to entry sounds: paper for prologue/briefing, boom+paper for report/epilogue, none otherwise', () => {
    expect(mountSfxForPhase('prologue')).toEqual(['paper']);
    expect(mountSfxForPhase('briefing')).toEqual(['paper']);
    expect(mountSfxForPhase('report')).toEqual(['boom', 'paper']);
    expect(mountSfxForPhase('epilogue')).toEqual(['boom', 'paper']);
    expect(mountSfxForPhase('start')).toEqual([]);
    expect(mountSfxForPhase('scene')).toEqual([]);
    expect(mountSfxForPhase('warroom')).toEqual([]);
    expect(mountSfxForPhase('theatre')).toEqual([]);
  });

  it('fires once per visit and never double-fires a duplicate effect replay', () => {
    const briefing = stateIn('briefing', 2);
    const first = decideMountSfx(null, false, briefing);
    expect(first.fire).toEqual(['paper']);
    expect(first.identity).toBe(cueAnchorForState(briefing));

    const replay = decideMountSfx(first.identity, false, briefing);
    expect(replay.fire).toEqual([]);
    expect(replay.identity).toBe(first.identity);

    const replayAfterStateChange = decideMountSfx(first.identity, false, { ...briefing });
    expect(replayAfterStateChange.fire).toEqual([]);
    expect(replayAfterStateChange.identity).toBe(first.identity);
  });

  it('resets the identity on silent phases and on the menu so a genuine later visit fires again', () => {
    const first = decideMountSfx(null, false, stateIn('briefing', 2));
    expect(first.fire).toEqual(['paper']);

    const scene = decideMountSfx(first.identity, false, stateIn('scene', 2));
    expect(scene.fire).toEqual([]);
    expect(scene.identity).toBeNull();

    const warroom = decideMountSfx(first.identity, false, stateIn('warroom', 2));
    expect(warroom.fire).toEqual([]);
    expect(warroom.identity).toBeNull();

    const atMenu = decideMountSfx(first.identity, true, stateIn('report', 5));
    expect(atMenu.fire).toEqual([]);
    expect(atMenu.identity).toBeNull();

    const reportEntry = decideMountSfx(null, false, stateIn('report', 5));
    expect(reportEntry.fire).toEqual(['boom', 'paper']);
    expect(reportEntry.identity).toBe('report:5');

    const epilogueEntry = decideMountSfx(reportEntry.identity, false, stateIn('epilogue', 34, 'punho'));
    expect(epilogueEntry.fire).toEqual(['boom', 'paper']);
    expect(epilogueEntry.identity).toBe('epilogue:punho');

    const prologueEntry = decideMountSfx(null, false, stateIn('prologue', 0));
    expect(prologueEntry.fire).toEqual(['paper']);
    expect(prologueEntry.identity).toBe('prologue');
  });

  it('treats each turn of briefing/report as a new visit, not a replay', () => {
    const report5 = decideMountSfx(null, false, stateIn('report', 5));
    expect(report5.fire).toEqual(['boom', 'paper']);
    expect(report5.identity).toBe('report:5');

    const briefing6 = decideMountSfx(report5.identity, false, stateIn('briefing', 6));
    expect(briefing6.fire).toEqual(['paper']);
    expect(briefing6.identity).toBe('briefing:6');

    const report6 = decideMountSfx(briefing6.identity, false, stateIn('report', 6));
    expect(report6.fire).toEqual(['boom', 'paper']);
    expect(report6.identity).toBe('report:6');

    const theatre = decideMountSfx(report6.identity, false, stateIn('theatre', 6));
    expect(theatre.identity).toBeNull();
    const report6Again = decideMountSfx(theatre.identity, false, stateIn('report', 6));
    expect(report6Again.fire).toEqual(['boom', 'paper']);
  });
});
