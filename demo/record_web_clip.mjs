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
const STILLS_DIR = path.join(OUT_DIR, 'stills');

async function dramaticNavLoop(page, navId, tag, caption, stillZoomName) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await waitFrames(page, 2);
  const selector = `[data-nav-target="${navId}"]`;
  await setCaption(page, tag, caption);
  await zoomIn(page, selector, 2.8, 520, 0.14, 'center');
  await smoothPause(260);
  if (stillZoomName) {
    await page._snapStill(stillZoomName);
  }
  await clickWithRipple(page, selector);
  await smoothPause(110);
  await zoomOut(page, 420);
}

async function main() {
  await rm(FRAMES_DIR, { recursive: true, force: true });
  await mkdir(FRAMES_DIR, { recursive: true });
  await mkdir(STILLS_DIR, { recursive: true });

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
  page._snapStill = snapStill;

  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator('[data-page="home"]').waitFor({ state: 'visible' });
  await page.evaluate(() => { window.__lensCam.init(); window.__lensCam.moveCursor(960, 520, 0); });
  await waitFrames(page, 3);
  await startCast();

  // Home landing
  await setCaption(page, '01 HOME', 'Kroma Coffee specialty roastery and cafe');
  await smoothPause(1600);
  await snapStill('web-01-home');

  // Dramatic 2.8x zoom into Menu tab -> click -> immediate zoom out
  await dramaticNavLoop(page, 'menu', '02 MENU', 'Dramatic zoom on Menu tab, click, and snap back out', 'web-02a-zoom-menu');
  await page.locator('[data-page="menu"]').waitFor({ state: 'visible' });
  await smoothPause(1000);
  await snapStill('web-02-menu');

  // Customize drink flow
  await setCaption(page, '03 CUSTOMIZE', 'Zooming in on Obsidian Flat White customize control');
  await zoomIn(page, '[data-testid="customize-obsidian-flat-white"]', 2.25, 480, 0.52);
  await clickWithRipple(page, '[data-testid="customize-obsidian-flat-white"]');
  await zoomOut(page, 360);
  await page.locator('[data-testid="customize-modal"]').waitFor({ state: 'visible' });
  await clickWithRipple(page, '[data-testid="size-large"]');
  await clickWithRipple(page, '[data-testid="extra-shot-checkbox"]');
  await setCaption(page, '03 CUSTOMIZE', 'Large 16 oz plus extra ristretto shot updates live total');
  await smoothPause(900);
  await snapStill('web-03-customize');
  await clickWithRipple(page, '[data-testid="confirm-customize-btn"]');
  await smoothPause(500);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await waitFrames(page, 3);

  // Dramatic 2.8x zoom into Cart button -> click -> open drawer -> promo KROMA10 -> receipt
  await dramaticNavLoop(page, 'cart', '04 CART', 'Zoom in on Cart badge (1 item) and open order drawer');
  await page.locator('[data-testid="cart-drawer"]').waitFor({ state: 'visible' });
  await page.locator('[data-testid="promo-input"]').fill('KROMA10');
  await clickWithRipple(page, '[data-testid="apply-promo-btn"]');
  await setCaption(page, '04 PROMO', 'KROMA10 applies 10% discount with live tax recalculation');
  await smoothPause(1100);
  await snapStill('web-04-cart-promo');

  await page.locator('[data-testid="proceed-checkout-btn"]').click();
  await page.locator('[data-testid="checkout-name-input"]').fill('Alex Rivera');
  await clickWithRipple(page, '[data-testid="confirm-order-btn"]');
  await page.locator('[data-testid="order-receipt"]').waitFor({ state: 'visible' });
  await setCaption(page, '05 CHECKOUT', 'Real order confirmed with unique receipt ID');
  await smoothPause(1300);
  await snapStill('web-05-receipt');
  await page.getByRole('button', { name: 'Continue browsing' }).click();
  await smoothPause(300);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await waitFrames(page, 2);

  // Dramatic 2.8x zoom into Roasts tab
  await dramaticNavLoop(page, 'roasts', '06 ROASTS', 'Zoom in on Roasts tab for single-origin whole beans');
  await page.locator('[data-page="roasts"]').waitFor({ state: 'visible' });
  await smoothPause(1000);
  await snapStill('web-06-roasts');

  // Dramatic 2.8x zoom into Locations tab + quick reservation
  await dramaticNavLoop(page, 'locations', '07 LOCATIONS', 'Zoom in on Locations tab and reserve a cafe table');
  await page.locator('[data-page="locations"]').waitFor({ state: 'visible' });
  await page.locator('[data-testid="reserve-name-input"]').fill('Samira Chen');
  await clickWithRipple(page, '[data-testid="reserve-submit-btn"]');
  await page.locator('[data-testid="reservation-confirmed"]').waitFor({ state: 'visible' });
  await smoothPause(1000);
  await snapStill('web-07-locations');

  // Dramatic 2.8x zoom into About tab
  await dramaticNavLoop(page, 'about', '08 ABOUT', 'Zoom in on About tab to finish the site review');
  await page.locator('[data-page="about"]').waitFor({ state: 'visible' });
  await smoothPause(1100);
  await clearCaption(page);
  await smoothPause(500);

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
  console.log(`[OK] Clip 1 captured: ${frames.length} frames`);
}

main().catch((err) => { console.error('[x] Clip 1 failed:', err); process.exit(1); });
