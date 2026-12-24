import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { assertSafeCaptureName, captureWithScrollRestore, measureText, scenePhaseCaptureName, scrollStable, verifyCapture, visibleImagesReady } from '../scripts/proof-capture.mjs';

const proofSource = readFileSync(new URL('../scripts/proof.mjs', import.meta.url), 'utf8');
const helperSource = readFileSync(new URL('../scripts/proof-capture.mjs', import.meta.url), 'utf8');
const shotOnStart = proofSource.indexOf('const shotOn =');
const shotOnEnd = proofSource.indexOf('const shot =', shotOnStart);
const shotOnSource = proofSource.slice(shotOnStart, shotOnEnd);

const fakeImage = ({ rect = {}, parentElement = null, ...image } = {}) => ({
  complete: true,
  naturalWidth: 100,
  parentElement,
  ...image,
  getBoundingClientRect: () => ({
    top: 100,
    bottom: 200,
    left: 100,
    right: 200,
    width: 100,
    height: 100,
    ...rect,
  }),
});

const fakeAncestor = ({ rect = {}, client = {}, style = {}, parentElement = null } = {}) => ({
  parentElement,
  clientLeft: 0,
  clientTop: 0,
  clientWidth: 100,
  clientHeight: 100,
  ...client,
  computedStyle: { overflow: 'visible', overflowX: 'visible', overflowY: 'visible', ...style },
  getBoundingClientRect: () => ({
    top: 100,
    bottom: 200,
    left: 100,
    right: 200,
    width: 100,
    height: 100,
    ...rect,
  }),
});

