// Choreography helpers enforcing the LensDeck review pattern:
// Zoom in -> pointer arrives -> click with ripple -> immediate zoom out.

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function waitFrames(page, count = 2) {
  await page.evaluate(
    (n) =>
      new Promise((resolve) => {
        let i = 0;
        const step = () => {
          i += 1;
          if (i >= n) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    count,
  );
}

export async function setCaption(page, tag, text) {
  await page.evaluate(({ t, m }) => window.__lensCam.setCaption(t, m), { t: tag, m: text });
}

export async function clearCaption(page) {
  await page.evaluate(() => window.__lensCam.clearCaption());
}

export async function zoomIn(
  page,
  selector,
  scale = 1.9,
  durationMs = 540,
  verticalBias = 0.45,
  anchorX = 'center',
) {
  const point = await page.evaluate(
    ({ sel, sc, dur, bias, ax }) => window.__lensCam.focusElement(sel, sc, dur, bias, ax),
    { sel: selector, sc: scale, dur: durationMs, bias: verticalBias, ax: anchorX },
  );
  if (!point) {
    throw new Error(`Camera focus target not found: ${selector}`);
  }
  await wait(durationMs + 80);
  await waitFrames(page, 2);
  return point;
}

export async function zoomOut(page, durationMs = 460) {
  await page.evaluate((dur) => window.__lensCam.resetCamera(dur), durationMs);
  await wait(durationMs + 60);
  await waitFrames(page, 2);
}

export async function clickWithRipple(page, selector, anchorX = 'center') {
  const el = page.locator(selector).first();
  await el.waitFor({ state: 'visible', timeout: 8000 });
  const box = await el.boundingBox();
  if (!box) {
    throw new Error(`Target has no bounding box: ${selector}`);
  }
  const cx =
    anchorX === 'left'
      ? box.x + Math.min(200, box.width * 0.16)
      : box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.evaluate(({ x, y }) => window.__lensCam.moveCursor(x, y, 160), { x: cx, y: cy });
  await wait(120);
  await page.evaluate(({ x, y }) => window.__lensCam.rippleAt(x, y), { x: cx, y: cy });
  await el.click({ force: true });
  await waitFrames(page, 3);
}

export async function zoomClickUnzoom(page, selector, opts = {}) {
  const {
    tag = 'NAV',
    caption = '',
    scale = 2.05,
    zoomInMs = 520,
    zoomOutMs = 440,
    dwellBeforeClickMs = 260,
    dwellAfterClickMs = 120,
    verticalBias = 0.42,
  } = opts;

  if (caption) {
    await setCaption(page, tag, caption);
  }
  await zoomIn(page, selector, scale, zoomInMs, verticalBias);
  await wait(dwellBeforeClickMs);
  await clickWithRipple(page, selector);
  await wait(dwellAfterClickMs);
  await zoomOut(page, zoomOutMs);
}

export async function smoothPause(ms) {
  await wait(ms);
}
