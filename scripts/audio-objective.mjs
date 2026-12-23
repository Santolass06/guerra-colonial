import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PATIENCE_MS = Number(process.env.AUDIO_QA_PATIENCE_MS ?? 120000);
const OUT_JSON = `${ROOT}research/qa/2026-12-23-audio-objective.json`;
const WAV_DIR = process.env.AUDIO_QA_WAV_DIR ?? '/tmp/guerra-audio-objective';
process.env.TELEMETRY_LOG = `${WAV_DIR}/telemetry.jsonl`;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/home/andresantos/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const executablePath = CHROME_CANDIDATES.find((p) => existsSync(p));

const CUES = [
  'title',
  'prologue',
  'briefing',
  'scene',
  'warroom',
  'theatre',
  'prec',
  'report',
  'epilogue-abertura',
  'epilogue-guerra',
  'epilogue-punho',
  'epilogue-golpe',
];
const LOOPING_BARS = 24;
const VARIANTS = [
  { label: 'scene-ducked', cue: 'scene', options: { ducked: true } },
  { label: 'warroom-ducked', cue: 'warroom', options: { ducked: true } },
  { label: 'scene-tension2', cue: 'scene', options: { tension: 2 } },
  { label: 'warroom-tension2', cue: 'warroom', options: { tension: 2 } },
];
const SFX_IDS = ['click', 'paper', 'page', 'stamp', 'tick', 'choose', 'resolve', 'modal', 'boom'];
const STING_TONES = ['warm', 'tense', 'heavy'];
const WAV_EXPORTS = [
  { label: 'title-8bars', kind: 'cue', cue: 'title', options: { bars: 8 } },
  { label: 'warroom-8bars', kind: 'cue', cue: 'warroom', options: { bars: 8 } },
  { label: 'sfx-tick', kind: 'sfx', id: 'tick', options: {} },
  { label: 'sfx-paper', kind: 'sfx', id: 'paper', options: {} },
  { label: 'sfx-boom', kind: 'sfx', id: 'boom', options: {} },
  { label: 'sting-heavy', kind: 'sting', tone: 'heavy', options: {} },
];

