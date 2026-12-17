import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveAssetUrl } from '../src/ui/assetUrl';

const ROOT = process.cwd();

describe('public asset URLs under a configured base path', () => {
  it('keeps root-based builds unchanged and prefixes subpath builds (GitHub Pages)', () => {
    expect(resolveAssetUrl('/portraits/salazar.jpg', '/')).toBe('/portraits/salazar.jpg');
    expect(resolveAssetUrl('/portraits/salazar.jpg', '/guerra-colonial/')).toBe('/guerra-colonial/portraits/salazar.jpg');
    expect(resolveAssetUrl('/places/lisboa.jpg', '/guerra-colonial')).toBe('/guerra-colonial/places/lisboa.jpg');
    expect(resolveAssetUrl('portraits/illus_rebelo.svg', '/guerra-colonial/')).toBe(
      '/guerra-colonial/portraits/illus_rebelo.svg',
    );
  });

  it('does not rewrite external, data or blob URLs', () => {
    expect(resolveAssetUrl('https://example.org/a.jpg', '/guerra-colonial/')).toBe('https://example.org/a.jpg');
    expect(resolveAssetUrl('data:image/png;base64,AAAA', '/guerra-colonial/')).toBe('data:image/png;base64,AAAA');
    expect(resolveAssetUrl('blob:http://localhost/abc', '/guerra-colonial/')).toBe('blob:http://localhost/abc');
    expect(resolveAssetUrl('', '/guerra-colonial/')).toBe('');
  });

  it('renders every portrait and place image through assetUrl (guard against unprefixed /portraits or /places)', () => {
    const portrait = readFileSync(resolve(ROOT, 'src/ui/Portrait.tsx'), 'utf8');
    const archive = readFileSync(resolve(ROOT, 'src/ui/Archive.tsx'), 'utf8');
    const lightbox = readFileSync(resolve(ROOT, 'src/ui/PhotoLightbox.tsx'), 'utf8');
    expect(portrait).toContain('assetUrl(p.src)');
    expect(portrait).not.toMatch(/<img[^>]*src=\{p\.src\}/);
    expect(archive).toContain('assetUrl(place.src)');
    expect(archive).not.toMatch(/<img[^>]*src=\{place\.src\}/);
    expect(lightbox).toContain('assetUrl(image.src)');
    expect(lightbox).not.toMatch(/<img[^>]*src=\{image\.src\}/);
  });
});
