import { createRequire } from 'node:module';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { clearCaption, setCaption, smoothPause, waitFrames, zoomIn, zoomOut } from './actor.mjs';
import { CAMERA_INIT_SCRIPT } from './camera_runtime.mjs';

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const ROOT = process.cwd();
const STAGE_URL = `file://${path.join(ROOT, 'demo', 'source_stage.html')}`;
const OUT_DIR = path.join(ROOT, 'demo-out');
const FRAMES_DIR = path.join(OUT_DIR, '.frames-source');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const TARGET_FILE = 'src/features/cart/cart_math.ts';

const TREE_PATHS = [
  { type: 'folder', label: 'src/app' },
  { type: 'file', label: 'router.tsx', path: 'src/app/router.tsx' },
  { type: 'file', label: 'navbar.tsx', path: 'src/app/navbar.tsx' },
  { type: 'folder', label: 'src/features/cart' },
  { type: 'file', label: 'cart.types.ts', path: 'src/features/cart/cart.types.ts' },
  { type: 'file', label: 'cart_math.ts', path: 'src/features/cart/cart_math.ts' },
  { type: 'file', label: 'cart_context.tsx', path: 'src/features/cart/cart_context.tsx' },
  { type: 'file', label: 'cart_drawer.tsx', path: 'src/features/cart/cart_drawer.tsx' },
  { type: 'folder', label: 'src/features/menu' },
  { type: 'file', label: 'menu_page.tsx', path: 'src/features/menu/menu_page.tsx' },
  { type: 'file', label: 'customize_modal.tsx', path: 'src/features/menu/components/customize_modal.tsx' },
  { type: 'folder', label: 'src/features/roasts' },
  { type: 'file', label: 'roasts_page.tsx', path: 'src/features/roasts/roasts_page.tsx' },
  { type: 'folder', label: 'src/features/locations' },
  { type: 'file', label: 'locations_page.tsx', path: 'src/features/locations/locations_page.tsx' },
];

async function main() {
  await rm(FRAMES_DIR, { recursive: true, force: true });
  await mkdir(FRAMES_DIR, { recursive: true });
  await mkdir(STILLS_DIR, { recursive: true });

  const entries = [];
  let targetContent = '';
  for (const item of TREE_PATHS) {
    if (item.type === 'folder') {
      entries.push(item);
      continue;
    }
    const raw = (await readFile(path.join(ROOT, item.path), 'utf8')).replace(/\r\n/g, '\n').trimEnd();
    entries.push({ ...item, lines: raw.split('\n').length });
    if (item.path === TARGET_FILE) targetContent = raw;
  }

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1'],
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript(CAMERA_INIT_SCRIPT);

  const client = await context.newCDPSession(page);
  const frames = [];
  let seq = 0, pausedAt = null, pausedTotal = 0, recording = false;

  client.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    try { await client.send('Page.screencastFrameAck', { sessionId }); } catch { return; }
    if (!recording) return;
    const rawMs = metadata?.timestamp ? metadata.timestamp * 1000 : Date.now();
    const fileName = `f-${String(++seq).padStart(5, '0')}.jpg`;
    await writeFile(path.join(FRAMES_DIR, fileName), Buffer.from(data, 'base64'));
    frames.push({ fileName, tMs: rawMs - pausedTotal });
  });

  const startCast = async () => {
    recording = true;
    await client.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  };
  const snapStill = async (name) => {
    pausedAt = Date.now();
    recording = false;
    await client.send('Page.stopScreencast');
    await waitFrames(page, 2);
    await page.screenshot({ path: path.join(STILLS_DIR, `${name}.png`) });
    pausedTotal += Date.now() - pausedAt;
    pausedAt = null;
    await startCast();
  };

  await page.goto(STAGE_URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate((list) => {
    window.__lensCam.init();
    window.__lensCam.moveCursor(960, 520, 0);
    window.__sourceStage.loadTree(list);
  }, entries);
  await waitFrames(page, 3);
  await startCast();

  // Beat 1: Zoom into standalone source explorer, trigger top-to-bottom reveal
  await setCaption(page, '01 SOURCE TREE', 'Zooming into Kroma Coffee repository structure');
  await zoomIn(page, '#explorer-shell', 1.28, 560, 0.44);
  await page.evaluate(() => window.__sourceStage.revealTree());
  await smoothPause(2000);
  await snapStill('src-01-tree-reveal');

  // Beat 2: Dramatic left-anchored zoom (2.4x) onto cart_math.ts
  await setCaption(page, '02 FILE FOCUS', `Zooming in on ${TARGET_FILE}`);
  await page.evaluate((p) => window.__sourceStage.highlightFile(p), TARGET_FILE);
  const pt = await zoomIn(page, `[data-source-file="${TARGET_FILE}"]`, 2.4, 580, 0.48, 'left');
  await smoothPause(600);
  await snapStill('src-02-file-zoom');

  // Beat 3: Light ripple click -> slide horizontally into code editor
  await page.evaluate(({ x, y }) => window.__lensCam.rippleAt(x, y, true), pt);
  await setCaption(page, '03 CINEMATIC SLIDE', 'Sliding into live top-to-bottom code playback');
  await page.evaluate(({ p, c }) => window.__sourceStage.slideToCode(p, c), { p: TARGET_FILE, c: targetContent });
  await smoothPause(150);
  await zoomOut(page, 480);
  await smoothPause(300);

  // Beat 4: Frame editor tightly and type real source code cinematically top-to-bottom
  await setCaption(page, '04 SOURCE CODE', `Typing ${TARGET_FILE} live from top to bottom`);
  await zoomIn(page, '#explorer-shell', 1.22, 500, 0.46);
  const typingPromise = page.evaluate(() => window.__sourceStage.playTyping(2, 18));
  await smoothPause(2800);
  await snapStill('src-03-typing-mid');
  await typingPromise;
  await setCaption(page, '04 COMPLETE', `${TARGET_FILE} rendered cleanly at 100%`);
  await smoothPause(1300);
  await snapStill('src-04-typing-done');

  await zoomOut(page, 500);
  await clearCaption(page);
  await smoothPause(600);

  recording = false;
  await client.send('Page.stopScreencast');
  await browser.close();

  const lines = [];
  for (let i = 0; i < frames.length; i += 1) {
    const dur = Math.max(0.016, Math.min(frames[i + 1] ? (frames[i + 1].tMs - frames[i].tMs) / 1000 : 0.6, 3.0));
    lines.push(`file '${frames[i].fileName}'`, `duration ${dur.toFixed(4)}`);
  }
  lines.push(`file '${frames[frames.length - 1].fileName}'`);
  await writeFile(path.join(FRAMES_DIR, 'concat.txt'), `${lines.join('\n')}\n`, 'utf8');
  console.log(`[OK] Clip 2 captured: ${frames.length} frames`);
}

main().catch((err) => { console.error('[x] Clip 2 failed:', err); process.exit(1); });
