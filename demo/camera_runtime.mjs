// Low-angle 3D laptop cinema camera driver powered by a continuous requestAnimationFrame loop.
// Keeps the host app untouched while wrapping #root in an angled studio display stage.
export const CAMERA_INIT_SCRIPT = () => {
  if (window.__lensCam) return;

  const isSourceMode = () => document.body?.dataset?.cinemaMode === 'source';
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const REST_POSE = {
    rigScale: 1,
    rx: 0,
    ry: 0,
    rz: 0,
    rigX: 0,
    rigY: 0,
    screenScale: 1,
    tx: 0,
    ty: 0,
  };

  let restPose = { ...REST_POSE };
  let cam = { ...restPose };
  let anim = null;
  let cursor = { x: 960, y: 540 };
  let cursorAnim = null;
  let rafId = null;

  const ensureStage = () => {
    if (document.getElementById('lens-overlay-root')) return;

    const style = document.createElement('style');
    style.id = 'lens-overlay-style';
    style.textContent = `
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        width: 1920px !important;
        height: 1080px !important;
        overflow: hidden !important;
        background: #070709 !important;
      }
      #lens-studio-bg {
        position: fixed;
        inset: 0;
        background:
          radial-gradient(ellipse 120% 62% at 50% 96%, rgba(255, 255, 255, 0.085) 0%, rgba(255, 255, 255, 0.025) 38%, transparent 72%),
          radial-gradient(ellipse 90% 55% at 50% 0%, rgba(255, 255, 255, 0.05) 0%, transparent 65%),
          linear-gradient(180deg, #0b0b0e 0%, #070709 68%, #0e0e12 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        perspective: 1750px;
        perspective-origin: 50% 64%;
        overflow: hidden;
      }
      #lens-desk-horizon {
        position: fixed;
        left: -10%;
        right: -10%;
        bottom: -240px;
        height: 420px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        background:
          radial-gradient(ellipse 60% 45% at 50% 0%, rgba(255, 255, 255, 0.09) 0%, transparent 70%),
          linear-gradient(180deg, rgba(24, 24, 28, 0.72) 0%, rgba(6, 6, 8, 0.98) 100%);
        transform: rotateX(72deg);
        transform-origin: 50% 0%;
        pointer-events: none;
      }
      #lens-laptop-rig {
        position: relative;
        width: 1920px;
        height: 1080px;
        transform-style: preserve-3d;
        transform-origin: 50% 66%;
      }
      #lens-laptop-lid {
        position: relative;
        width: 100%;
        height: 100%;
        padding: 16px 16px 20px;
        box-sizing: border-box;
        border-radius: 30px;
        background: linear-gradient(155deg, #27272c 0%, #111114 48%, #0c0c0f 100%);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow:
          0 52px 110px rgba(0, 0, 0, 0.85),
          0 16px 40px rgba(0, 0, 0, 0.65),
          inset 0 1px 0 rgba(255, 255, 255, 0.24),
          inset 0 -2px 8px rgba(0, 0, 0, 0.7);
      }
      #lens-webcam-dot {
        position: absolute;
        top: 6px;
        left: 50%;
        width: 6px;
        height: 6px;
        margin-left: -3px;
        border-radius: 9999px;
        background: radial-gradient(circle at 35% 35%, #52525b, #141417 75%);
        box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08);
        pointer-events: none;
        z-index: 4;
      }
      #lens-laptop-base {
        position: absolute;
        left: 3%;
        right: 3%;
        bottom: -24px;
        height: 28px;
        border-radius: 4px 4px 18px 18px;
        background: linear-gradient(180deg, #2e2e35 0%, #17171b 55%, #0c0c0f 100%);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 28px 60px rgba(0, 0, 0, 0.9);
        transform: rotateX(-58deg);
        transform-origin: 50% 0%;
        pointer-events: none;
      }
      #lens-laptop-base::after {
        content: '';
        position: absolute;
        top: 0;
        left: 50%;
        width: 220px;
        height: 8px;
        margin-left: -110px;
        border-radius: 0 0 8px 8px;
        background: #0f0f12;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-top: none;
      }
      #lens-screen-bezel {
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: 16px;
        overflow: hidden;
        background: #ffffff;
        box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.28);
      }
      #lens-screen-zoom {
        position: relative;
        width: 100%;
        height: 100%;
        transform-origin: 0 0;
      }
      #lens-screen-scroll {
        position: relative;
        width: 100%;
        height: 100%;
        overflow-y: auto;
        overflow-x: hidden;
        background: #ffffff;
        scrollbar-width: none;
      }
      #lens-screen-scroll::-webkit-scrollbar {
        display: none;
      }
      #lens-screen-glare {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 2147483630;
        background:
          linear-gradient(122deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 24%, transparent 48%),
          radial-gradient(circle at center, transparent 62%, rgba(0, 0, 0, 0.08) 100%);
      }
      #lens-overlay-root {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 2147483640;
      }
      #lens-vignette {
        position: fixed;
        inset: 0;
        opacity: 0;
        background: radial-gradient(circle at center, transparent 48%, rgba(0, 0, 0, 0.34) 100%);
        transition: opacity 280ms ease;
      }
      #lens-vignette.active {
        opacity: 1;
      }
      #lens-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 28px;
        height: 28px;
        transform: translate3d(960px, 540px, 0);
        filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.45));
        will-change: transform;
      }
      .lens-ripple {
        position: fixed;
        width: 22px;
        height: 22px;
        margin-left: -11px;
        margin-top: -11px;
        border-radius: 9999px;
        border: 2.5px solid #111111;
        background: rgba(17, 17, 17, 0.16);
        transform: scale(0.35);
        opacity: 0.95;
        animation: lensRippleOut 460ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .lens-ripple.light {
        border-color: #fafafa;
        background: rgba(255, 255, 255, 0.22);
      }
      @keyframes lensRippleOut {
        to {
          transform: scale(3.4);
          opacity: 0;
        }
      }
      #lens-caption {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translate(-50%, 10px);
        opacity: 0;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        max-width: 82vw;
        padding: 9px 18px;
        border-radius: 9999px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(10, 10, 13, 0.88);
        backdrop-filter: blur(12px);
        color: #fafafa;
        font-family: "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif;
        font-size: 13.5px;
        font-weight: 500;
        letter-spacing: -0.01em;
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
        transition: opacity 260ms ease, transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      #lens-caption.visible {
        opacity: 1;
        transform: translate(-50%, 0);
      }
      #lens-caption-tag {
        padding: 3px 9px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.16);
        color: #f4f4f5;
        font-family: "JetBrains Mono", ui-monospace, monospace;
        font-size: 10.5px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        white-space: nowrap;
      }
    `;
    document.head.appendChild(style);

    if (!isSourceMode()) {
      const root = document.getElementById('root');
      if (root && !document.getElementById('lens-screen-zoom')) {
        const flatStyle = document.createElement('style');
        flatStyle.id = 'lens-flat-style';
        flatStyle.textContent = `
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            width: 1920px !important;
            height: 1080px !important;
            overflow: hidden !important;
            background: #fafafa !important;
          }
          #lens-flat-stage {
            position: fixed;
            inset: 0;
            width: 1920px;
            height: 1080px;
            overflow: hidden;
            background: #fafafa;
          }
          #lens-screen-zoom {
            position: relative;
            width: 1920px;
            height: 1080px;
            transform-origin: 0 0;
          }
          #lens-screen-scroll {
            position: relative;
            width: 100%;
            height: 100%;
            overflow-y: auto;
            overflow-x: hidden;
            background: #fafafa;
            scrollbar-width: none;
          }
          #lens-screen-scroll::-webkit-scrollbar {
            display: none;
          }
        `;
        document.head.appendChild(flatStyle);

        const stage = document.createElement('div');
        stage.id = 'lens-flat-stage';
        stage.innerHTML = `<div id="lens-screen-zoom"><div id="lens-screen-scroll"></div></div>`;
        document.body.insertBefore(stage, root);
        document.getElementById('lens-screen-scroll').appendChild(root);
      }
    }

    const overlay = document.createElement('div');
    overlay.id = 'lens-overlay-root';
    overlay.innerHTML = `
      <div id="lens-vignette" aria-hidden="true"></div>
      <div id="lens-caption" aria-hidden="true">
        <span id="lens-caption-tag"></span>
        <span id="lens-caption-text"></span>
      </div>
      <div id="lens-cursor" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
          <path d="M5 3.5L19.5 11.2L12.6 13.4L10.3 20.5L5 3.5Z" fill="#111111" stroke="#ffffff" stroke-width="1.9" stroke-linejoin="round" />
        </svg>
      </div>
    `;
    document.body.appendChild(overlay);
    startLoop();
  };

  const getRig = () =>
    document.getElementById('source-laptop-rig') || document.getElementById('lens-laptop-rig');
  const getZoomPlane = () =>
    document.getElementById('source-screen-zoom') || document.getElementById('lens-screen-zoom');
  const getScrollHost = () =>
    document.getElementById('lens-screen-scroll') || document.documentElement;

  const renderFrame = (now) => {
    if (anim) {
      const p = clamp((now - anim.start) / Math.max(1, anim.duration), 0, 1);
      const e = anim.ease === 'inout' ? easeInOutCubic(p) : easeOutExpo(p);
      for (const k of Object.keys(anim.to)) {
        cam[k] = anim.from[k] + (anim.to[k] - anim.from[k]) * e;
      }
      if (p >= 1) anim = null;
    }

    if (cursorAnim) {
      const p = clamp((now - cursorAnim.start) / Math.max(1, cursorAnim.duration), 0, 1);
      const e = easeOutExpo(p);
      cursor.x = cursorAnim.fromX + (cursorAnim.toX - cursorAnim.fromX) * e;
      cursor.y = cursorAnim.fromY + (cursorAnim.toY - cursorAnim.fromY) * e;
      if (p >= 1) cursorAnim = null;
    }

    // Subtle low-angle gimbal breathing drift applies in source mode only.
    const driftFactor = isSourceMode() ? clamp(1.35 - cam.screenScale, 0, 1) : 0;
    const t = now * 0.0011;
    const driftRx = Math.sin(t * 0.9) * 0.48 * driftFactor;
    const driftRy = Math.cos(t * 0.72) * 0.85 * driftFactor;
    const driftY = Math.sin(t * 0.65) * 3.5 * driftFactor;

    const rig = getRig();
    if (rig) {
      rig.style.transform = `translate3d(${cam.rigX.toFixed(2)}px, ${(cam.rigY + driftY).toFixed(2)}px, 0) scale(${cam.rigScale.toFixed(4)}) rotateX(${(cam.rx + driftRx).toFixed(3)}deg) rotateY(${(cam.ry + driftRy).toFixed(3)}deg) rotateZ(${cam.rz.toFixed(3)}deg)`;
    }

    const zoomPlane = getZoomPlane();
    if (zoomPlane) {
      zoomPlane.style.transform = `translate3d(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px, 0) scale(${cam.screenScale.toFixed(4)})`;
    }

    const cursorEl = document.getElementById('lens-cursor');
    if (cursorEl) {
      cursorEl.style.transform = `translate3d(${(cursor.x - 5).toFixed(1)}px, ${(cursor.y - 3).toFixed(1)}px, 0)`;
    }

    const vignette = document.getElementById('lens-vignette');
    if (vignette) {
      vignette.classList.toggle('active', cam.screenScale > 1.32);
    }

    rafId = window.requestAnimationFrame(renderFrame);
  };

  const startLoop = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(renderFrame);
  };

  const animateCamTo = (target, durationMs = 680, ease = 'out') => {
    anim = {
      start: performance.now(),
      duration: Math.max(16, durationMs),
      ease,
      from: { ...cam },
      to: { ...cam, ...target },
    };
  };

  const moveCursor = (x, y, durationMs = 360) => {
    ensureStage();
    if (durationMs <= 0) {
      cursor = { x, y };
      cursorAnim = null;
      return;
    }
    cursorAnim = {
      start: performance.now(),
      duration: durationMs,
      fromX: cursor.x,
      fromY: cursor.y,
      toX: x,
      toY: y,
    };
  };

  // Synchronous un-transformed local bounding box read (never paints before restore).
  const measureLocalRect = (el) => {
    const rig = getRig();
    const zoomPlane = getZoomPlane();
    if (!rig || !zoomPlane) return el.getBoundingClientRect();
    const prevRig = rig.style.transform;
    const prevZoom = zoomPlane.style.transform;
    rig.style.transform = 'none';
    zoomPlane.style.transform = 'none';
    const planeRect = zoomPlane.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    rig.style.transform = prevRig;
    zoomPlane.style.transform = prevZoom;
    return {
      left: elRect.left - planeRect.left,
      top: elRect.top - planeRect.top,
      width: elRect.width,
      height: elRect.height,
    };
  };

  window.__lensCam = {
    init: ensureStage,
    moveCursor,
    scrollToTop() {
      const host = getScrollHost();
      if (host) host.scrollTop = 0;
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    getScrollMetrics() {
      const host = getScrollHost();
      const scrollHeight = host ? host.scrollHeight : document.documentElement.scrollHeight;
      const clientHeight = host ? host.clientHeight : window.innerHeight;
      return { scrollHeight, clientHeight, maxScroll: Math.max(0, scrollHeight - clientHeight) };
    },
    smoothScrollTo(targetY, durationMs = 1100, ease = 'inout') {
      const host = getScrollHost();
      const startY = host ? host.scrollTop : window.scrollY;
      const maxY = host
        ? Math.max(0, host.scrollHeight - host.clientHeight)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const destY = clamp(targetY, 0, maxY);
      if (Math.abs(destY - startY) < 4) return Promise.resolve(destY);
      const easeSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
      return new Promise((resolve) => {
        const start = performance.now();
        const dur = Math.max(80, durationMs);
        const step = (now) => {
          const p = clamp((now - start) / dur, 0, 1);
          const e = ease === 'out' ? easeOutExpo(p) : ease === 'sine' ? easeSine(p) : easeInOutCubic(p);
          const nextY = startY + (destY - startY) * e;
          if (host) host.scrollTop = nextY;
          else window.scrollTo({ top: nextY, behavior: 'instant' });
          if (p < 1) window.requestAnimationFrame(step);
          else resolve(destY);
        };
        window.requestAnimationFrame(step);
      });
    },
    focusElement(selector, scale = 1.9, durationMs = 680, verticalBias = 0.46, anchorX = 'center') {
      ensureStage();
      const el = document.querySelector(selector);
      if (!el) return null;
      const zoomPlane = getZoomPlane();
      const vw = zoomPlane ? zoomPlane.clientWidth || 1920 : window.innerWidth;
      const vh = zoomPlane ? zoomPlane.clientHeight || 1080 : window.innerHeight;
      const box = measureLocalRect(el);
      const cx =
        anchorX === 'left'
          ? box.left + Math.min(180, box.width * 0.25)
          : anchorX === 'right'
            ? box.left + box.width - Math.min(180, box.width * 0.25)
            : box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const targetScreenX = anchorX === 'left' ? vw * 0.34 : vw * 0.5;
      const tx = clamp(targetScreenX - cx * scale, vw - vw * scale, 0);
      const ty = clamp(vh * verticalBias - cy * scale, vh - vh * scale, 0);
      animateCamTo(
        isSourceMode()
          ? {
              rigScale: Math.max(restPose.rigScale, Math.min(1.36, restPose.rigScale + (scale - 1) * 0.16)),
              rx: Math.max(6.5, restPose.rx - (scale - 1) * 3.0),
              ry: restPose.ry * 0.45,
              rigY: restPose.rigY,
              screenScale: scale,
              tx,
              ty,
            }
          : {
              rigScale: 1,
              rx: 0,
              ry: 0,
              rigY: 0,
              screenScale: scale,
              tx,
              ty,
            },
        durationMs,
        'inout',
      );
      const screenX = clamp(cx * scale + tx, 60, vw - 60);
      const screenY = clamp(cy * scale + ty, 60, vh - 60);
      moveCursor(960 + (screenX - 960) * 0.88, 540 + (screenY - 540) * 0.88, Math.max(300, durationMs - 80));
      return { x: screenX, y: screenY };
    },
    setRestPose(opts = {}, snap = false) {
      restPose = { ...restPose, ...opts };
      if (snap) {
        cam = { ...restPose };
        anim = null;
      }
    },
    tiltHero(opts = {}, durationMs = 700) {
      ensureStage();
      animateCamTo({ ...restPose, ...opts }, durationMs, 'inout');
    },
    resetCamera(durationMs = 640) {
      ensureStage();
      animateCamTo(restPose, durationMs, 'inout');
    },
    rippleAt(x, y, light = false) {
      ensureStage();
      const overlay = document.getElementById('lens-overlay-root');
      if (!overlay) return;
      const dot = document.createElement('div');
      dot.className = light ? 'lens-ripple light' : 'lens-ripple';
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      overlay.appendChild(dot);
      window.setTimeout(() => dot.remove(), 520);
    },
    setCaption(tag, text) {
      ensureStage();
      const el = document.getElementById('lens-caption');
      const tagEl = document.getElementById('lens-caption-tag');
      const textEl = document.getElementById('lens-caption-text');
      if (!el || !tagEl || !textEl) return;
      tagEl.textContent = tag;
      textEl.textContent = text;
      el.classList.add('visible');
    },
    clearCaption() {
      const el = document.getElementById('lens-caption');
      if (el) el.classList.remove('visible');
    },
  };
};