const mockImages = (images) => {
  vi.stubGlobal('document', { images });
  vi.stubGlobal('innerHeight', 800);
  vi.stubGlobal('innerWidth', 1000);
  vi.stubGlobal('getComputedStyle', (element) => element.computedStyle ?? {
    overflow: 'visible',
    overflowX: 'visible',
    overflowY: 'visible',
  });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('measureText', () => {
  it('counts UTF-16 code units and UTF-8 bytes separately', () => {
    expect(measureText('Açores 📜')).toEqual({ units: 9, bytes: 12 });
  });

  it('counts ASCII equally in both units', () => {
    expect(measureText('MIT License')).toEqual({ units: 11, bytes: 11 });
  });
});

describe('proof capture workflow wiring', () => {
  it('captures the PT prologue and clears its save before guided mode', () => {
    const title = proofSource.indexOf("const prologuePt = await page.locator('.letter-title').innerText();");
    const shot = proofSource.indexOf("await shot('02-prologue');", title);
    const clear = proofSource.indexOf('await page.evaluate(() => localStorage.clear());', shot);
    const reload = proofSource.indexOf('await page.reload({ waitUntil: \'networkidle\' });', clear);
    const guided = proofSource.indexOf('const guidedBtn =', reload);
    expect(title).toBeGreaterThan(-1);
    expect(shot).toBeGreaterThan(title);
    expect(clear).toBeGreaterThan(shot);
    expect(reload).toBeGreaterThan(clear);
    expect(guided).toBeGreaterThan(reload);
  });

  it('captures the PREC council full-page before any request answer', () => {
    const turn = proofSource.indexOf('if (turn === 30) {');
    const answered = proofSource.indexOf('PREC decisions capture must precede all answers', turn);
    const shot = proofSource.indexOf("await shot('prec-preview-03-decisions', { fullPage: true });", answered);
    const answers = proofSource.indexOf("const cards = page.locator('[data-request-card]');", shot);
    expect(turn).toBeGreaterThan(-1);
    expect(answered).toBeGreaterThan(turn);
    expect(shot).toBeGreaterThan(answered);
    expect(answers).toBeGreaterThan(shot);
  });
});

describe('assertSafeCaptureName', () => {
  it('accepts portable capture IDs and rejects paths before shotOn constructs a file', () => {
    expect(assertSafeCaptureName('05-briefing-1961-I')).toBe('05-briefing-1961-I');
    for (const name of ['../04-scene', '04/scene', '04--scene', '', null]) {
      expect(() => assertSafeCaptureName(name)).toThrow('unsafe proof capture name');
    }
    const validation = shotOnSource.indexOf('assertSafeCaptureName(name);');
    const file = shotOnSource.indexOf('const file =', validation);
    expect(validation).toBeGreaterThan(-1);
    expect(file).toBeGreaterThan(validation);
  });
});

describe('scenePhaseCaptureName', () => {
  it('preserves unsuffixed scene and alternative-event names', () => {
    expect(scenePhaseCaptureName('04-scene-santa-maria', 'interlude')).toBe('04a-interlude-scene-santa-maria');
    expect(scenePhaseCaptureName('04-scene-santa-maria', 'outcome')).toBe('04b-scene-santa-maria');
    expect(scenePhaseCaptureName('73-alt-1-os-colonos-levantados', 'interlude')).toBe('73a-interlude-alt-1-os-colonos-levantados');
    expect(scenePhaseCaptureName('73-alt-1-os-colonos-levantados', 'outcome')).toBe('73b-alt-1-os-colonos-levantados');
  });

  it('increments existing scene suffixes instead of overwriting the initial capture', () => {
    expect(scenePhaseCaptureName('11b-scene-gente-que-vem-de-longe', 'interlude')).toBe('11c-interlude-scene-gente-que-vem-de-longe');
    expect(scenePhaseCaptureName('11b-scene-gente-que-vem-de-longe', 'outcome')).toBe('11d-scene-gente-que-vem-de-longe');
    expect(scenePhaseCaptureName('14c-scene-recepcao', 'interlude')).toBe('14d-interlude-scene-recepcao');
    expect(scenePhaseCaptureName('14c-scene-recepcao', 'outcome')).toBe('14e-scene-recepcao');
    expect(scenePhaseCaptureName('86b-scene-constituinte', 'interlude')).toBe('86c-interlude-scene-constituinte');
    expect(scenePhaseCaptureName('86b-scene-constituinte', 'outcome')).toBe('86d-scene-constituinte');
  });

  it('keeps every literal scene and dynamic alternative phase name unique', () => {
    const sceneNames = [...proofSource.matchAll(/resolveScene\('([^']+)'\)/g)].map((match) => match[1]);
    expect(sceneNames.length).toBeGreaterThan(30);
    const alternatives = Array.from({ length: 6 }, (_, index) => `73-alt-${index + 1}-event`);
    const captures = [...sceneNames, ...alternatives].flatMap((name) => [
      name,
      scenePhaseCaptureName(name, 'interlude'),
      scenePhaseCaptureName(name, 'outcome'),
    ]);
    const duplicates = captures.filter((name, index) => captures.indexOf(name) !== index);
    expect(duplicates).toEqual([]);
    expect(captures).toHaveLength((sceneNames.length + alternatives.length) * 3);
    for (const name of [
      '11c-interlude-scene-gente-que-vem-de-longe',
      '11d-scene-gente-que-vem-de-longe',
      '14d-interlude-scene-recepcao',
      '14e-scene-recepcao',
      '86c-interlude-scene-constituinte',
      '86d-scene-constituinte',
    ]) {
      expect(captures).toContain(name);
    }
  });

  it('wires both proof phases through the collision-safe helper', () => {
    expect(proofSource).toContain("await shot(scenePhaseCaptureName(photoName, 'interlude'))");
    expect(proofSource).toContain("await shot(scenePhaseCaptureName(photoName, 'outcome'))");
    expect(proofSource).not.toContain("photoName.replace(/^(\\d+)-/");
  });

  it('rejects unsafe, malformed and overflowing names and unknown phases', () => {
    for (const name of ['../04-scene', '04/scene', '04--scene', 'scene-santa-maria', '']) {
      expect(() => scenePhaseCaptureName(name, 'interlude')).toThrow();
    }
    expect(() => scenePhaseCaptureName('04-scene', 'initial')).toThrow('unknown scene capture phase');
    expect(() => scenePhaseCaptureName('11bb-scene', 'interlude')).toThrow('one lowercase letter');
    expect(() => scenePhaseCaptureName('11B-scene', 'interlude')).toThrow('one lowercase letter');
    expect(() => scenePhaseCaptureName('04z-scene', 'interlude')).toThrow('suffix overflow');
    expect(() => scenePhaseCaptureName('04y-scene', 'outcome')).toThrow('suffix overflow');
    expect(scenePhaseCaptureName('04y-scene', 'interlude')).toBe('04z-interlude-scene');
    expect(scenePhaseCaptureName('04x-scene', 'outcome')).toBe('04z-scene');
  });
});

describe('visibleImagesReady', () => {
  it('accepts visible ready images', () => {
    mockImages([fakeImage()]);
    expect(visibleImagesReady()).toBe(true);
  });

  it('ignores offscreen incomplete images', () => {
    mockImages([
      fakeImage(),
      fakeImage({ rect: { top: 900, bottom: 1000 }, complete: false, naturalWidth: 0 }),
      fakeImage({ rect: { left: 1200, right: 1300 }, complete: false, naturalWidth: 0 }),
    ]);
    expect(visibleImagesReady()).toBe(true);
  });

  it('returns false for a visible incomplete image without throwing', () => {
    mockImages([fakeImage({ complete: false, naturalWidth: 0 })]);
    expect(visibleImagesReady()).toBe(false);
  });

  it('ignores zero-sized images', () => {
    mockImages([
      fakeImage(),
      fakeImage({ rect: { right: 100, bottom: 100, width: 0, height: 0 }, complete: false, naturalWidth: 0 }),
    ]);
    expect(visibleImagesReady()).toBe(true);
  });

  it('ignores a fully clipped incomplete image using the ancestor client rect', () => {
    const ancestor = fakeAncestor({
      rect: { top: 100, bottom: 300, height: 200 },
      client: { clientTop: 100, clientHeight: 100 },
      style: { overflow: 'auto', overflowX: 'auto', overflowY: 'auto' },
    });
    mockImages([
      fakeImage({
        parentElement: ancestor,
        rect: { bottom: 120, height: 20 },
        complete: false,
        naturalWidth: 0,
      }),
    ]);
    expect(visibleImagesReady()).toBe(true);
  });

  it('returns false for a partially clipped incomplete image', () => {
    const ancestor = fakeAncestor({
      rect: { left: 100, right: 300, width: 200 },
      client: { clientLeft: 50, clientWidth: 100 },
      style: { overflow: 'hidden', overflowX: 'hidden', overflowY: 'visible' },
    });
    mockImages([fakeImage({ parentElement: ancestor, complete: false, naturalWidth: 0 })]);
    expect(visibleImagesReady()).toBe(false);
  });

  it('ignores a broken image that is fully clipped', () => {
    const ancestor = fakeAncestor({
      rect: { top: 300, bottom: 400 },
      style: { overflow: 'scroll', overflowX: 'scroll', overflowY: 'scroll' },
    });
    mockImages([fakeImage({ parentElement: ancestor, naturalWidth: 0, src: 'clipped.jpg' })]);
    expect(visibleImagesReady()).toBe(true);
  });

  it('throws a descriptive error immediately for a broken visible image', () => {
    mockImages([
      fakeImage({
        naturalWidth: 0,
        currentSrc: 'https://images.test/current.jpg',
        src: 'https://images.test/fallback.jpg',
      }),
    ]);
    expect(() => visibleImagesReady()).toThrowError(
      'visible image broken (complete with naturalWidth=0): https://images.test/current.jpg',
    );
  });
});

describe('scrollStable', () => {
  const createRafHarness = (initial, positions) => {
    const queue = [];
    const timers = [];
    const cleared = [];
    let frame = 0;
    const fakeWindow = { scrollX: initial[0], scrollY: initial[1] };
    vi.stubGlobal('window', fakeWindow);
    vi.stubGlobal('requestAnimationFrame', (callback) => {
      queue.push(callback);
      return queue.length;
    });
    vi.stubGlobal('setTimeout', (callback, delay) => {
      timers.push({ callback, delay, id: timers.length + 1 });
      return timers.length;
    });
    vi.stubGlobal('clearTimeout', (id) => {
      cleared.push(id);
    });
    const flush = () => {
      const callback = queue.shift();
      expect(callback).toBeDefined();
      const position = positions[Math.min(frame, positions.length - 1)];
      frame += 1;
      fakeWindow.scrollX = position[0];
      fakeWindow.scrollY = position[1];
      callback();
    };
    return {
      queue,
      timers,
      cleared,
      flush,
      get frame() { return frame; },
    };
  };

  it('resolves exact coordinates for a stable RAF pair and clears the timeout guard', async () => {
    const h = createRafHarness([7, 11], [[7, 11], [7, 11]]);
    const promise = scrollStable(10000);
    expect(h.timers).toHaveLength(1);
    expect(h.timers[0].delay).toBe(10000);
    expect(h.queue).toHaveLength(1);
    h.flush();
    expect(h.queue).toHaveLength(1);
    h.flush();
    await expect(promise).resolves.toEqual({ sx: 7, sy: 11 });
    expect(h.cleared).toEqual([1]);
    expect(h.queue).toHaveLength(0);
    expect(h.frame).toBe(2);
  });

  it('schedules another RAF pair after instability until coordinates stabilize', async () => {
    const h = createRafHarness([0, 0], [[1, 1], [2, 2], [3, 3], [3, 3]]);
    const promise = scrollStable(10000);
    h.flush();
    h.flush();
    expect(h.frame).toBe(2);
    expect(h.queue).toHaveLength(1);
    expect(h.cleared).toEqual([]);
    h.flush();
    h.flush();
    await expect(promise).resolves.toEqual({ sx: 3, sy: 3 });
    expect(h.cleared).toEqual([1]);
    expect(h.queue).toHaveLength(0);
    expect(h.frame).toBe(4);
  });

  it('rejects through the stubbed timeout and ignores already queued frames', async () => {
    const h = createRafHarness([0, 0], [[1, 1], [1, 1]]);
    const promise = scrollStable(10000);
    const rejection = expect(promise).rejects.toThrow('Timeout 10000ms exceeded');
    h.timers[0].callback();
    await rejection;
    expect(h.cleared).toEqual([1]);
    expect(h.queue).toHaveLength(1);
    h.flush();
    expect(h.queue).toHaveLength(0);
    expect(h.frame).toBe(1);
  });
});

describe('captureWithScrollRestore', () => {
  const createHarness = (initial, script) => {
    const restoreCalls = [];
    const events = [];
    const evaluatedTimeouts = [];
    let capturedAt = null;
    let targetOptions = null;
    let stabilityCalls = 0;
    const fakeWindow = {
      scrollX: initial[0],
      scrollY: initial[1],
      scrollTo(options) {
        restoreCalls.push(options);
        fakeWindow.scrollX = options.left;
        fakeWindow.scrollY = options.top;
      },
    };
    vi.stubGlobal('window', fakeWindow);
    const p = {
      evaluate: async (fn, arg) => {
        if (fn === scrollStable) {
          stabilityCalls += 1;
          evaluatedTimeouts.push(arg);
          const next = script.shift();
          if (!next) throw new Error('Unexpected stability evaluation');
          fakeWindow.scrollX = next.sx;
          fakeWindow.scrollY = next.sy;
          if (next.error) throw next.error;
          return { sx: next.sx, sy: next.sy };
        }
        return fn(arg);
      },
      locator: (selector) => ({
        evaluate: async (fn) => fn({
          scrollIntoView: (options) => {
            expect(selector).toBe('#target');
            targetOptions = options;
            fakeWindow.scrollX = 100;
            fakeWindow.scrollY = 200;
          },
        }),
      }),
      screenshot: async () => {
        events.push('screenshot');
        capturedAt = { sx: fakeWindow.scrollX, sy: fakeWindow.scrollY };
      },
    };
    return {
      p,
      fakeWindow,
      restoreCalls,
      events,
      evaluatedTimeouts,
      get capturedAt() { return capturedAt; },
      get targetOptions() { return targetOptions; },
      get stabilityCalls() { return stabilityCalls; },
      get remainingScript() { return script.length; },
    };
  };

  const runCapture = async (h, name, waitForStability) => {
    await h.p.locator('#target').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const preCapture = await verifyCapture(
      h.p,
      name,
      waitForStability,
      async () => {
        h.events.push('metrics');
        return { sw: 500, iw: 400, sx: h.fakeWindow.scrollX, sy: h.fakeWindow.scrollY };
      },
      () => h.p.screenshot(),
    );
    h.events.push('push');
    if (preCapture.sw > preCapture.iw || preCapture.sx !== 0) h.events.push('overflow');
    return preCapture;
  };

  it('orchestrates verified A-B-A with stable instant restoration and one push', async () => {
    const h = createHarness([0, 0], [
      { sx: 20, sy: 30 },
      { sx: 100, sy: 200 },
      { sx: 100, sy: 200 },
      { sx: 160, sy: 260 },
      { sx: 20, sy: 30 },
    ]);
    const { preTarget, result: preCapture } = await captureWithScrollRestore(
      h.p,
      'targeted',
      (waitForStability) => runCapture(h, 'targeted', waitForStability),
      10000,
    );
    expect(h.targetOptions).toEqual({ block: 'start', behavior: 'instant' });
    expect(h.restoreCalls).toEqual([{ left: 20, top: 30, behavior: 'instant' }]);
    expect(preTarget).toEqual({ sx: 20, sy: 30 });
    expect(h.capturedAt).toEqual({ sx: 100, sy: 200 });
    expect(preCapture).toEqual({ sw: 500, iw: 400, sx: 100, sy: 200 });
    expect(h.events).toEqual(['metrics', 'screenshot', 'push', 'overflow']);
    expect(h.fakeWindow).toMatchObject({ scrollX: 20, scrollY: 30 });
    expect(h.stabilityCalls).toBe(5);
    expect(h.evaluatedTimeouts).toEqual([10000, 10000, 10000, 10000, 10000]);
    expect(h.remainingScript).toBe(0);
  });

  it('throws postCapture mismatch before push or overflow', async () => {
    const h = createHarness([7, 11], [
      { sx: 7, sy: 11 },
      { sx: 100, sy: 200 },
      { sx: 50, sy: 60 },
    ]);
    const error = await captureWithScrollRestore(
      h.p,
      'postCapture',
      (waitForStability) => runCapture(h, 'postCapture', waitForStability),
      10000,
    ).catch((error) => error);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('CaptureCoordinateMismatchError');
    expect(error.message).toContain('phase=postCapture');
    expect(error.message).toContain('expected=(100, 200)');
    expect(error.message).toContain('actual=(50, 60)');
    expect(h.capturedAt).toEqual({ sx: 100, sy: 200 });
    expect(h.events).toEqual(['metrics', 'screenshot']);
    expect(h.restoreCalls).toEqual([]);
    expect(h.stabilityCalls).toBe(3);
    expect(h.remainingScript).toBe(0);
  });

  it('throws postRestore mismatch instead of returning success or retrying', async () => {
    const h = createHarness([7, 11], [
      { sx: 7, sy: 11 },
      { sx: 100, sy: 200 },
      { sx: 100, sy: 200 },
      { sx: 100, sy: 200 },
      { sx: 70, sy: 80 },
    ]);
    const error = await captureWithScrollRestore(
      h.p,
      'postRestore',
      (waitForStability) => runCapture(h, 'postRestore', waitForStability),
      10000,
    ).catch((error) => error);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('CaptureCoordinateMismatchError');
    expect(error.message).toContain('phase=postRestore');
    expect(error.message).toContain('expected=(7, 11)');
    expect(error.message).toContain('actual=(70, 80)');
    expect(h.events).toEqual(['metrics', 'screenshot', 'push', 'overflow']);
    expect(h.restoreCalls).toEqual([{ left: 7, top: 11, behavior: 'instant' }]);
    expect(h.fakeWindow).toMatchObject({ scrollX: 70, scrollY: 80 });
    expect(h.stabilityCalls).toBe(5);
    expect(h.remainingScript).toBe(0);
  });

  it('retains phase and actual diagnostics for evaluate stability errors', async () => {
    const h = createHarness([0, 0], [
      { sx: 4, sy: 4, error: new Error('Timeout 10000ms exceeded') },
    ]);
    const error = await captureWithScrollRestore(
      h.p,
      'timeout',
      (waitForStability) => runCapture(h, 'timeout', waitForStability),
      10000,
    ).catch((error) => error);
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toContain('scroll stability failed for capture timeout');
    expect(error.message).toContain('phase=preTarget');
    expect(error.message).toContain('expected=stable consecutive frames');
    expect(error.message).toContain('actual=(4, 4)');
    expect(error.message).toContain('Timeout 10000ms exceeded');
    expect(h.events).toEqual([]);
    expect(h.restoreCalls).toEqual([]);
    expect(h.stabilityCalls).toBe(1);
    expect(h.evaluatedTimeouts).toEqual([10000]);
    expect(h.remainingScript).toBe(0);
  });
});

describe('proof capture source guards', () => {
  it('routes all 15 mobile captures through one screenshot/push path', () => {
    expect(proofSource).not.toContain('mpage.screenshot(');
    expect(proofSource.match(/shotOn\(mpage,/g) ?? []).toHaveLength(15);
    expect(proofSource.match(/shotOn\(mpage,[^\n]*recordOverflow: false/g) ?? []).toHaveLength(15);
    expect(proofSource.match(/\.screenshot\(/g) ?? []).toHaveLength(1);
    expect(proofSource.match(/shots\.push\(/g) ?? []).toHaveLength(1);
    expect(shotOnSource.match(/shots\.push\(/g) ?? []).toHaveLength(1);
  });

  it('reports explicit notice bytes and UTF-16 code units', () => {
    expect(proofSource).not.toContain('len}b');
    expect(proofSource).toContain('measureText(noticesText)');
    expect(proofSource).toContain('noticesCheck.units < 1000');
    expect(proofSource).toContain('noticesCheck.bytes');
    expect(proofSource).toContain('UTF-16 code units');
  });

  it('keeps atomic pre-target and verified capture coordinates with an explicit fullPage limitation', () => {
    expect(shotOnSource).toContain('opts.target');
    expect(shotOnSource).toContain('visibleImagesReady');
    expect(shotOnSource).toContain('captureWithScrollRestore');
    expect(shotOnSource).toContain('verifyCapture');
    expect(shotOnSource).toContain('preTarget');
    expect(shotOnSource).toContain('preCapture');
    expect(shotOnSource).toContain('captureScrollX=');
    expect(shotOnSource).toContain('restoredScrollX=');
    expect(shotOnSource).toContain('below-fold images not awaited');
    expect(helperSource).toContain("const preTarget = await waitForStability('preTarget')");
    expect(helperSource).not.toContain('const preTarget = await readCoordinates(p)');
    expect(helperSource.indexOf('const preTarget')).toBeLessThan(helperSource.indexOf('const result = await capture(waitForStability)'));
  });

  it('uses evaluate-scoped RAF polling without waitForFunction handles', () => {
    const preTarget = helperSource.indexOf("const preTarget = await waitForStability('preTarget')");
    const capture = helperSource.indexOf('const result = await capture(waitForStability)');
    const preRestore = helperSource.indexOf("await waitForStability('preRestore')");
    const restore = helperSource.indexOf('window.scrollTo({ left: sx, top: sy, behavior:');
    const postRestore = helperSource.indexOf("const postRestore = await waitForStability('postRestore')");
    const postRestoreAssert = helperSource.indexOf("assertSameCoordinates(name, 'postRestore'", postRestore);
    for (const index of [preTarget, capture, preRestore, restore, postRestore, postRestoreAssert]) {
      expect(index).toBeGreaterThan(-1);
    }
    expect(preTarget).toBeLessThan(capture);
    expect(capture).toBeLessThan(preRestore);
    expect(preRestore).toBeLessThan(restore);
    expect(restore).toBeLessThan(postRestore);
    expect(postRestore).toBeLessThan(postRestoreAssert);
    expect(helperSource).toContain('export async function scrollStable(timeout)');
    expect(helperSource.match(/requestAnimationFrame\(/g) ?? []).toHaveLength(2);
    expect(helperSource).toContain('if (first.sx === second.sx && first.sy === second.sy)');
    expect(helperSource).toContain('finish(resolve, second)');
    expect(helperSource).toContain('samplePair();');
    expect(helperSource).toContain('setTimeout(');
    expect(helperSource).toContain('clearTimeout(');
    expect(helperSource).toContain('Timeout ${timeout}ms exceeded');
    expect(helperSource).toContain('p.evaluate(scrollStable, timeout)');
    expect(helperSource).not.toContain('waitForFunction(scrollStable');
    expect(proofSource).not.toContain('waitForFunction(scrollStable');
    expect(helperSource).not.toContain('jsonValue()');
    expect(helperSource).not.toContain('handle.dispose');
    expect(helperSource).not.toContain('scrollStable(expected)');
    expect(helperSource).toContain('phase=${phase}');
    expect(helperSource).toContain('actual=${formatCoordinates(actual)}');
  });

  it('orders verified capture gates and comparisons before one push and overflow', () => {
    const gate = helperSource.indexOf("const gate = await waitForStability('preCapture')");
    const metrics = helperSource.indexOf('const preCapture = await readMetrics()');
    const screenshot = helperSource.indexOf('await takeScreenshot()');
    const immediate = helperSource.indexOf('const immediate = await readCoordinates(p)');
    const postCapture = helperSource.indexOf("const postCapture = await waitForStability('postCapture')");
    const metricCheck = helperSource.indexOf("assertSameCoordinates(name, 'preCaptureMetrics'", postCapture);
    const immediateCheck = helperSource.indexOf("assertSameCoordinates(name, 'postScreenshot'", postCapture);
    const postCaptureCheck = helperSource.indexOf("assertSameCoordinates(name, 'postCapture'", postCapture);
    const returnMetrics = helperSource.indexOf('return preCapture;', postCaptureCheck);
    for (const index of [gate, metrics, screenshot, immediate, postCapture, metricCheck, immediateCheck, postCaptureCheck, returnMetrics]) {
      expect(index).toBeGreaterThan(-1);
    }
    expect(gate).toBeLessThan(metrics);
    expect(metrics).toBeLessThan(screenshot);
    expect(screenshot).toBeLessThan(immediate);
    expect(immediate).toBeLessThan(postCapture);
    expect(postCapture).toBeLessThan(metricCheck);
    expect(metricCheck).toBeLessThan(immediateCheck);
    expect(immediateCheck).toBeLessThan(postCaptureCheck);
    expect(postCaptureCheck).toBeLessThan(returnMetrics);
    expect(helperSource).toContain("error.name = 'CaptureCoordinateMismatchError'");
    const verify = shotOnSource.indexOf('await verifyCapture(');
    const finalSettle = shotOnSource.lastIndexOf('await settleTarget();', verify);
    const push = shotOnSource.indexOf('shots.push(file)');
    const overflow = shotOnSource.indexOf('const captureOverflow');
    const overflowPush = shotOnSource.indexOf('overflow.push({ name, ...preCapture })');
    expect(finalSettle).toBeGreaterThan(-1);
    expect(finalSettle).toBeLessThan(verify);
    expect(verify).toBeLessThan(push);
    expect(push).toBeLessThan(overflow);
    expect(overflow).toBeLessThan(overflowPush);
  });

  it('uses instant target and restore scrolling while evaluating overflow at capture B', () => {
    expect(shotOnSource).toContain("el.scrollIntoView({ block: 'start', behavior: 'instant' })");
    expect(helperSource).toContain("window.scrollTo({ left: sx, top: sy, behavior: 'instant' }), preTarget");
    expect(shotOnSource).not.toContain("behavior: 'auto'");
    expect(helperSource).not.toContain('window.scrollTo(sx, sy)');
    expect(shotOnSource).toContain('const captureOverflow = preCapture.sw > preCapture.iw || preCapture.sx !== 0');
    expect(shotOnSource).toContain('overflow.push({ name, ...preCapture })');
    expect(proofSource).toContain('const visible = rect.top >= topbar - 2 && rect.top < innerHeight && rect.bottom > topbar;');
  });

  it('initializes waitForFollowedOn before shotOn', () => {
    expect(proofSource.indexOf('const waitForFollowedOn')).toBeLessThan(proofSource.indexOf('const shotOn'));
  });

  it('aggregates mobile overflow after the last checkpoint and before mobile.close', () => {
    const lastCheckpoint = proofSource.lastIndexOf('await checkMobile(');
    const aggregateLog = proofSource.lastIndexOf('JSON.stringify(mobileOverflow)');
    const aggregatePush = proofSource.indexOf('overflow.push(...mobileOverflow)');
    const mobileClose = proofSource.indexOf('await mobile.close()');
    expect(lastCheckpoint).toBeGreaterThan(-1);
    expect(aggregateLog).toBeGreaterThan(lastCheckpoint);
    expect(aggregatePush).toBeGreaterThan(lastCheckpoint);
    expect(aggregatePush).toBeLessThan(mobileClose);
    expect(proofSource.match(/overflow\.push\(\.\.\.mobileOverflow\)/g) ?? []).toHaveLength(1);
    expect(proofSource).toContain('@132% and @200% checkMobile overflow events');
  });
});
