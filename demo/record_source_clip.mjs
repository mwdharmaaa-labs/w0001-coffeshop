import { createRequire } from 'node:module';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { clearCaption, setCaption, smoothPause, waitFrames, zoomIn, zoomOut } from './actor.mjs';
import { CAMERA_INIT_SCRIPT } from './camera_runtime.mjs';

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const ROOT = process.cwd();
const STAGE_URL = `file://${path.join(ROOT, 'demo', 'source_stage.html')}`;
const OUT_DIR =
  process.env.OUT_DIR ||
  path.resolve(ROOT, '../../../mlabpublications', path.basename(ROOT), 'yt');
const FRAMES_DIR = path.join(OUT_DIR, '.frames-source');

// Curated crucial excerpts rendered inside their real surrounding skeleton context.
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
  await rm(FRAMES_DIR, { recursive: true, force: true });
  await mkdir(FRAMES_DIR, { recursive: true });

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
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=2'],
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.addInitScript(CAMERA_INIT_SCRIPT);

  const client = await context.newCDPSession(page);
  const frames = [];
  const stillMarks = [];
  let seq = 0;
  let firstTs = null;
  let recording = false;

  const markStill = (name) => {
    const last = frames[frames.length - 1];
    stillMarks.push({
      name,
      sec: last && firstTs !== null ? Number((last.tMs - firstTs) / 1000).toFixed(3) : '0.500',
      file: last ? last.fileName : null,
    });
  };

  client.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    try { await client.send('Page.screencastFrameAck', { sessionId }); } catch { return; }
    if (!recording) return;
    const tMs = metadata?.timestamp ? metadata.timestamp * 1000 : performance.now();
    if (firstTs === null) firstTs = tMs;
    const fileName = `f-${String(++seq).padStart(5, '0')}.png`;
    await writeFile(path.join(FRAMES_DIR, fileName), Buffer.from(data, 'base64'));
    frames.push({ fileName, tMs });
  });

  await page.goto(STAGE_URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate((items) => {
    window.__lensCam.init();
    window.__lensCam.setRestPose({ rigScale: 1.24, rx: 11.2, ry: -2.4, rigY: -6 }, true);
    window.__lensCam.moveCursor(960, 560, 0);
    window.__sourceStage.loadExcerpts(items);
  }, excerpts);
  await waitFrames(page, 4);

  recording = true;
  await client.send('Page.startScreencast', {
    format: 'png',
    maxWidth: 1920,
    maxHeight: 1080,
    everyNthFrame: 1,
  });

  // Hero low-angle overview with staggered card reveal
  await setCaption(page, 'CORE HIGHLIGHTS', 'Focusing only on the 3 crucial modules that power Kroma Coffee');
  await page.evaluate(() => window.__sourceStage.revealCards());
  await smoothPause(1900);
  markStill('src-01-curated-overview');

  // Cycle through each crucial excerpt smoothly
  for (let i = 0; i < excerpts.length; i += 1) {
    const item = excerpts[i];
    await setCaption(page, `0${i + 1} ${item.role}`, `${item.path} (lines ${item.startLine}-${item.endLine})`);
    await page.evaluate((p) => window.__sourceStage.highlightFile(p), item.path);
    const pt = await zoomIn(page, `[data-source-file="${item.path}"]`, 1.18, 660, 0.48, 'center');
    await smoothPause(380);
    await page.evaluate(({ x, y }) => window.__lensCam.rippleAt(x, y, true), pt);
    if (i === 0) markStill('src-02-excerpt-focus');

    await page.evaluate((ex) => window.__sourceStage.openExcerpt(ex), item);
    await smoothPause(260);
    await zoomOut(page, 620);
    await smoothPause(240);

    await page.evaluate(() => window.__sourceStage.playTyping(2100));
    await smoothPause(1150);
    if (i === 0) markStill('src-03-pricing-code');
    if (i === 1) markStill('src-04-promo-code');
    if (i === 2) markStill('src-05-router-code');

    if (i < excerpts.length - 1) {
      await page.evaluate(() => window.__sourceStage.showOverview());
      await smoothPause(680);
    }
  }

  await clearCaption(page);
  await page.evaluate(() => window.__lensCam.tiltHero({ rigScale: 1.26, rx: 12.0, ry: -2.8, rigY: -6 }, 760));
  await smoothPause(1000);

  recording = false;
  await client.send('Page.stopScreencast');
  await browser.close();

  const lines = [];
  for (let i = 0; i < frames.length; i += 1) {
    const rawDur = frames[i + 1] ? (frames[i + 1].tMs - frames[i].tMs) / 1000 : 0.25;
    const dur = Math.max(0.016, Math.min(rawDur, 1.5));
    lines.push(`file '${frames[i].fileName}'`, `duration ${dur.toFixed(5)}`);
  }
  lines.push(`file '${frames[frames.length - 1].fileName}'`);
  await writeFile(path.join(FRAMES_DIR, 'concat.txt'), `${lines.join('\n')}\n`, 'utf8');
  await writeFile(path.join(FRAMES_DIR, 'stills.json'), JSON.stringify(stillMarks, null, 2), 'utf8');
  console.log(`[OK] Clip 2 captured: ${frames.length} frames, ${stillMarks.length} still marks`);
}

main().catch((err) => { console.error('[x] Clip 2 failed:', err); process.exit(1); });
