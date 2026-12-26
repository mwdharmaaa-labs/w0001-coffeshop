import { createRequire } from 'node:module';
import { mkdir, rm, writeFile } from 'node:fs/promises';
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

const require = createRequire('/work/package.json');
const { chromium } = require('playwright');

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:4173';
const OUT_DIR = path.resolve(process.cwd(), 'demo-out');
const FRAMES_DIR = path.join(OUT_DIR, '.frames-web');

async function cinematicNavLoop(page, navId, tag, caption, onZoomMark) {
  await page.evaluate(() => window.__lensCam.scrollToTop());
  await waitFrames(page, 2);
  const selector = `[data-nav-target="${navId}"]`;
  await setCaption(page, tag, caption);
  await zoomIn(page, selector, 2.35, 680, 0.22, 'center');
  await smoothPause(240);
  if (onZoomMark) onZoomMark();
  await clickWithRipple(page, selector);
  await smoothPause(140);
  await zoomOut(page, 620);
}

async function main() {
  await rm(FRAMES_DIR, { recursive: true, force: true });
  await mkdir(FRAMES_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1'],
  });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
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
    stillMarks.push({ name, sec: last && firstTs !== null ? Number((last.tMs - firstTs) / 1000).toFixed(3) : '0.500' });
  };

  client.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    try { await client.send('Page.screencastFrameAck', { sessionId }); } catch { return; }
    if (!recording) return;
    const tMs = metadata?.timestamp ? metadata.timestamp * 1000 : performance.now();
    if (firstTs === null) firstTs = tMs;
    const fileName = `f-${String(++seq).padStart(5, '0')}.jpg`;
    await writeFile(path.join(FRAMES_DIR, fileName), Buffer.from(data, 'base64'));
    frames.push({ fileName, tMs });
  });

  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator('[data-page="home"]').waitFor({ state: 'visible' });
  await page.evaluate(() => {
    window.__lensCam.init();
    window.__lensCam.moveCursor(960, 520, 0);
  });
  await waitFrames(page, 4);

  recording = true;
  await client.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 92,
    maxWidth: 1920,
    maxHeight: 1080,
    everyNthFrame: 1,
  });

  // Hero low-angle landing shot
  await setCaption(page, '01 HOME', 'Kroma Coffee specialty roastery and cafe');
  await smoothPause(1900);
  markStill('web-01-home');

  // Menu navigation
  await cinematicNavLoop(page, 'menu', '02 MENU', 'Smooth push-in on Menu tab, click, and glide back', () => {
    markStill('web-02a-zoom-menu');
  });
  await page.locator('[data-page="menu"]').waitFor({ state: 'visible' });
  await smoothPause(1100);
  markStill('web-02-menu');

  // Customize drink flow
  await setCaption(page, '03 CUSTOMIZE', 'Focusing on Obsidian Flat White customize control');
  await page.locator('[data-testid="customize-obsidian-flat-white"]').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await waitFrames(page, 2);
  await zoomIn(page, '[data-testid="customize-obsidian-flat-white"]', 1.95, 650, 0.5);
  await clickWithRipple(page, '[data-testid="customize-obsidian-flat-white"]');
  await zoomOut(page, 560);
  await page.locator('[data-testid="customize-modal"]').waitFor({ state: 'visible' });
  await clickWithRipple(page, '[data-testid="size-large"]');
  await clickWithRipple(page, '[data-testid="extra-shot-checkbox"]');
  await setCaption(page, '03 CUSTOMIZE', 'Large 16 oz plus extra ristretto shot updates live total');
  await smoothPause(1050);
  markStill('web-03-customize');
  await clickWithRipple(page, '[data-testid="confirm-customize-btn"]');
  await smoothPause(500);

  // Cart & promo flow
  await cinematicNavLoop(page, 'cart', '04 CART', 'Open order drawer with updated item badge');
  await page.locator('[data-testid="cart-drawer"]').waitFor({ state: 'visible' });
  await page.locator('[data-testid="promo-input"]').fill('KROMA10');
  await clickWithRipple(page, '[data-testid="apply-promo-btn"]');
  await setCaption(page, '04 PROMO', 'KROMA10 applies 10% discount with live tax recalculation');
  await smoothPause(1150);
  markStill('web-04-cart-promo');

  await clickWithRipple(page, '[data-testid="proceed-checkout-btn"]');
  await page.locator('[data-testid="checkout-name-input"]').fill('Alex Rivera');
  await clickWithRipple(page, '[data-testid="confirm-order-btn"]');
  await page.locator('[data-testid="order-receipt"]').waitFor({ state: 'visible' });
  await setCaption(page, '05 CHECKOUT', 'Order confirmed with unique receipt ID');
  await smoothPause(1250);
  markStill('web-05-receipt');
  await page.getByRole('button', { name: 'Continue browsing' }).evaluate((el) => el.click());
  await smoothPause(380);

  // Roasts tab
  await cinematicNavLoop(page, 'roasts', '06 ROASTS', 'Single-origin whole bean roasts catalog');
  await page.locator('[data-page="roasts"]').waitFor({ state: 'visible' });
  await smoothPause(1100);
  markStill('web-06-roasts');

  // Locations tab + quick reservation
  await cinematicNavLoop(page, 'locations', '07 LOCATIONS', 'Reserve a cafe table across flagship spaces');
  await page.locator('[data-page="locations"]').waitFor({ state: 'visible' });
  await page.locator('[data-testid="reserve-name-input"]').fill('Samira Chen');
  await clickWithRipple(page, '[data-testid="reserve-submit-btn"]');
  await page.locator('[data-testid="reservation-confirmed"]').waitFor({ state: 'visible' });
  await smoothPause(1050);
  markStill('web-07-locations');

  // About tab + closing hero tilt
  await cinematicNavLoop(page, 'about', '08 ABOUT', 'Closing the tour with the studio story');
  await page.locator('[data-page="about"]').waitFor({ state: 'visible' });
  await clearCaption(page);
  await page.evaluate(() => window.__lensCam.tiltHero({ rigScale: 0.84, rx: 12.2, ry: 2.2, rigY: -10 }, 760));
  await smoothPause(1100);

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
  console.log(`[OK] Clip 1 captured: ${frames.length} frames, ${stillMarks.length} still marks`);
}

main().catch((err) => { console.error('[x] Clip 1 failed:', err); process.exit(1); });
