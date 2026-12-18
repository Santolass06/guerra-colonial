import { precSceneDecisions } from '../../src/sim/engine';
import { precSceneRequestConflict } from '../../src/content/era1974/flags';
import { requestsForTurn } from '../../src/content/era1961/requests';
import type { GameState, Orders } from '../../src/sim/types';

export function compatibleRequestOptionIds(state: GameState, requestId: string): string[] {
  const request = requestsForTurn(state.turn).find((item) => item.id === requestId);
  if (!request) return [];
  const decisions = precSceneDecisions(state);
  return request.options
    .filter((option) =>
      decisions.every(
        (decision) =>
          !precSceneRequestConflict(decision.sceneId, decision.choiceId, request.id, option.id),
      ),
    )
    .map((option) => option.id);
}

export function answerRequestsCompatibly(
  state: GameState,
  orders: Orders,
  choose: (optionIds: string[]) => string,
): Orders {
  const answers = { ...orders.answers };
  for (const request of requestsForTurn(state.turn)) {
    const optionIds = compatibleRequestOptionIds(state, request.id);
    if (optionIds.length === 0) throw new Error(`No compatible answer for ${request.id}`);
    if (!answers[request.id] || !optionIds.includes(answers[request.id])) {
      answers[request.id] = choose(optionIds);
    }
  }
  return { ...orders, answers };
}
