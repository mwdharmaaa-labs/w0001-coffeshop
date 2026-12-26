// GPU cinema camera driver injected outside #root (or #stage) so cursor and captions stay crisp at 1x.
export const CAMERA_INIT_SCRIPT = () => {
  if (window.__lensCam) return;

  const getStage = () => document.getElementById('stage') || document.getElementById('root');

  const ensureOverlay = () => {
    if (document.getElementById('lens-overlay-root')) return;

    const style = document.createElement('style');
    style.id = 'lens-overlay-style';
    style.textContent = `
      html, body {
        overflow-x: hidden !important;
      }
      #root, #stage {
        transform-origin: 0 0;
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
        background: radial-gradient(circle at center, transparent 52%, rgba(0, 0, 0, 0.22) 100%);
        transition: opacity 380ms ease;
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
        transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
        filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.38));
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
        background: rgba(255, 255, 255, 0.2);
      }
      @keyframes lensRippleOut {
        to {
          transform: scale(3.4);
          opacity: 0;
        }
      }
      #lens-caption {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translate(-50%, 10px);
        opacity: 0;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        max-width: 82vw;
        padding: 9px 18px;
        border-radius: 9999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(12, 12, 14, 0.92);
        color: #fafafa;
        font-family: "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif;
        font-size: 13.5px;
        font-weight: 500;
        letter-spacing: -0.01em;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.28);
        transition: opacity 240ms ease, transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      #lens-caption.visible {
        opacity: 1;
        transform: translate(-50%, 0);
      }
      #lens-caption-tag {
        padding: 3px 8px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.15);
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
  };

  let camState = { scale: 1, tx: 0, ty: 0 };
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  const applyTransform = (scale, tx, ty, durationMs = 480) => {
    const stage = getStage();
    if (!stage) return;
    camState = { scale, tx, ty };
    stage.style.willChange = 'transform';
    stage.style.transition =
      durationMs > 0 ? `transform ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1)` : 'none';
    stage.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    const vignette = document.getElementById('lens-vignette');
    if (vignette) {
      vignette.classList.toggle('active', scale > 1.35);
    }
  };

  const getUnscaledRect = (el) => {
    const rect = el.getBoundingClientRect();
    const { scale, tx, ty } = camState;
    return {
      left: (rect.left - tx) / scale,
      top: (rect.top - ty) / scale,
      width: rect.width / scale,
      height: rect.height / scale,
    };
  };

  const moveCursor = (x, y, durationMs = 380) => {
    ensureOverlay();
    const cursor = document.getElementById('lens-cursor');
    if (!cursor) return;
    cursor.style.transition = `transform ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1)`;
    cursor.style.transform = `translate3d(${Math.round(x - 5)}px, ${Math.round(y - 3)}px, 0)`;
  };

  window.__lensCam = {
    init: ensureOverlay,
    moveCursor,
    focusElement(selector, scale = 2.6, durationMs = 500, verticalBias = 0.5, anchorX = 'center') {
      ensureOverlay();
      const el = document.querySelector(selector);
      if (!el) return null;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const box = getUnscaledRect(el);
      const cx =
        anchorX === 'left'
          ? box.left + Math.min(130, box.width * 0.25)
          : anchorX === 'right'
            ? box.left + box.width - Math.min(130, box.width * 0.25)
            : box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const targetScreenX = anchorX === 'left' ? vw * 0.28 : vw * 0.5;
      const rawTx = targetScreenX - cx * scale;
      const rawTy = vh * verticalBias - cy * scale;
      const tx = clamp(rawTx, vw - vw * scale, 0);
      const ty = clamp(rawTy, vh - vh * scale, 0);
      applyTransform(scale, tx, ty, durationMs);
      const screenX = cx * scale + tx;
      const screenY = cy * scale + ty;
      moveCursor(screenX, screenY, Math.max(260, durationMs - 60));
      return { x: screenX, y: screenY };
    },
    resetCamera(durationMs = 420) {
      ensureOverlay();
      applyTransform(1, 0, 0, durationMs);
      window.setTimeout(() => {
        const stage = getStage();
        if (stage && camState.scale === 1 && camState.tx === 0 && camState.ty === 0) {
          stage.style.transform = '';
          stage.style.willChange = '';
        }
      }, durationMs + 40);
    },
    rippleAt(x, y, light = false) {
      ensureOverlay();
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
      ensureOverlay();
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
