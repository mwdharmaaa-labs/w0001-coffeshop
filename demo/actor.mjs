// Deterministic choreography helpers driven by the virtual-clock frame recorder.

export async function waitFrames(page, count = 2) {
  await page.evaluate((n) => {
    for (let i = 0; i < n; i += 1) {
      window.__vclock.step(1000 / 60);
    }
  }, count);
}

export async function setCaption(page, tag, text) {
  await page.evaluate(({ t, m }) => window.__lensCam.setCaption(t, m), { t: tag, m: text });
}

export async function clearCaption(page) {
  await page.evaluate(() => window.__lensCam.clearCaption());
}

export async function zoomIn(
  page,
  recorder,
  selector,
  scale = 1.9,
  durationMs = 620,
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
  await recorder.advance(durationMs + 60);
  return point;
}

export async function zoomOut(page, recorder, durationMs = 560) {
  await page.evaluate((dur) => window.__lensCam.resetCamera(dur), durationMs);
  await recorder.advance(durationMs + 60);
}

export async function clickWithRipple(page, recorder, selector, anchorX = 'center', light = false) {
  const el = page.locator(selector).first();
  await el.waitFor({ state: 'visible', timeout: 8000 });
  const box = await el.boundingBox();
  if (!box) {
    throw new Error(`Target has no bounding box: ${selector}`);
  }
  const cx =
    anchorX === 'left'
      ? box.x + Math.min(200, box.width * 0.18)
      : box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.evaluate(({ x, y }) => window.__lensCam.moveCursor(x, y, 220), { x: cx, y: cy });
  await recorder.advance(200);
  await page.evaluate(({ x, y, l }) => window.__lensCam.rippleAt(x, y, l), { x: cx, y: cy, l: light });
  await el.evaluate((node) => node.click());
  await recorder.advance(160);
}

export async function smoothPause(recorder, ms) {
  await recorder.advance(ms);
}

export async function scrollFullPage(
  page,
  recorder,
  { bottomPause = 180, downMs = 1300, upMs = 300, returnTop = true } = {},
) {
  const { maxScroll } = await page.evaluate(() => window.__lensCam.getScrollMetrics());
  if (maxScroll < 40) return;

  await page.evaluate(({ dest, dur }) => window.__lensCam.smoothScrollTo(dest, dur, 'sine'), {
    dest: maxScroll,
    dur: Math.max(600, downMs),
  });
  await recorder.advance(Math.max(600, downMs));
  if (bottomPause > 0) await recorder.advance(bottomPause);

  if (returnTop) {
    await page.evaluate((dur) => window.__lensCam.smoothScrollTo(0, dur, 'out'), upMs);
    await recorder.advance(upMs + 60);
  }
}
