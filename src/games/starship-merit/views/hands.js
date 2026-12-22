/** A finger on a piece that turns or drifts. Pointer events, so two hands can hold two pieces. */

import { trackDrag } from '../../../kit/touch.js';

export function pieceCenter(node) {
  const box = node.getBoundingClientRect();
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
  };
}

/**
 * Follow one finger. A short press is a tap (`onTap`); a real drag calls `onDrag`
 * then `onRelease`. Returns `unbind`.
 */
export function followFinger(node, { onGrab, onDrag, onTap, onRelease } = {}) {
  if (!node?.addEventListener) return () => {};
  node.addEventListener('pointerdown', (event) => {
    if (event.cancelable) event.preventDefault();
  }, { passive: false });
  let last = 0;
  return trackDrag(node, {
    onStart(point) {
      last = performance.now();
      onGrab?.(point);
    },
    onMove(point) {
      const now = performance.now();
      const dt = now - last;
      last = now;
      onDrag?.(point, dt);
    },
    onEnd(point, info) {
      if (info?.moved) onRelease?.(point);
      else onTap?.(point);
    },
  });
}
