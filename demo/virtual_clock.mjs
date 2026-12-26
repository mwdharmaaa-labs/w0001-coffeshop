import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const VIRTUAL_CLOCK_INIT_SCRIPT = () => {
  if (window.__vclock) return;

  let virtualNow = 1000;
  const epochBase = Date.now() - virtualNow;
  let nextRafId = 1;
  let rafQueue = new Map();

  const origPerfNow = performance.now.bind(performance);
  const origDateNow = Date.now.bind(Date);
  const origRaf = window.requestAnimationFrame.bind(window);
  const origCancelRaf = window.cancelAnimationFrame.bind(window);

  Object.defineProperty(performance, 'now', {
    configurable: true,
    value: () => virtualNow,
  });
  Object.defineProperty(Date, 'now', {
    configurable: true,
    value: () => Math.floor(epochBase + virtualNow),
  });

  window.requestAnimationFrame = (cb) => {
    const id = nextRafId++;
    rafQueue.set(id, cb);
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    rafQueue.delete(id);
  };

  window.__vclock = {
    now: () => virtualNow,
    step(dtMs) {
      virtualNow += dtMs;
      const batch = Array.from(rafQueue.entries());
      rafQueue = new Map();
      for (const [, cb] of batch) {
        try {
          cb(virtualNow);
        } catch (err) {
          console.error('[vclock] rAF error:', err);
        }
      }
      return virtualNow;
    },
    async waitPaint() {
      await new Promise((resolve) => origRaf(() => resolve()));
    },
    restore() {
      Object.defineProperty(performance, 'now', { configurable: true, value: origPerfNow });
      Object.defineProperty(Date, 'now', { configurable: true, value: origDateNow });
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCancelRaf;
    },
  };
};

export async function createFrameRecorder({ page, client, framesDir, stillsDir, fps = 60, quality = 95 }) {
  await rm(framesDir, { recursive: true, force: true });
  await mkdir(framesDir, { recursive: true });
  await mkdir(stillsDir, { recursive: true });

  const frameMs = 1000 / fps;
  let frameCount = 0;
  let stillCount = 0;

  const captureFrame = async () => {
    const { data } = await client.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality,
      optimizeForSpeed: true,
    });
    const fileName = `f-${String(++frameCount).padStart(5, '0')}.jpg`;
    await writeFile(path.join(framesDir, fileName), Buffer.from(data, 'base64'));
  };

  const advance = async (durationMs, onTick) => {
    const steps = Math.max(1, Math.round(durationMs / frameMs));
    for (let i = 0; i < steps; i += 1) {
      await page.evaluate(
        ({ dt }) => window.__vclock.step(dt),
        { dt: frameMs },
      );
      if (onTick) {
        await onTick(i, steps);
      }
      await captureFrame();
    }
  };

  const saveStill = async (name) => {
    const { data } = await client.send('Page.captureScreenshot', {
      format: 'png',
    });
    await writeFile(path.join(stillsDir, `${name}.png`), Buffer.from(data, 'base64'));
    stillCount += 1;
  };

  return {
    fps,
    frameMs,
    advance,
    saveStill,
    stats: () => ({ frameCount, stillCount, durationSec: frameCount / fps }),
  };
}
