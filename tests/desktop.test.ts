import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const platformEvidencePath = (path: string): string => {
  const normalized = path.replaceAll('\\', '/');
  const marker = 'proof/platform/';
  const index = normalized.lastIndexOf(marker);
  if (index < 0 || (index > 0 && normalized[index - 1] !== '/')) {
    throw new Error(`platform evidence path is outside proof/platform: ${path}`);
  }
  return normalized.slice(index);
};

describe('desktop packaging (Tauri v2)', () => {
  it('wires Tauri to the Vite build and keeps a strict production CSP', () => {
    const conf = JSON.parse(read('src-tauri/tauri.conf.json'));
    expect(conf.build.beforeBuildCommand).toBe('npm run build');
    expect(conf.build.frontendDist).toBe('../dist');
    expect(conf.build.beforeDevCommand).toBe('npm run dev');
    expect(conf.build.devUrl).toContain('127.0.0.1:5173');
    expect(conf.app.windows[0].label).toBe('main');
    expect(conf.app.windows[0].title).toContain('Quinto Império');
    expect(conf.app.windows[0].minWidth).toBeGreaterThanOrEqual(960);
    const csp: string = conf.app.security.csp;
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).toContain("img-src 'self' data:");
    expect(conf.bundle.active).toBe(true);
    expect(conf.bundle.category).toBe('Game');
  });

  it('ships every icon, the Rust entrypoints and the default capability', () => {
    const conf = JSON.parse(read('src-tauri/tauri.conf.json'));
    for (const icon of conf.bundle.icon as string[]) {
      expect(existsSync(resolve(root, 'src-tauri', icon)), `missing icon ${icon}`).toBe(true);
    }
    const cargo = read('src-tauri/Cargo.toml');
    expect(cargo).toContain('tauri-build');
    expect(cargo).toContain('tauri = { version = "2"');
    expect(read('src-tauri/src/main.rs')).toContain('guerra_colonial_lib::run()');
    expect(read('src-tauri/src/lib.rs')).toContain('tauri::generate_context!');
    const cap = JSON.parse(read('src-tauri/capabilities/default.json'));
    expect(cap.windows).toEqual(['main']);
    expect(cap.permissions).toContain('core:default');
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts['desktop:build']).toBe('cargo tauri build');
  });

  it('keeps document metadata and platform evidence eligible for an atomic commit', () => {
    const html = read('index.html');
    expect(html).toContain('lang="pt-PT"');
    expect(html).toContain('1961–1976');
    expect(html).toContain('Quinto Império');
    expect(html).toContain('theme-color');
    expect(read('.gitignore')).toContain('src-tauri/target');
    const tauri = JSON.parse(read('research/qa/2026-12-24-tauri-smoke.json'));
    const firefox = JSON.parse(read('research/qa/2026-12-23-firefox-smoke.json'));
    const evidence = [
      ...tauri.artifacts.map((entry: { path: string }) => platformEvidencePath(entry.path)),
      ...firefox.screenshots.map((shot: { path: string }) => platformEvidencePath(shot.path)),
    ];
    expect(evidence).toHaveLength(58);
    expect(new Set(evidence).size).toBe(58);
    for (const path of evidence) expect(existsSync(resolve(root, path)), `missing evidence ${path}`).toBe(true);
    const ignored = spawnSync('git', ['check-ignore', '--stdin'], {
      cwd: root,
      input: evidence.join('\n') + '\n',
      encoding: 'utf8',
    });
    expect(ignored.status, ignored.stdout || ignored.stderr).toBe(1);
    expect(ignored.stdout).toBe('');
  });
});
