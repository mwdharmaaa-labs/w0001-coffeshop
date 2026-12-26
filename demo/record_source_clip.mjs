import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  clearCaption,
  clickWithRipple,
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
const PROFILE = process.env.PROFILE || 'landscape';
const IS_LONG = PROFILE === 'landscape';
const VIEW_W = Number(process.env.VIEW_W || (IS_LONG ? 1920 : 1080));
const VIEW_H = Number(process.env.VIEW_H || (IS_LONG ? 1080 : 1440));
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 30);

const ALL_SPECS = [
  {
    path: 'src/app/router.tsx',
    startLine: 9,
    endLine: 24,
    viewStartLine: 1,
    viewEndLine: 24,
  },
  {
    path: 'src/features/cart/cart_math.ts',
    startLine: 21,
    endLine: 29,
    viewStartLine: 1,
    viewEndLine: 33,
  },
  {
    path: 'src/features/cart/cart_context.tsx',
    startLine: 73,
    endLine: 84,
    viewStartLine: 66,
    viewEndLine: 92,
  },
  {
    path: 'src/features/menu/components/customize_modal.tsx',
    startLine: 38,
    endLine: 48,
    viewStartLine: 32,
    viewEndLine: 52,
  },
  {
    path: 'src/features/cart/cart_drawer.tsx',
    startLine: 9,
    endLine: 19,
    viewStartLine: 8,
    viewEndLine: 30,
  },
  {
    path: 'src/features/cart/components/cart_summary.tsx',
    startLine: 28,
    endLine: 44,
    viewStartLine: 20,
    viewEndLine: 55,
  },
  {
    path: 'src/features/locations/components/reservation_card.tsx',
    startLine: 35,
    endLine: 48,
    viewStartLine: 28,
    viewEndLine: 52,
  },
  {
    path: 'src/features/home/components/home_newsletter.tsx',
    startLine: 14,
    endLine: 24,
    viewStartLine: 9,
    viewEndLine: 32,
  },
];

// 8 crucial modules for >=3 min landscape (yt/devto); 4 core modules for >=1 min portrait (ig/tiktok).
const EXCERPT_SPECS = IS_LONG ? ALL_SPECS : ALL_SPECS.slice(0, 4);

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
  const context = await browser.newContext({
    viewport: { width: VIEW_W, height: VIEW_H },
    deviceScaleFactor: 1,
  });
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
    quality: 92,
  });

  await page.goto(STAGE_URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate(
    ({ items, isLong }) => {
      window.__lensCam.init();
      window.__lensCam.setRestPose({ rigScale: 1, rx: 0, ry: 0, rz: 0, rigX: 0, rigY: 0, screenScale: 1, tx: 0, ty: 0 }, true);
      window.__sourceStage.loadExcerpts(items);
      window.__sourceStage.openExcerpt(items[0], 0);
      // [image4]: open ALREADY deep macro-zoomed directly onto router.tsx TSX for a razor-sharp match-cut
      window.__lensCam.snapToElement(
        `[data-source-file="${items[0].path}"]`,
        isLong ? 5.2 : 4.0,
        isLong ? 0.5 : 0.5,
        isLong ? 'left' : 'center',
      );
    },
    { items: excerpts, isLong: IS_LONG },
  );
  await waitFrames(page, 4);

  // Hold briefly on [image4] (router.tsx TSX), then zoom OUT to reveal full Explorer + source code
  await smoothPause(recorder, IS_LONG ? 900 : 500);
  await recorder.saveStill('src-00-transition-router-name');
  await zoomOut(page, recorder, IS_LONG ? 1050 : 620);
  await smoothPause(recorder, IS_LONG ? 750 : 400);
  await recorder.saveStill('src-01-typeshi-overview');

  for (let i = 0; i < excerpts.length; i += 1) {
    const item = excerpts[i];

    // 1. Zoom in deep onto the filename in Explorer + ripple click (skip zoom-in on i=0 since we already match-cut there)
    if (i > 0) {
      await zoomIn(
        page,
        recorder,
        `[data-source-file="${item.path}"]`,
        IS_LONG ? 4.6 : 3.6,
        IS_LONG ? 720 : 460,
        IS_LONG ? 0.44 : 0.25,
        IS_LONG ? 'left' : 'center',
      );
      await clickWithRipple(page, recorder, `[data-source-file="${item.path}"]`, IS_LONG ? 'left' : 'center', true);
      await page.evaluate((ex) => window.__sourceStage.openExcerpt(ex, 0), item);

      // 2. Zoom out so everything (Explorer + full code frame) is clearly visible
      await zoomOut(page, recorder, IS_LONG ? 760 : 480);
      await smoothPause(recorder, IS_LONG ? 650 : 380);
    }

    // 3. Zoom in to typing scale [image3] with live caret-follow keeping active typed letter dead-center
    const followScale = IS_LONG ? 2.15 : 1.85;
    const typingMs = IS_LONG ? 11400 : 4800;
    const holdMs = IS_LONG ? 2200 : 1000;
    await page.evaluate(({ dur, fs }) => window.__sourceStage.startTyping(dur, fs), {
      dur: typingMs,
      fs: followScale,
    });
    await smoothPause(recorder, typingMs * 0.45);
    if (i === 0) await recorder.saveStill('src-02-router-zoom');
    if (i === 1) await recorder.saveStill('src-03-pricing-zoom');
    if (i === 2) await recorder.saveStill('src-04-promo-zoom');
    await smoothPause(recorder, typingMs * 0.55 + holdMs);

    await zoomOut(page, recorder, IS_LONG ? 780 : 480);
    await smoothPause(recorder, IS_LONG ? 650 : 360);
  }

  await clearCaption(page);
  await smoothPause(recorder, IS_LONG ? 1400 : 700);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Clip 2 (${PROFILE} ${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps), ${s.stillCount} stills`);
}

main().catch((err) => { console.error('[x] Clip 2 failed:', err); process.exit(1); });
