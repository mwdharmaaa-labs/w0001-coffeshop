import { createRequire } from 'node:module';
import path from 'node:path';
import { createFrameRecorder, VIRTUAL_CLOCK_INIT_SCRIPT } from './virtual_clock.mjs';

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const ROOT = process.cwd();
const OUTRO_URL = `file://${path.join(ROOT, 'demo', 'outro_qr.html')}`;
const OUT_DIR =
  process.env.OUT_DIR ||
  path.resolve(ROOT, '../../../mlabpublications', path.basename(ROOT), 'yt');
const FRAMES_DIR = path.join(OUT_DIR, '.frames-outro');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const VIEW_W = Number(process.env.VIEW_W || 1920);
const VIEW_H = Number(process.env.VIEW_H || 1080);
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 30);
const HOLD_MS = Number(process.env.OUTRO_MS || 4500);

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  const context = await browser.newContext({
    viewport: { width: VIEW_W, height: VIEW_H },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.addInitScript(VIRTUAL_CLOCK_INIT_SCRIPT);

  const client = await context.newCDPSession(page);
  const recorder = await createFrameRecorder({
    page,
    client,
    framesDir: FRAMES_DIR,
    stillsDir: STILLS_DIR,
    fps: VIDEO_FPS,
    quality: 98,
  });

  await page.goto(OUTRO_URL, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready.then(() => true));

  // Subtle fade-in then long crisp hold so viewers can scan easily
  await page.evaluate(() => {
    const card = document.getElementById('qr-card');
    card.style.opacity = '0';
    card.style.transform = 'scale(0.95)';
    window.__outroStart = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - window.__outroStart) / 480);
      const e = 1 - Math.pow(1 - p, 3);
      card.style.opacity = e.toFixed(3);
      card.style.transform = `scale(${(0.95 + 0.05 * e).toFixed(4)})`;
      if (p < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  });

  await recorder.advance(600);
  await recorder.saveStill('outro-qr-card');
  await recorder.advance(HOLD_MS);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Outro QR (${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps)`);
}

main().catch((err) => { console.error('[x] Outro QR failed:', err); process.exit(1); });
