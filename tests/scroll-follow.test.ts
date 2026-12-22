import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { shouldFollow } from '../src/ui/scrollFollow';

describe('scroll follow', () => {
  it('leaves visible content stationary', () => {
    expect(shouldFollow({ top: 120, bottom: 400 }, 800, 80)).toBe(false);
  });

  it('follows content below the viewport or hidden by the top bar', () => {
    expect(shouldFollow({ top: 700, bottom: 900 }, 800, 80)).toBe(true);
    expect(shouldFollow({ top: 40, bottom: 200 }, 800, 80)).toBe(true);
  });

  it('uses the shared follower in scenes, theatre and War Room', () => {
    for (const file of ['src/ui/SceneView.tsx', 'src/ui/TheatreView.tsx', 'src/ui/WarRoom.tsx']) {
      expect(readFileSync(file, 'utf8')).toContain("from './scrollFollow'");
    }
  });
});
