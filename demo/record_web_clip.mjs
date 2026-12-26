import { createRequire } from 'node:module';
import path from 'node:path';
import {
  clearCaption,
  clickWithRipple,
  scrollFullPage,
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

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:4173';
const OUT_DIR =
  process.env.OUT_DIR ||
  path.resolve(process.cwd(), '../../../mlabpublications', path.basename(process.cwd()), 'yt');
const FRAMES_DIR = path.join(OUT_DIR, '.frames-web');
const STILLS_DIR = path.join(OUT_DIR, 'stills');
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 60);

async function cinematicNavLoop(page, recorder, navId, tag, caption, onZoomMark) {
  const selector = `[data-nav-target="${navId}"]`;
  await setCaption(page, tag, caption);
  await page.evaluate(() => window.__lensCam.smoothScrollTo(0, 420, 'out'));
  await zoomIn(page, recorder, selector, 2.25, 520, 0.22, 'center');
  if (onZoomMark) await onZoomMark();
  await clickWithRipple(page, recorder, selector);
  await zoomOut(page, recorder, 480);
}

async function main() {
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

  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator('[data-page="home"]').waitFor({ state: 'visible' });
  await page.evaluate(() => {
    window.__lensCam.init();
    window.__lensCam.moveCursor(960, 520, 0);
  });
  await waitFrames(page, 4);

  // Hero landing + full-page scroll
  await setCaption(page, '01 HOME', 'Kroma Coffee specialty roastery and cafe');
  await smoothPause(recorder, 700);
  await recorder.saveStill('web-01-home');
  await scrollFullPage(page, recorder, { downMs: 1150, bottomPause: 160, returnTop: false });

  // Menu tab + scroll
  await cinematicNavLoop(page, recorder, 'menu', '02 MENU', 'Smooth zoom on Menu tab, click, and pull back', async () => {
    await recorder.saveStill('web-02a-zoom-menu');
  });
  await page.locator('[data-page="menu"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, 420);
  await recorder.saveStill('web-02-menu');
  await scrollFullPage(page, recorder, { downMs: 1200, bottomPause: 160, returnTop: false });

  // Customize drink flow
  await setCaption(page, '03 CUSTOMIZE', 'Focusing on Obsidian Flat White customize control');
  await page.locator('[data-testid="customize-obsidian-flat-white"]').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await waitFrames(page, 2);
  await zoomIn(page, recorder, '[data-testid="customize-obsidian-flat-white"]', 1.9, 560, 0.5);
  await clickWithRipple(page, recorder, '[data-testid="customize-obsidian-flat-white"]');
  await zoomOut(page, recorder, 480);
  await page.locator('[data-testid="customize-modal"]').waitFor({ state: 'visible' });
  await clickWithRipple(page, recorder, '[data-testid="size-large"]');
  await clickWithRipple(page, recorder, '[data-testid="extra-shot-checkbox"]');
  await setCaption(page, '03 CUSTOMIZE', 'Large 16 oz plus extra ristretto shot updates live total');
  await smoothPause(recorder, 650);
  await recorder.saveStill('web-03-customize');
  await clickWithRipple(page, recorder, '[data-testid="confirm-customize-btn"]');
  await smoothPause(recorder, 320);

  // Cart & promo flow
  await cinematicNavLoop(page, recorder, 'cart', '04 CART', 'Open order drawer with updated item badge');
  await page.locator('[data-testid="cart-drawer"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, 220);
  await setCaption(page, '04 PROMO', 'Focusing on promo code input and live order summary');
  await zoomIn(page, recorder, '[data-testid="promo-input"]', 1.85, 560, 0.36, 'right');
  const promoInput = page.locator('[data-testid="promo-input"]');
  await promoInput.evaluate((el) => el.focus());
  for (const ch of 'KROMA10') {
    await promoInput.press(ch);
    await smoothPause(recorder, 65);
  }
  await smoothPause(recorder, 180);
  await clickWithRipple(page, recorder, '[data-testid="apply-promo-btn"]');
  await setCaption(page, '04 PROMO', 'KROMA10 applies 10% discount with live tax recalculation');
  await smoothPause(recorder, 700);
  await recorder.saveStill('web-04-cart-promo');

  await clickWithRipple(page, recorder, '[data-testid="proceed-checkout-btn"]');
  await zoomOut(page, recorder, 500);
  await page.locator('[data-testid="checkout-name-input"]').fill('Alex Rivera');
  await clickWithRipple(page, recorder, '[data-testid="confirm-order-btn"]');
  await page.locator('[data-testid="order-receipt"]').waitFor({ state: 'visible' });
  await setCaption(page, '05 CHECKOUT', 'Order confirmed with unique receipt ID');
  await smoothPause(recorder, 750);
  await recorder.saveStill('web-05-receipt');
  await page.getByRole('button', { name: 'Continue browsing' }).evaluate((el) => el.click());
  await smoothPause(recorder, 260);

  // Roasts tab
  await cinematicNavLoop(page, recorder, 'roasts', '06 ROASTS', 'Single-origin whole bean roasts catalog');
  await page.locator('[data-page="roasts"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, 420);
  await recorder.saveStill('web-06-roasts');
  await scrollFullPage(page, recorder, { downMs: 1150, bottomPause: 160, returnTop: false });

  // Locations tab + reservation
  await cinematicNavLoop(page, recorder, 'locations', '07 LOCATIONS', 'Reserve a cafe table across flagship spaces');
  await page.locator('[data-page="locations"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, 380);
  await scrollFullPage(page, recorder, { downMs: 1050, bottomPause: 140, returnTop: false });
  await page.locator('[data-testid="reserve-name-input"]').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await waitFrames(page, 2);
  await page.locator('[data-testid="reserve-name-input"]').fill('Samira Chen');
  await clickWithRipple(page, recorder, '[data-testid="reserve-submit-btn"]');
  await page.locator('[data-testid="reservation-confirmed"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, 550);
  await recorder.saveStill('web-07-locations');

  // About tab + clean closing
  await cinematicNavLoop(page, recorder, 'about', '08 ABOUT', 'Closing the tour with the studio story');
  await page.locator('[data-page="about"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, 400);
  await scrollFullPage(page, recorder, { downMs: 1100, bottomPause: 140, upMs: 280, returnTop: true });
  await clearCaption(page);
  await smoothPause(recorder, 550);

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Clip 1 captured: ${s.frameCount} locked ${VIDEO_FPS}fps frames (${s.durationSec.toFixed(2)}s), ${s.stillCount} PNG stills`);
}

main().catch((err) => { console.error('[x] Clip 1 failed:', err); process.exit(1); });
