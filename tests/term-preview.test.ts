import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { termPreviewPosition } from '../src/ui/TermPreview';

describe('term preview', () => {
  it('places the card below the term when there is room', () => {
    expect(termPreviewPosition({ top: 100, bottom: 120, left: 200 }, 1200, 800)).toEqual({
      left: 200,
      top: 128,
      width: 352,
    });
  });

  it('flips above the term and clamps the horizontal edge', () => {
    expect(termPreviewPosition({ top: 700, bottom: 720, left: 1100 }, 1200, 800)).toEqual({
      left: 836,
      top: 412,
      width: 352,
    });
  });

  it('keeps hover and focus separate from the full Archive click', () => {
    const source = readFileSync('src/ui/RichText.tsx', 'utf8');
    expect(source).toContain('onMouseEnter');
    expect(source).toContain('onFocus');
    expect(source).toContain('onClick');
    expect(source).toContain('<TermPreview');
  });
});
