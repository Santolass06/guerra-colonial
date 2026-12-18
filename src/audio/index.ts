import { audioDirector } from './engine';
import type { OutcomeTone, SfxId } from './policy';

export { audioDirector };
export * from './policy';

/** Fire-and-forget sound helper: safe before the audio context exists. */
export function sfx(id: SfxId): void {
  audioDirector.sfx(id);
}

/** Fire-and-forget outcome sting; safe before the audio context exists. */
export function sting(tone: OutcomeTone): void {
  audioDirector.sting(tone);
}
