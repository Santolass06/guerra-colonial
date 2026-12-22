import type { GameState } from '../sim/types';

export function treasuryRevealed(state: Pick<GameState, 'phase' | 'chosenChoiceId'>): boolean {
  return (
    state.phase === 'report' ||
    state.phase === 'theatre' ||
    state.phase === 'epilogue' ||
    (state.phase === 'scene' && Boolean(state.chosenChoiceId))
  );
}