async function main() {
  const vite = await createViteServer({
    root: ROOT,
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'spa',
  });
  const server = createHttpServer((req, res) => vite.middlewares(req, res, () => {
    res.statusCode = 404;
    res.end('Not found');
  }));
  let browser;
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', () => {
        server.off('error', reject);
        resolve();
      });
    });
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('audio QA server did not bind a TCP port');
    const baseUrl = `http://127.0.0.1:${address.port}/`;
    mkdirSync(WAV_DIR, { recursive: true });
    browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'pt-PT' });
    const page = await context.newPage();
    page.setDefaultTimeout(PATIENCE_MS);
    const consoleErrors = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });

    await page.evaluate(async () => {
      const engine = await import('/src/audio/engine.ts');
      const measure = await import('/src/audio/measure.ts');
      const policy = await import('/src/audio/policy.ts');
      const round2 = (v) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : null);
      const channelsOf = (buffer) => {
        const out = [];
        for (let c = 0; c < buffer.numberOfChannels; c++) out.push(buffer.getChannelData(c));
        return out;
      };
      const maxAbsDiff = (a, b) => {
        let max = 0;
        for (let c = 0; c < a.numberOfChannels; c++) {
          const da = a.getChannelData(c);
          const db = b.getChannelData(c);
          for (let i = 0; i < da.length; i++) {
            const d = Math.abs(da[i] - db[i]);
            if (d > max) max = d;
          }
        }
        return max;
      };
      const measureRender = (render, steady) => {
        const chans = channelsOf(render.buffer);
        const sr = render.sampleRate;
        let steadyLufs = null;
        if (steady) {
          const start = Math.floor(1.5 * sr);
          const end = chans[0].length - Math.floor(2.2 * sr);
          if (end > start) {
            steadyLufs = measure.integratedLoudness(chans.map((c) => c.slice(start, end)), sr);
          }
        }
        return {
          integratedLufs: round2(measure.integratedLoudness(chans, sr)),
          steadyLufs: steadyLufs === null ? null : round2(steadyLufs),
          truePeakDb: round2(measure.truePeakDb(chans)),
          samplePeakDb: round2(measure.samplePeakDb(chans)),
        };
      };
      const encodeWavBase64 = (buffer) => {
        const numCh = buffer.numberOfChannels;
        const len = buffer.length;
        const sr = buffer.sampleRate;
        const dataBytes = len * numCh * 2;
        const ab = new ArrayBuffer(44 + dataBytes);
        const view = new DataView(ab);
        const writeStr = (offset, s) => {
          for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
        };
        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + dataBytes, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, numCh, true);
        view.setUint32(24, sr, true);
        view.setUint32(28, sr * numCh * 2, true);
        view.setUint16(32, numCh * 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, dataBytes, true);
        const chans = channelsOf(buffer);
        let offset = 44;
        for (let i = 0; i < len; i++) {
          for (let c = 0; c < numCh; c++) {
            const v = Math.max(-1, Math.min(1, chans[c][i]));
            view.setInt16(offset, Math.round(v * 32767), true);
            offset += 2;
          }
        }
        const bytes = new Uint8Array(ab);
        let binary = '';
        for (let i = 0; i < bytes.length; i += 0x8000) {
          binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        }
        return btoa(binary);
      };
      window.__audioObjective = {
        engine,
        measure,
        policy,
        maxAbsDiff,
        channelsOf,
        measureRender,
        encodeWavBase64,
        defaults: policy.DEFAULT_AUDIO_SETTINGS,
      };
    });

    const defaults = await page.evaluate(() => window.__audioObjective.defaults);
    const results = {
      generatedAt: new Date().toISOString(),
      provenance: {
        baselineGitHead: execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(),
        workingTreeDirty: execSync('git status --porcelain', { cwd: ROOT }).toString().trim().length > 0,
        measuredCode: 'current working tree, including uncommitted changes',
      },
      method: {
        render: 'Chromium OfflineAudioContext (2ch, 48000 Hz) via Playwright, rendering the real src/audio/engine.ts graph (buildAudioGraph + applyBusSettings + scheduleCueBar/scheduleSfxVoices/scheduleStingVoices) with DEFAULT_AUDIO_SETTINGS',
        loudness: 'src/audio/measure.ts integratedLoudness: BS.1770-4 K-weighting (published 48 kHz coefficients) + 400 ms blocks / 75% overlap + absolute (-70 LUFS) and relative (-10 LU) gating',
        truePeak: 'src/audio/measure.ts truePeakDb: 4x polyphase Blackman-windowed-sinc interpolation (65 taps), max |sample| in dBTP',
        steadyWindow: 'looping cues only: integrated loudness recomputed on the render minus 1.5 s head and 2.2 s tail',
        determinism:
          'every base cue and SFX rendered twice in separate OfflineAudioContexts and compared sample-by-sample; Chromium renders parallel source nodes on separate threads and sums them in varying order, so polyphonic renders agree within float32 ULP tolerance (max |delta| <= 1e-5, about -100 dBFS) rather than bit-identical; the seeded procedural noise buffer itself is bit-identical (vitest)',
        determinismTolerance: 1e-5,
        patienceMs: PATIENCE_MS,
        loopingBars: LOOPING_BARS,
        defaults,
      },
      cues: [],
      variants: [],
      sfx: [],
      sfxVariation: [],
      stings: [],
      wavs: [],
      consoleErrors,
    };

    for (const cue of CUES) {
      const r = await page.evaluate(async ({ cue, loopingBars }) => {
        const { engine, measure, maxAbsDiff, channelsOf, measureRender } = window.__audioObjective;
        const looping = engine.cueArrangement(cue).bars === null;
        const options = looping ? { bars: loopingBars } : {};
        const first = await engine.renderCueOffline(cue, options);
        const second = await engine.renderCueOffline(cue, options);
        const diff = maxAbsDiff(first.buffer, second.buffer);
        const measured = measureRender(first, looping);
        const firstLufs = measure.integratedLoudness(channelsOf(first.buffer), first.sampleRate);
        const secondLufs = measure.integratedLoudness(channelsOf(second.buffer), second.sampleRate);
        const lufsDelta = Number.isFinite(firstLufs) && Number.isFinite(secondLufs)
          ? Math.abs(firstLufs - secondLufs)
          : Number.POSITIVE_INFINITY;
        return {
          cue,
          looping,
          bars: first.bars,
          durationSeconds: Math.round(first.durationSeconds * 100) / 100,
          maxAbsDiff: diff,
          lufsDelta: Math.round(lufsDelta * 10000) / 10000,
          deterministic: diff <= 1e-5 && lufsDelta <= 0.01,
          ...measured,
        };
      }, { cue, loopingBars: LOOPING_BARS });
      results.cues.push(r);
      console.log(`cue ${r.cue}: ${r.integratedLufs} LUFS (steady ${r.steadyLufs}) TP ${r.truePeakDb} dBTP maxDiff=${r.maxAbsDiff} deterministic=${r.deterministic}`);
    }

    for (const variant of VARIANTS) {
      const r = await page.evaluate(async ({ cue, options, label }) => {
        const { engine, measureRender } = window.__audioObjective;
        const render = await engine.renderCueOffline(cue, options);
        return { label, cue, options, bars: render.bars, ...measureRender(render, false) };
      }, variant);
      results.variants.push(r);
      console.log(`variant ${r.label}: ${r.integratedLufs} LUFS TP ${r.truePeakDb} dBTP`);
    }

    for (const id of SFX_IDS) {
      const r = await page.evaluate(async (id) => {
        const { engine, measure, maxAbsDiff, channelsOf, measureRender } = window.__audioObjective;
        const first = await engine.renderSfxOffline(id, { variationIndex: 0 });
        const second = await engine.renderSfxOffline(id, { variationIndex: 0 });
        const diff = maxAbsDiff(first.buffer, second.buffer);
        const measured = measureRender(first, false);
        const firstLufs = measure.integratedLoudness(channelsOf(first.buffer), first.sampleRate);
        const secondLufs = measure.integratedLoudness(channelsOf(second.buffer), second.sampleRate);
        const lufsDelta = Number.isFinite(firstLufs) && Number.isFinite(secondLufs)
          ? Math.abs(firstLufs - secondLufs)
          : Number.POSITIVE_INFINITY;
        return {
          id,
          maxAbsDiff: diff,
          lufsDelta: Math.round(lufsDelta * 10000) / 10000,
          deterministic: diff <= 1e-5 && lufsDelta <= 0.01,
          ...measured,
        };
      }, id);
      results.sfx.push(r);
      console.log(`sfx ${r.id}: TP ${r.truePeakDb} dBTP SP ${r.samplePeakDb} dBFS maxDiff=${r.maxAbsDiff} deterministic=${r.deterministic}`);
    }

    const variationResult = await page.evaluate(async () => {
      const { engine, maxAbsDiff, measureRender } = window.__audioObjective;
      const renders = [];
      for (let index = 0; index < 4; index++) {
        renders.push(await engine.renderSfxOffline('tick', { variationIndex: index }));
      }
      const measured = renders.map((r) => measureRender(r, false));
      return {
        variations: measured.map((m, i) => ({ variationIndex: i, ...m })),
        diff01: maxAbsDiff(renders[0].buffer, renders[1].buffer),
        diff12: maxAbsDiff(renders[1].buffer, renders[2].buffer),
        diff30: maxAbsDiff(renders[3].buffer, renders[0].buffer),
      };
    });
    results.sfxVariation = variationResult.variations;
    results.sfxVariationCycle = {
      diff01: variationResult.diff01,
      diff12: variationResult.diff12,
      diff30: variationResult.diff30,
      distinctFirstThree: variationResult.diff01 > 1e-3 && variationResult.diff12 > 1e-3,
      repeatsAtThree: variationResult.diff30 <= 1e-5,
    };
    console.log(`sfx tick variation cycle: distinct=${results.sfxVariationCycle.distinctFirstThree} repeatsAt3=${results.sfxVariationCycle.repeatsAtThree} diffs=${JSON.stringify({ d01: variationResult.diff01, d12: variationResult.diff12, d30: variationResult.diff30 })}`);

    for (const tone of STING_TONES) {
      const r = await page.evaluate(async (tone) => {
        const { engine, measureRender } = window.__audioObjective;
        const render = await engine.renderStingOffline(tone, {});
        return { tone, ...measureRender(render, false) };
      }, tone);
      results.stings.push(r);
      console.log(`sting ${r.tone}: ${r.integratedLufs} LUFS TP ${r.truePeakDb} dBTP`);
    }

    for (const spec of WAV_EXPORTS) {
      const r = await page.evaluate(async (spec) => {
        const { engine, encodeWavBase64, measureRender } = window.__audioObjective;
        const render =
          spec.kind === 'cue'
            ? await engine.renderCueOffline(spec.cue, spec.options)
            : spec.kind === 'sfx'
              ? await engine.renderSfxOffline(spec.id, spec.options)
              : await engine.renderStingOffline(spec.tone, spec.options);
        return { b64: encodeWavBase64(render.buffer), ...measureRender(render, false) };
      }, spec);
      const file = `${WAV_DIR}/${spec.label}.wav`;
      writeFileSync(file, Buffer.from(r.b64, 'base64'));
      results.wavs.push({
        label: spec.label,
        file,
        integratedLufs: r.integratedLufs,
        truePeakDb: r.truePeakDb,
        samplePeakDb: r.samplePeakDb,
      });
      console.log(`wav ${file} (${r.integratedLufs} LUFS, TP ${r.truePeakDb} dBTP)`);
    }

    const measurements = [...results.cues, ...results.variants, ...results.sfx, ...results.stings];
    results.summary = {
      allDeterministic:
        results.cues.every((r) => r.deterministic) && results.sfx.every((r) => r.deterministic),
      finiteMeasurements: measurements.every((r) => Number.isFinite(r.integratedLufs) && Number.isFinite(r.truePeakDb)),
      variationCycleOk: results.sfxVariationCycle.distinctFirstThree && results.sfxVariationCycle.repeatsAtThree,
      cueCount: results.cues.length,
      sfxCount: results.sfx.length,
      stingCount: results.stings.length,
      consoleErrorCount: consoleErrors.length,
    };
    writeFileSync(OUT_JSON, `${JSON.stringify(results, null, 2)}\n`);
    console.log(`\nJSON artifact: ${OUT_JSON}`);
    console.log(`allDeterministic=${results.summary.allDeterministic} finiteMeasurements=${results.summary.finiteMeasurements} variationCycleOk=${results.summary.variationCycleOk} consoleErrors=${consoleErrors.length}`);
    if (
      !results.summary.allDeterministic ||
      !results.summary.finiteMeasurements ||
      !results.summary.variationCycleOk ||
      consoleErrors.length > 0
    ) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
    await vite.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
