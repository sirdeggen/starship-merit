/**
 * The painted back layer. A soft painting is rasterised once into a canvas (per scene, hour
 * and size) and kept in a small cache, so a tap never repaints the sky. Toys stay vector.
 */

const MAX_CACHE = 6;

/** After the next frame is on screen (or soon, when frames are paused). */
function afterFrame() {
  return new Promise((resolve) => {
    const frame = globalThis.requestAnimationFrame || ((fn) => setTimeout(fn, 0));
    frame(() => setTimeout(resolve, 0));
    setTimeout(resolve, 250);
  });
}

/** Rasterise an SVG string into a canvas. Decoding finishes before the swap: no blank frame. */
export async function rasterBackdrop(svgString, width, height, { scale = 1 } = {}) {
  const img = new Image();
  img.decoding = 'async';
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
  if (img.decode) await img.decode();
  else await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
  // Drawing a painting is the slow part: the screen that asked for it shows first, then it fills in.
  await afterFrame();
  const canvas = document.createElement('canvas');
  canvas.className = 'tk-back';
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.setAttribute('aria-hidden', 'true');
  canvas.getContext('2d', { alpha: false }).drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Rooms carry hard edges (lanterns, rivets, frames) that want more pixels than a soft sky. */
const INTERIOR = /^(bridge|deck|eng|nav|lab|logroom|(station|crew):(engineering|navigation|science))[:]/;

export function backdropScale(key, dpr = 1) {
  return Math.min(INTERIOR.test(key) ? 1.5 : 1.25, Math.max(1, dpr || 1));
}

export function createBackdrop(host) {
  const cache = new Map();
  let shown = null;
  let token = 0;
  const scale = (key) => backdropScale(key, globalThis.devicePixelRatio || 1);

  // iOS frees a canvas's memory sooner once it has no pixels.
  function release(node) {
    if (node instanceof HTMLCanvasElement && !node.isConnected) {
      node.width = 0;
      node.height = 0;
    }
  }

  function remember(key, canvas) {
    cache.delete(key);
    cache.set(key, canvas);
    while (cache.size > MAX_CACHE) {
      const [oldest, node] = cache.entries().next().value;
      cache.delete(oldest);
      release(node);
    }
  }

  /** A painted canvas for a key (cached), or an inline SVG layer if rastering fails. */
  async function paint(key, width, height, painter) {
    const hit = cache.get(key);
    if (hit) {
      remember(key, hit);
      return hit;
    }
    const svgText = painter();
    try {
      const canvas = await rasterBackdrop(svgText, width, height, { scale: scale(key) });
      remember(key, canvas);
      return canvas;
    } catch {
      const layer = document.createElement('div');
      layer.className = 'tk-back';
      layer.innerHTML = svgText;
      remember(key, layer);
      return layer;
    }
  }

  return {
    paint,
    /** Show the painting for `key` behind the stage. Later calls win over slow earlier ones. */
    async show(key, width, height, painter) {
      if (shown === key && host.firstChild) return;
      const mine = ++token;
      shown = key;
      const canvas = await paint(key, width, height, painter);
      if (mine !== token) return;
      if (canvas.parentNode !== host) host.replaceChildren(canvas);
    },
    clear() {
      token += 1;
      shown = null;
      host.replaceChildren();
    },
    get key() {
      return shown;
    },
    destroy() {
      token += 1;
      host.replaceChildren();
      for (const node of cache.values()) release(node);
      cache.clear();
    },
  };
}
