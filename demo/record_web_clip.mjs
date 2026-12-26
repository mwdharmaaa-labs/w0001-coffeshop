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
  await zoomIn(page, recorder, selector, IS_LONG ? 4.2 : 3.2, S(850), 0.08, 'center');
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

  // Opening intro: Kroma Coffee logo dead-center -> flies up to navbar slot zoomed-in -> zooms out to full site
  await page.evaluate((zs) => {
    window.__lensCam.startBrandIntro('[data-nav-target="brand"]', zs);
  }, IS_LONG ? 4.2 : 3.4);
  await smoothPause(recorder, 650);
  await recorder.saveStill('web-00-intro-logo');
  await smoothPause(recorder, 1250);
  await zoomOut(page, recorder, S(820));

  // 01 HOME (snappy scroll, generous reading pause on hero)
  await setCaption(page, '01 HOME', 'Kroma Coffee specialty roastery and cafe');
  await smoothPause(recorder, S(1200));
  await recorder.saveStill('web-01-home');
  await scrollFullPage(page, recorder, { downMs: S(1150), bottomPause: S(260), returnTop: false });
  // Spotlight the embedded site watermark in the footer
  await setCaption(page, '01 WATERMARK', 'Footer attribution watermark: mwdharmaaa');
  await zoomIn(
    page,
    recorder,
    '[data-testid="site-watermark"]',
    IS_LONG ? 3.2 : 2.6,
    S(680),
    0.72,
    'left',
  );
  await smoothPause(recorder, S(900));
  await recorder.saveStill('web-01b-footer-watermark');
  await zoomOut(page, recorder, S(540));

  // 02 MENU (snappy scroll + live search interaction on landscape)
  await cinematicNavLoop(page, recorder, 'menu', '02 MENU', 'Explore espresso signatures and seasonal drinks', async () => {
    await recorder.saveStill('web-02a-zoom-menu');
  });
  await page.locator('[data-page="menu"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(900));
  await recorder.saveStill('web-02-menu');
  if (IS_LONG) {
    await setCaption(page, '02 SEARCH', 'Filter drinks in real time via search input');
    await zoomIn(page, recorder, '[data-testid="menu-search"]', 1.85, 620, 0.36, 'left');
    const searchInput = page.locator('[data-testid="menu-search"]');
    await searchInput.evaluate((el) => el.focus());
    for (const ch of 'latte') {
      await searchInput.press(ch);
      await smoothPause(recorder, 120);
    }
    await smoothPause(recorder, 850);
    await page.getByRole('button', { name: 'Clear search' }).evaluate((el) => el.click());
    await smoothPause(recorder, 350);
    await zoomOut(page, recorder, 560);
  }
  await scrollFullPage(page, recorder, { downMs: S(1150), bottomPause: S(240), returnTop: false });

  // 03 CUSTOMIZE
  await setCaption(page, '03 CUSTOMIZE', 'Customize Obsidian Flat White with live price calculation');
  await page.locator('[data-testid="customize-obsidian-flat-white"]').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await waitFrames(page, 2);
  await zoomIn(page, recorder, '[data-testid="customize-obsidian-flat-white"]', IS_LONG ? 2.85 : 2.15, S(900), 0.5);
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
  await zoomIn(page, recorder, '[data-testid="promo-input"]', IS_LONG ? 2.6 : 1.95, S(900), 0.4, IS_LONG ? 'right' : 'center');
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

  // 05 CHECKOUT: stay zoomed cleanly into checkout form [image2], then frame full receipt drawer [image1]
  await clickWithRipple(page, recorder, '[data-testid="proceed-checkout-btn"]');
  await smoothPause(recorder, S(400));
  await zoomIn(
    page,
    recorder,
    '[data-testid="checkout-name-input"]',
    IS_LONG ? 2.1 : 1.75,
    S(680),
    IS_LONG ? 0.56 : 0.68,
    IS_LONG ? 'right' : 'center',
  );
  await page.locator('[data-testid="checkout-name-input"]').fill('Alex Rivera');
  await smoothPause(recorder, S(650));
  await recorder.saveStill('web-05a-checkout-form');
  await clickWithRipple(page, recorder, '[data-testid="confirm-order-btn"]');
  await page.locator('[data-testid="order-receipt"]').waitFor({ state: 'visible' });
  await setCaption(page, '05 CHECKOUT', 'Order confirmed with unique receipt ID');
  // Exact edge-to-edge crop zoom on Your Order -> Total paid receipt drawer
  await page.evaluate(
    ({ isLong }) => {
      window.__lensCam.focusElement(
        '[data-testid="order-receipt"]',
        isLong ? 1.85 : 2.41,
        isLong ? 680 : 330,
        0.0,
        'right',
      );
      window.__lensCam.tiltHero(
        {
          rigScale: 1,
          rx: 0,
          ry: 0,
          rz: 0,
          rigX: 0,
          rigY: 0,
          screenScale: isLong ? 1.85 : 2.41,
          tx: isLong ? 1920 - 1920 * 1.85 : 1080 - 1080 * 2.41,
          ty: 0,
        },
        isLong ? 680 : 330,
      );
    },
    { isLong: IS_LONG },
  );
  await smoothPause(recorder, S(680));
  await smoothPause(recorder, S(2400));
  await recorder.saveStill('web-05-receipt');
  await zoomOut(page, recorder, S(620));
  await page.getByRole('button', { name: 'Continue browsing' }).evaluate((el) => el.click());
  await smoothPause(recorder, S(700));

  // 06 ROASTS (snappy scroll)
  await cinematicNavLoop(page, recorder, 'roasts', '06 ROASTS', 'Single-origin whole bean roasts catalog');
  await page.locator('[data-page="roasts"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1100));
  await recorder.saveStill('web-06-roasts');
  await scrollFullPage(page, recorder, { downMs: S(1050), bottomPause: S(240), returnTop: false });

  // 07 LOCATIONS (snappy scroll + reservation demo)
  await cinematicNavLoop(page, recorder, 'locations', '07 LOCATIONS', 'Reserve a cafe table across flagship spaces');
  await page.locator('[data-page="locations"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(950));
  await scrollFullPage(page, recorder, { downMs: S(980), bottomPause: S(220), returnTop: false });
  await page.locator('[data-testid="reserve-name-input"]').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await waitFrames(page, 2);
  await page.locator('[data-testid="reserve-name-input"]').fill('Samira Chen');
  await smoothPause(recorder, S(500));
  await clickWithRipple(page, recorder, '[data-testid="reserve-submit-btn"]');
  await page.locator('[data-testid="reservation-confirmed"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(1400));
  await recorder.saveStill('web-07-locations');

  // 08 ABOUT -> snappy scroll + Closing transition: About hero [image1] -> Cart button [image2] -> pan left to Brand logo [image3]
  await cinematicNavLoop(page, recorder, 'about', '08 ABOUT', 'Closing the tour with the studio story');
  await page.locator('[data-page="about"]').waitFor({ state: 'visible' });
  await smoothPause(recorder, S(900));
  await scrollFullPage(page, recorder, { downMs: S(950), bottomPause: S(220), upMs: S(380), returnTop: true });
  await clearCaption(page);

  // [image1]: deep zoom in on About hero card ("Built around calm spaces and transparent sourcing.")
  await zoomIn(page, recorder, '[data-page="about"] > section', IS_LONG ? 2.15 : 1.65, S(850), 0.42, 'center');
  await smoothPause(recorder, S(850));
  await recorder.saveStill('web-08-transition-about-hero');

  // [image2]: deep macro zoom on Cart 0 button (top right of navbar)
  await zoomIn(page, recorder, '[data-nav-target="cart"]', IS_LONG ? 5.4 : 4.2, S(780), 0.5, 'center');
  await smoothPause(recorder, S(650));
  await recorder.saveStill('web-09-transition-cart');

  // [image3]: smooth macro pan LEFT across navbar to Kroma Coffee brand logo (top left)
  await zoomIn(page, recorder, '[data-nav-target="brand"]', IS_LONG ? 5.4 : 4.2, S(1100), 0.5, 'center');
  await smoothPause(recorder, S(550));
  await recorder.saveStill('web-10-transition-brand');

  await browser.close();
  const s = recorder.stats();
  console.log(`[OK] Clip 1 (${PROFILE} ${VIEW_W}x${VIEW_H}) captured: ${s.frameCount} frames (${s.durationSec.toFixed(2)}s @ ${VIDEO_FPS}fps), ${s.stillCount} stills`);
}

main().catch((err) => { console.error('[x] Clip 1 failed:', err); process.exit(1); });
