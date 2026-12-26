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

  const getVW = () => window.innerWidth || 1920;
  const getVH = () => window.innerHeight || 1080;

  let restPose = { ...REST_POSE };
  let cam = { ...restPose };
  let anim = null;
  let cursor = { x: getVW() / 2, y: getVH() / 2 };
  let cursorAnim = null;
  let rafId = null;
  let scrollAnim = null;
  let ripples = [];
  let captionState = { visible: false, opacity: 0, yOffset: 10, targetOpacity: 0, targetY: 10 };
  let vignetteOpacity = 0;
  let followTarget = null;

  const ensureStage = () => {
    if (document.getElementById('lens-overlay-root')) return;

    const vw = getVW();
    const vh = getVH();
    const style = document.createElement('style');
    style.id = 'lens-overlay-style';
    style.textContent = `
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        width: ${vw}px !important;
        height: ${vh}px !important;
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
      }
      .lens-ripple.light {
        border-color: #e5e5e5;
        background: rgba(255, 255, 255, 0.18);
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
      #lens-watermark {
        position: fixed;
        left: 24px;
        bottom: 20px;
        z-index: 2147483642;
        padding: 5px 12px;
        border-radius: 9999px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(10, 10, 13, 0.72);
        backdrop-filter: blur(8px);
        color: rgba(250, 250, 250, 0.92);
        font-family: "JetBrains Mono", ui-monospace, monospace;
        font-size: 12.5px;
        font-weight: 500;
        letter-spacing: 0.05em;
        pointer-events: none;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);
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
            width: ${vw}px !important;
            height: ${vh}px !important;
            overflow: hidden !important;
            background: #fafafa !important;
          }
          #lens-flat-stage {
            position: fixed;
            inset: 0;
            width: ${vw}px;
            height: ${vh}px;
            overflow: hidden;
            background: #fafafa;
          }
          #lens-screen-zoom {
            position: relative;
            width: ${vw}px;
            height: ${vh}px;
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
      <div id="lens-watermark" aria-hidden="true">mwdharmaaa</div>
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
    } else if (followTarget) {
      const zoomPlane = getZoomPlane();
      const vw = zoomPlane ? zoomPlane.clientWidth || getVW() : getVW();
      const vh = zoomPlane ? zoomPlane.clientHeight || getVH() : getVH();
      const s = followTarget.scale;
      const targetTx = clamp(vw * 0.5 - followTarget.x * s, vw - vw * s, 0);
      const targetTy = clamp(vh * 0.5 - followTarget.y * s, vh - vh * s, 0);
      const k = followTarget.lerp;
      cam.screenScale += (s - cam.screenScale) * k;
      cam.tx += (targetTx - cam.tx) * k;
      cam.ty += (targetTy - cam.ty) * k;
      cam.rigScale += (1 - cam.rigScale) * k;
    }

    if (scrollAnim) {
      const p = clamp((now - scrollAnim.start) / Math.max(1, scrollAnim.duration), 0, 1);
      const easeSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
      const e =
        scrollAnim.ease === 'out'
          ? easeOutExpo(p)
          : scrollAnim.ease === 'sine'
            ? easeSine(p)
            : easeInOutCubic(p);
      const nextY = scrollAnim.fromY + (scrollAnim.toY - scrollAnim.fromY) * e;
      if (scrollAnim.host) scrollAnim.host.scrollTop = nextY;
      else window.scrollTo({ top: nextY, behavior: 'instant' });
      if (p >= 1) scrollAnim = null;
    }

    if (cursorAnim) {
      const p = clamp((now - cursorAnim.start) / Math.max(1, cursorAnim.duration), 0, 1);
      const e = easeOutExpo(p);
      cursor.x = cursorAnim.fromX + (cursorAnim.toX - cursorAnim.fromX) * e;
      cursor.y = cursorAnim.fromY + (cursorAnim.toY - cursorAnim.fromY) * e;
      if (p >= 1) cursorAnim = null;
    }

    // Flat crisp 2D zoom camera for both web and source modes.
    const rig = getRig();
    if (rig) {
      rig.style.transform = `translate3d(${cam.rigX.toFixed(2)}px, ${cam.rigY.toFixed(2)}px, 0) scale(${cam.rigScale.toFixed(4)})`;
    }

    const zoomPlane = getZoomPlane();
    if (zoomPlane) {
      zoomPlane.style.transform = `translate3d(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px, 0) scale(${cam.screenScale.toFixed(4)})`;
    }

    const cursorEl = document.getElementById('lens-cursor');
    if (cursorEl) {
      cursorEl.style.transform = `translate3d(${(cursor.x - 5).toFixed(1)}px, ${(cursor.y - 3).toFixed(1)}px, 0)`;
    }

    const targetVig = cam.screenScale > 1.24 ? (isSourceMode() ? 0.5 : 0.88) : 0;
    vignetteOpacity += (targetVig - vignetteOpacity) * 0.22;
    if (Math.abs(targetVig - vignetteOpacity) < 0.005) vignetteOpacity = targetVig;
    const vignette = document.getElementById('lens-vignette');
    if (vignette) {
      vignette.style.opacity = vignetteOpacity.toFixed(3);
    }

    captionState.opacity += (captionState.targetOpacity - captionState.opacity) * 0.24;
    captionState.yOffset += (captionState.targetY - captionState.yOffset) * 0.24;
    const capEl = document.getElementById('lens-caption');
    if (capEl) {
      capEl.style.opacity = captionState.opacity.toFixed(3);
      capEl.style.transform = `translate(-50%, ${captionState.yOffset.toFixed(2)}px)`;
    }

    if (ripples.length > 0) {
      const remaining = [];
      for (const r of ripples) {
        const p = clamp((now - r.start) / 460, 0, 1);
        const e = easeOutExpo(p);
        r.el.style.transform = `scale(${(0.35 + e * 3.05).toFixed(3)})`;
        r.el.style.opacity = (0.95 * (1 - p)).toFixed(3);
        if (p >= 1) r.el.remove();
        else remaining.push(r);
      }
      ripples = remaining;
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

  // Pure transform-immune local bounding box read via offsetParent walk.
  const measureLocalRect = (el) => {
    const zoomPlane = getZoomPlane();
    if (!zoomPlane) return el.getBoundingClientRect();
    let x = 0;
    let y = 0;
    let node = el;
    while (node && node !== zoomPlane) {
      x += node.offsetLeft || 0;
      y += node.offsetTop || 0;
      node = node.offsetParent;
    }
    const scrollHost = getScrollHost();
    if (scrollHost && scrollHost !== zoomPlane && scrollHost.contains(el)) {
      let inFixed = false;
      let cur = el;
      while (cur && cur !== zoomPlane) {
        if (window.getComputedStyle(cur).position === 'fixed') {
          inFixed = true;
          break;
        }
        cur = cur.parentElement;
      }
      if (!inFixed) {
        y -= scrollHost.scrollTop || 0;
      }
    }
    return {
      left: x,
      top: y,
      width: el.offsetWidth || 0,
      height: el.offsetHeight || 0,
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
      if (Math.abs(destY - startY) < 4) {
        scrollAnim = null;
        return destY;
      }
      scrollAnim = {
        start: performance.now(),
        duration: Math.max(80, durationMs),
        ease,
        fromY: startY,
        toY: destY,
        host,
      };
      return destY;
    },
    focusElement(selector, scale = 1.9, durationMs = 680, verticalBias = 0.46, anchorX = 'center') {
      ensureStage();
      followTarget = null;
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
        {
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
      const halfW = vw / 2;
      const halfH = vh / 2;
      const screenX = clamp(cx * scale + tx, 60, vw - 60);
      const screenY = clamp(cy * scale + ty, 60, vh - 60);
      moveCursor(halfW + (screenX - halfW) * 0.88, halfH + (screenY - halfH) * 0.88, Math.max(300, durationMs - 80));
      return { x: screenX, y: screenY };
    },
    snapToElement(selector, scale = 1.9, verticalBias = 0.46, anchorX = 'center') {
      ensureStage();
      followTarget = null;
      const el = document.querySelector(selector);
      if (!el) return null;
      const zoomPlane = getZoomPlane();
      const vw = zoomPlane ? zoomPlane.clientWidth || getVW() : getVW();
      const vh = zoomPlane ? zoomPlane.clientHeight || getVH() : getVH();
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
      cam = { rigScale: 1, rx: 0, ry: 0, rz: 0, rigX: 0, rigY: 0, screenScale: scale, tx, ty };
      anim = null;
      const screenX = clamp(cx * scale + tx, 60, vw - 60);
      const screenY = clamp(cy * scale + ty, 60, vh - 60);
      cursor = { x: screenX, y: screenY };
      cursorAnim = null;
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
      followTarget = null;
      animateCamTo(restPose, durationMs, 'inout');
    },
    followLocalPoint(x, y, scale = 1.9, lerp = 0.18) {
      ensureStage();
      anim = null;
      followTarget = { x, y, scale, lerp };
    },
    stopFollow() {
      followTarget = null;
    },
    startBrandIntro(brandSelector = '[data-nav-target="brand"]', zoomScale = 3.6) {
      ensureStage();
      followTarget = null;
      const vw = getVW();
      const vh = getVH();
      const existing = document.getElementById('lens-brand-intro');
      if (existing) existing.remove();

      const brandEl = document.querySelector(brandSelector);
      const clone = brandEl ? brandEl.cloneNode(true) : null;
      const layer = document.createElement('div');
      layer.id = 'lens-brand-intro';
      layer.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 2147483645;
        background: #fafafa;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      `;
      const logoWrap = document.createElement('div');
      logoWrap.id = 'lens-brand-intro-logo';
      logoWrap.style.cssText = `
        display: inline-flex;
        align-items: center;
        transform-origin: center center;
        transform: translate3d(0px, 0px, 0px) scale(${zoomScale});
        will-change: transform, opacity;
      `;
      if (clone) {
        clone.style.pointerEvents = 'none';
        logoWrap.appendChild(clone);
      } else {
        logoWrap.innerHTML = `<span style="font-size:28px;font-weight:600;color:#111111;">Kroma Coffee</span>`;
      }
      layer.appendChild(logoWrap);
      document.body.appendChild(layer);

      // Snap camera zoomed-in onto the real navbar brand slot so the handoff is seamless
      this.snapToElement(brandSelector, zoomScale, 0.08, 'center');
      this._intro = {
        active: true,
        start: performance.now(),
        holdMs: 650,
        flyMs: 900,
        fadeMs: 280,
        zoomScale,
        brandSelector,
      };
      this._introTick = () => {
        const st = this._intro;
        if (!st || !st.active) return;
        const now = performance.now();
        const elapsed = now - st.start;
        const box = brandEl ? measureLocalRect(brandEl) : { left: 60, top: 12, width: 160, height: 40 };
        const destCenterX = (box.left + box.width / 2) * cam.screenScale + cam.tx;
        const destCenterY = (box.top + box.height / 2) * cam.screenScale + cam.ty;
        const dx = destCenterX - vw / 2;
        const dy = destCenterY - vh / 2;
        if (elapsed < st.holdMs) {
          logoWrap.style.transform = `translate3d(0px, 0px, 0px) scale(${st.zoomScale})`;
          layer.style.opacity = '1';
        } else if (elapsed < st.holdMs + st.flyMs) {
          const p = clamp((elapsed - st.holdMs) / st.flyMs, 0, 1);
          const e = easeInOutCubic(p);
          logoWrap.style.transform = `translate3d(${(dx * e).toFixed(2)}px, ${(dy * e).toFixed(2)}px, 0px) scale(${st.zoomScale})`;
          layer.style.background = `rgba(250, 250, 250, ${(1 - Math.max(0, (p - 0.55) / 0.45)).toFixed(3)})`;
        } else if (elapsed < st.holdMs + st.flyMs + st.fadeMs) {
          const p = clamp((elapsed - st.holdMs - st.flyMs) / st.fadeMs, 0, 1);
          layer.style.opacity = (1 - p).toFixed(3);
          logoWrap.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px) scale(${st.zoomScale})`;
        } else {
          st.active = false;
          layer.remove();
          return;
        }
        window.requestAnimationFrame(this._introTick);
      };
      window.requestAnimationFrame(this._introTick);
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
      ripples.push({ el: dot, start: performance.now() });
    },
    setCaption(tag, text) {
      ensureStage();
      const el = document.getElementById('lens-caption');
      const tagEl = document.getElementById('lens-caption-tag');
      const textEl = document.getElementById('lens-caption-text');
      if (!el || !tagEl || !textEl) return;
      tagEl.textContent = tag;
      textEl.textContent = text;
      captionState.visible = true;
      captionState.targetOpacity = 1;
      captionState.targetY = 0;
    },
    clearCaption() {
      captionState.visible = false;
      captionState.targetOpacity = 0;
      captionState.targetY = 10;
    },
  };
};
