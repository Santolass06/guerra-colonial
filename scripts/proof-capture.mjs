export function measureText(text) {
  return { units: text.length, bytes: new TextEncoder().encode(text).length };
}

export function assertSafeCaptureName(name) {
  if (typeof name !== 'string' || !/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(name)) {
    throw new Error(`unsafe proof capture name: ${String(name)}`);
  }
  return name;
}

export function scenePhaseCaptureName(photoName, phase) {
  assertSafeCaptureName(photoName);
  if (phase !== 'interlude' && phase !== 'outcome') {
    throw new Error(`unknown scene capture phase: ${String(phase)}`);
  }
  const match = photoName.match(/^(\d+)([A-Za-z]*)-(.+)$/);
  if (!match) throw new Error(`scene capture name needs a numeric prefix: ${photoName}`);
  const [, prefix, suffix, slug] = match;
  if (suffix.length > 1 || (suffix && !/^[a-z]$/.test(suffix))) {
    throw new Error(`scene capture suffix must be one lowercase letter: ${photoName}`);
  }
  if (!suffix) {
    return phase === 'interlude' ? `${prefix}a-interlude-${slug}` : `${prefix}b-${slug}`;
  }
  const nextCode = suffix.charCodeAt(0) + (phase === 'interlude' ? 1 : 2);
  if (nextCode > 'z'.charCodeAt(0)) {
    throw new Error(`scene capture suffix overflow for ${photoName} (${phase})`);
  }
  const nextSuffix = String.fromCharCode(nextCode);
  return phase === 'interlude'
    ? `${prefix}${nextSuffix}-interlude-${slug}`
    : `${prefix}${nextSuffix}-${slug}`;
}

const readCoordinates = (p) => p.evaluate(() => ({ sx: window.scrollX, sy: window.scrollY }));
const formatCoordinates = ({ sx, sy }) => `(${sx}, ${sy})`;

export function assertSameCoordinates(name, phase, expected, actual) {
  if (expected.sx === actual.sx && expected.sy === actual.sy) return;
  const error = new Error(`capture coordinate mismatch for ${name}; phase=${phase}; expected=${formatCoordinates(expected)}; actual=${formatCoordinates(actual)}`);
  error.name = 'CaptureCoordinateMismatchError';
  throw error;
}

export async function scrollStable(timeout) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timeoutId;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      callback(value);
    };
    const samplePair = () => {
      if (settled) return;
      requestAnimationFrame(() => {
        if (settled) return;
        const first = { sx: window.scrollX, sy: window.scrollY };
        requestAnimationFrame(() => {
          if (settled) return;
          const second = { sx: window.scrollX, sy: window.scrollY };
          if (first.sx === second.sx && first.sy === second.sy) {
            finish(resolve, second);
          } else {
            samplePair();
          }
        });
      });
    };
    timeoutId = setTimeout(() => {
      finish(reject, new Error(`Timeout ${timeout}ms exceeded`));
    }, timeout);
    samplePair();
  });
}

export async function verifyCapture(p, name, waitForStability, readMetrics, takeScreenshot) {
  const gate = await waitForStability('preCapture');
  const preCapture = await readMetrics();
  await takeScreenshot();
  const immediate = await readCoordinates(p);
  const postCapture = await waitForStability('postCapture');
  assertSameCoordinates(name, 'preCaptureMetrics', gate, preCapture);
  assertSameCoordinates(name, 'postScreenshot', preCapture, immediate);
  assertSameCoordinates(name, 'postCapture', preCapture, postCapture);
  return preCapture;
}

export async function captureWithScrollRestore(p, name, capture, timeout) {
  const waitForStability = async (phase) => {
    try {
      return await p.evaluate(scrollStable, timeout);
    } catch (error) {
      const actual = await readCoordinates(p);
      throw new Error(`scroll stability failed for capture ${name}; phase=${phase}; expected=stable consecutive frames; actual=${formatCoordinates(actual)}; ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  const preTarget = await waitForStability('preTarget');
  const result = await capture(waitForStability);
  await waitForStability('preRestore');
  try {
    await p.evaluate(({ sx, sy }) => window.scrollTo({ left: sx, top: sy, behavior: 'instant' }), preTarget);
  } catch (error) {
    const actual = await readCoordinates(p);
    throw new Error(`scroll restore failed for capture ${name}; phase=restore; expected=${formatCoordinates(preTarget)}; actual=${formatCoordinates(actual)}; ${error instanceof Error ? error.message : String(error)}`);
  }
  const postRestore = await waitForStability('postRestore');
  assertSameCoordinates(name, 'postRestore', preTarget, postRestore);
  return { preTarget, result };
}

export function visibleImagesReady() {
  const viewportWidth = typeof innerWidth === 'number' ? innerWidth : Number.POSITIVE_INFINITY;
  const clipping = (value) => value === 'auto' || value === 'scroll' || value === 'hidden' || value === 'clip';
  const visibleImages = [];
  for (const img of [...document.images]) {
    const rect = img.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) continue;
    const rectLeft = rect.left ?? 0;
    const rectTop = rect.top ?? 0;
    const rectRight = rect.right ?? rectLeft + rect.width;
    const rectBottom = rect.bottom ?? rectTop + rect.height;
    let left = Math.max(0, rectLeft);
    let right = Math.min(viewportWidth, rectRight);
    let top = Math.max(0, rectTop);
    let bottom = Math.min(innerHeight, rectBottom);
    for (let ancestor = img.parentElement; ancestor; ancestor = ancestor.parentElement) {
      const style = getComputedStyle(ancestor);
      const clipX = clipping(style.overflowX || style.overflow);
      const clipY = clipping(style.overflowY || style.overflow);
      if (!clipX && !clipY) continue;
      const ancestorRect = ancestor.getBoundingClientRect();
      const ancestorLeft = ancestorRect.left ?? 0;
      const ancestorTop = ancestorRect.top ?? 0;
      const ancestorWidth = ancestorRect.width ?? (ancestorRect.right ?? ancestorLeft) - ancestorLeft;
      const ancestorHeight = ancestorRect.height ?? (ancestorRect.bottom ?? ancestorTop) - ancestorTop;
      const clientLeft = ancestorLeft + (ancestor.clientLeft ?? 0);
      const clientTop = ancestorTop + (ancestor.clientTop ?? 0);
      const clientRight = clientLeft + (ancestor.clientWidth ?? ancestorWidth);
      const clientBottom = clientTop + (ancestor.clientHeight ?? ancestorHeight);
      if (clipX) {
        left = Math.max(left, clientLeft);
        right = Math.min(right, clientRight);
      }
      if (clipY) {
        top = Math.max(top, clientTop);
        bottom = Math.min(bottom, clientBottom);
      }
    }
    if (right > left && bottom > top) visibleImages.push(img);
  }
  for (const img of visibleImages) {
    if (img.complete && img.naturalWidth === 0) {
      const source = img.currentSrc || img.src || img.getAttribute?.('src') || 'unknown source';
      throw new Error(`visible image broken (complete with naturalWidth=0): ${source}`);
    }
  }
  return visibleImages.every((img) => img.complete && img.naturalWidth > 0);
}
