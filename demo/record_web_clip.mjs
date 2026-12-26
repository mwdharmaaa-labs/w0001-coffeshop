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
const PROFILE = process.env.PROFILE || 'landscape';
const IS_LONG = PROFILE === 'landscape';
const VIEW_W = Number(process.env.VIEW_W || (IS_LONG ? 1920 : 1080));
const VIEW_H = Number(process.env.VIEW_H || (IS_LONG ? 1080 : 1440));
const VIDEO_FPS = Number(process.env.VIDEO_FPS || 30);

// Scale durations so landscape hits ~75s web clip (paired with ~115s code clip = >3 min)
// and portrait hits ~36s web clip (paired with ~30s code clip = >1 min).
const S = (ms) => Math.round(ms * (IS_LONG ? 1.0 : 0.48));

async function cinematicNavLoop(page, recorder, navId, tag, caption, onZoomMark) {
  const selector = `[data-nav-target="${navId}"]`;
  await setCaption(page, tag, caption);
  await page.evaluate(() => window.__lensCam.smoothScrollTo(0, 480, 'out'));
  await zoomIn(page, recorder, selector, IS_LONG ? 2.15 : 1.75, S(850), 0.22, 'center');
  if (onZoomMark) await onZoomMark();
  await clickWithRipple(page, recorder, selector);
  await zoomOut(page, recorder, S(780));
}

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

  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator('[data-page="home"]').waitFor({ state: 'visible' });
  await page.evaluate(
    ({ x, y }) => {
      window.__lensCam.init();
      window.__lensCam.moveCursor(x, y, 0);
    },
    { x: VIEW_W / 2, y: VIEW_H / 2 },
  );
  await waitFrames(page, 4);

  // 01 HOME
  await setCaption(page, '01 HOME', 'Kroma Coffee specialty roastery and cafe');
  await smoothPause(recorder, S(2400));
  await recorder.saveStill('web-01-home');
  await scrollFullPage(page, recorder, { downMs: S(3400), bottomPause: S(1200), returnTop: false });

  // 02 MENU
  await cinematicNavLoop(page, recorder, 'menu', '02 MENU', 'Explore espresso signatures and seasonal drinks', async () => {
    await recorder.saveStill('web-02a-zoom-menu');
  });
  await page.locator('[data-page="menu"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1800));
  await recorder.saveStill('web-02-menu');
  await scrollFullPage(page, recorder, { downMs: S(3600), bottomPause: S(1000), returnTop: false });

  // 03 CUSTOMIZE
  await setCaption(page, '03 CUSTOMIZE', 'Customize Obsidian Flat White with live price calculation');
  await page.locator('[data-testid="customize-obsidian-flat-white"]').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await waitFrames(page, 2);
  await zoomIn(page, recorder, '[data-testid="customize-obsidian-flat-white"]', IS_LONG ? 1.85 : 1.45, S(900), 0.5);
  await clickWithRipple(page, recorder, '[data-testid="customize-obsidian-flat-white"]');
  await zoomOut(page, recorder, S(800));
  await page.locator('[data-testid="customize-modal"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1000));
  await clickWithRipple(page, recorder, '[data-testid="size-large"]');
  await smoothPause(recorder, S(600));
  await clickWithRipple(page, recorder, '[data-testid="extra-shot-checkbox"]');
  await setCaption(page, '03 CUSTOMIZE', 'Large 16 oz plus extra ristretto shot updates live total');
  await smoothPause(recorder, S(2200));
  await recorder.saveStill('web-03-customize');
  await clickWithRipple(page, recorder, '[data-testid="confirm-customize-btn"]');
  await smoothPause(recorder, S(900));

  // 04 CART & PROMO
  await cinematicNavLoop(page, recorder, 'cart', '04 CART', 'Open order drawer with updated item badge');
  await page.locator('[data-testid="cart-drawer"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1100));
  await setCaption(page, '04 PROMO', 'Enter promo code KROMA10 for 10% discount');
  await zoomIn(page, recorder, '[data-testid="promo-input"]', IS_LONG ? 1.75 : 1.35, S(900), 0.4, IS_LONG ? 'right' : 'center');
  const promoInput = page.locator('[data-testid="promo-input"]');
  await promoInput.evaluate((el) => el.focus());
  for (const ch of 'KROMA10') {
    await promoInput.press(ch);
    await smoothPause(recorder, S(150));
  }
  await smoothPause(recorder, S(500));
  await clickWithRipple(page, recorder, '[data-testid="apply-promo-btn"]');
  await setCaption(page, '04 PROMO', 'Live discount and tax recalculation applied');
  await smoothPause(recorder, S(2400));
  await recorder.saveStill('web-04-cart-promo');

  // 05 CHECKOUT
  await clickWithRipple(page, recorder, '[data-testid="proceed-checkout-btn"]');
  await zoomOut(page, recorder, S(850));
  await smoothPause(recorder, S(800));
  await page.locator('[data-testid="checkout-name-input"]').fill('Alex Rivera');
  await smoothPause(recorder, S(700));
  await clickWithRipple(page, recorder, '[data-testid="confirm-order-btn"]');
  await page.locator('[data-testid="order-receipt"]').waitFor({ state: 'visible' });
  await setCaption(page, '05 CHECKOUT', 'Order confirmed with unique receipt ID');
  await smoothPause(recorder, S(2600));
  await recorder.saveStill('web-05-receipt');
  await page.getByRole('button', { name: 'Continue browsing' }).evaluate((el) => el.click());
  await smoothPause(recorder, S(900));

  // 06 ROASTS
  await cinematicNavLoop(page, recorder, 'roasts', '06 ROASTS', 'Single-origin whole bean roasts catalog');
  await page.locator('[data-page="roasts"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1600));
  await recorder.saveStill('web-06-roasts');
  await scrollFullPage(page, recorder, { downMs: S(3200), bottomPause: S(1000), returnTop: false });

  // 07 LOCATIONS
  await cinematicNavLoop(page, recorder, 'locations', '07 LOCATIONS', 'Reserve a cafe table across flagship spaces');
  await page.locator('[data-page="locations"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1400));
  await scrollFullPage(page, recorder, { downMs: S(2800), bottomPause: S(900), returnTop: false });
  await page.locator('[data-testid="reserve-name-input"]').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await waitFrames(page, 2);
  await page.locator('[data-testid="reserve-name-input"]').fill('Samira Chen');
  await smoothPause(recorder, S(600));
  await clickWithRipple(page, recorder, '[data-testid="reserve-submit-btn"]');
  await page.locator('[data-testid="reservation-confirmed"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(2200));
  await recorder.saveStill('web-07-locations');

  // 08 ABOUT
  await cinematicNavLoop(page, recorder, 'about', '08 ABOUT', 'Closing the tour with the studio story');
  await page.locator('[data-page="about"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1400));
  await scrollFullPage(page, recorder, { downMs: S(3000), bottomPause: S(1000), upMs: S(480), returnTop: true });
  await clearCaption(page);
  await smoothPause(recorder, S(1500));

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Clip 1 (${PROFILE} ${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps), ${s.stillCount} stills`);
}

main().catch((err) => { console.error('[x] Clip 1 failed:', err); process.exit(1); });
