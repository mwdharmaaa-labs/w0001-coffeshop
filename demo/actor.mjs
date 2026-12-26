// Choreography helpers for smooth 60fps low-angle camera motion and ripple clicks.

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
  durationMs = 700,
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
  await wait(durationMs + 90);
  await waitFrames(page, 2);
  return point;
}

export async function zoomOut(page, durationMs = 640) {
  await page.evaluate((dur) => window.__lensCam.resetCamera(dur), durationMs);
  await wait(durationMs + 80);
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
      ? box.x + Math.min(200, box.width * 0.18)
      : box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.evaluate(({ x, y }) => window.__lensCam.moveCursor(x, y, 220), { x: cx, y: cy });
  await wait(160);
  await page.evaluate(({ x, y }) => window.__lensCam.rippleAt(x, y), { x: cx, y: cy });
  await el.evaluate((node) => node.click());
  await waitFrames(page, 3);
}

export async function smoothPause(ms) {
  await wait(ms);
}

export async function scrollFullPage(page, { stepPause = 380, downMs = 1200, upMs = 700, returnTop = true } = {}) {
  const { maxScroll } = await page.evaluate(() => window.__lensCam.getScrollMetrics());
  if (maxScroll < 40) return;

  // Step through midpoints so long pages show every band clearly.
  const stops = maxScroll > 900 ? [Math.round(maxScroll * 0.5), maxScroll] : [maxScroll];
  let prev = 0;
  for (const y of stops) {
    const legMs = Math.round(downMs * ((y - prev) / maxScroll));
    await page.evaluate(({ dest, dur }) => window.__lensCam.smoothScrollTo(dest, dur), {
      dest: y,
      dur: Math.max(550, legMs),
    });
    await waitFrames(page, 2);
    await wait(stepPause);
    prev = y;
  }

  if (returnTop) {
    await page.evaluate((dur) => window.__lensCam.smoothScrollTo(0, dur), upMs);
    await waitFrames(page, 2);
    await wait(240);
  }
}
