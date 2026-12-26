import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  clearCaption,
  clickWithRipple,
  setCaption,
  smoothPause,
  waitFrames,
  zoomIn,
  zoomOut,
} from './actor.mjs';
import { CAMERA_INIT_SCRIPT } from './camera_runtime.mjs';
import { createFrameRecorder, VIRTUAL_CLOCK_INIT_SCRIPT } from './virtual_clock.mjs';

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const ROOT = process.cwd();
const STAGE_URL = `file://${path.join(ROOT, 'demo', 'source_stage.html')}`;
const OUT_DIR =
  process.env.OUT_DIR ||
  path.resolve(ROOT, '../../../mlabpublications', path.basename(ROOT), 'yt');
const FRAMES_DIR = path.join(OUT_DIR, '.frames-source');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 60);

// Curated crucial excerpts rendered in the Typeshi Typing Studio UI.
const EXCERPT_SPECS = [
  {
    path: 'src/features/cart/cart_math.ts',
    role: 'PRICING ENGINE',
    startLine: 21,
    endLine: 29,
    viewStartLine: 1,
    viewEndLine: 33,
    summary: 'Live subtotal, promo discount, tax, and item count calculation',
  },
  {
    path: 'src/features/cart/cart_context.tsx',
    role: 'PROMO & STATE',
    startLine: 73,
    endLine: 84,
    viewStartLine: 66,
    viewEndLine: 92,
    summary: 'Promo normalization, validation, and user feedback state',
  },
  {
    path: 'src/app/router.tsx',
    role: 'ROUTE MAP',
    startLine: 9,
    endLine: 24,
    viewStartLine: 1,
    viewEndLine: 24,
    summary: 'Five-page client router wrapped in the shared AppShell',
  },
];

async function main() {
  const excerpts = [];
  for (const spec of EXCERPT_SPECS) {
    const rawLines = (await readFile(path.join(ROOT, spec.path), 'utf8')).replace(/\r\n/g, '\n').split('\n');
    const viewEnd = Math.min(rawLines.length, spec.viewEndLine ?? rawLines.length);
    const viewStart = Math.max(1, spec.viewStartLine ?? 1);
    const viewLines = rawLines.slice(viewStart - 1, viewEnd);
    excerpts.push({ ...spec, viewStartLine: viewStart, totalLines: rawLines.length, viewLines });
  }

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript(VIRTUAL_CLOCK_INIT_SCRIPT);
  await page.addInitScript(CAMERA_INIT_SCRIPT);

  const client = await context.newCDPSession(page);
  const recorder = await createFrameRecorder({
    page,
    client,
    framesDir: FRAMES_DIR,
    stillsDir: STILLS_DIR,
    fps: VIDEO_FPS,
    quality: 96,
  });

  await page.goto(STAGE_URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate((items) => {
    window.__lensCam.init();
    window.__lensCam.setRestPose({ rigScale: 1, rx: 0, ry: 0, rz: 0, rigX: 0, rigY: 0, screenScale: 1, tx: 0, ty: 0 }, true);
    window.__lensCam.moveCursor(960, 540, 0);
    window.__sourceStage.loadExcerpts(items);
    window.__sourceStage.openExcerpt(items[0], 0);
  }, excerpts);
  await waitFrames(page, 4);

  // Full Typeshi workspace landing shot
  await setCaption(page, 'SOURCE REVIEW', 'Typeshi studio walkthrough of the 3 crucial modules');
  await smoothPause(recorder, 750);
  await recorder.saveStill('src-01-typeshi-overview');

  for (let i = 0; i < excerpts.length; i += 1) {
    const item = excerpts[i];
    const focusSel = `[data-line-num="${Math.floor((item.startLine + item.endLine) / 2)}"]`;

    // Zoom in on Explorer item and click to open (same concept as web nav loop)
    if (i > 0) {
      await setCaption(page, `0${i + 1} ${item.role}`, `Opening ${item.path}`);
      await zoomIn(page, recorder, `[data-source-file="${item.path}"]`, 1.75, 480, 0.34, 'left');
      await clickWithRipple(page, recorder, `[data-source-file="${item.path}"]`, 'left', true);
      await page.evaluate((ex) => window.__sourceStage.openExcerpt(ex, 0), item);
      await zoomOut(page, recorder, 460);
      await smoothPause(recorder, 220);
    }

    // Smooth flat zoom-in directly onto the crucial highlighted block while typing
    await setCaption(page, `0${i + 1} ${item.role}`, `${item.path} (lines ${item.startLine}-${item.endLine})`);
    await zoomIn(page, recorder, focusSel, 1.52, 540, 0.52, 'center');
    await page.evaluate(() => window.__sourceStage.startTyping(1550));
    await smoothPause(recorder, 1850);

    if (i === 0) await recorder.saveStill('src-02-pricing-zoom');
    if (i === 1) await recorder.saveStill('src-03-promo-zoom');
    if (i === 2) await recorder.saveStill('src-04-router-zoom');

    // Smooth zoom-out back to full Typeshi workspace
    await zoomOut(page, recorder, 520);
    await smoothPause(recorder, 300);
  }

  await clearCaption(page);
  await smoothPause(recorder, 550);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Clip 2 captured: ${s.frameCount} locked ${VIDEO_FPS}fps frames (${s.durationSec.toFixed(2)}s), ${s.stillCount} PNG stills`);
}

main().catch((err) => { console.error('[x] Clip 2 failed:', err); process.exit(1); });
