/**
 * Drag or tap samples. Every finger is tracked by pointerId, so two people can each carry a
 * sample at once. A short press without movement is a tap. A drop that is not taken, a
 * cancelled touch, or a lost capture floats the sample home.
 */

const MOVE = 10;
const MAX = 4;

export function createDrag({ layer, onTap, onDrop, onLift }) {
  const drags = new Map();
  const bound = new Map();

  function start(event, node) {
    if (drags.has(event.pointerId) || drags.size >= MAX || node.classList.contains('is-gone')) return;
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
    try {
      node.setPointerCapture(event.pointerId);
    } catch {
      // A finger lifted before capture: this is still a tap.
    }
    drags.set(event.pointerId, { node, id: node.dataset.id, x: event.clientX, y: event.clientY, ghost: null, pointerId: event.pointerId });
  }

  function move(event) {
    const drag = drags.get(event.pointerId);
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.ghost && Math.hypot(dx, dy) < MOVE) return;
    if (!drag.ghost) {
      const box = drag.node.getBoundingClientRect();
      const host = layer.getBoundingClientRect();
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'sm-ghost';
      drag.ghost.innerHTML = drag.node.innerHTML;
      drag.ghost.style.width = `${box.width}px`;
      drag.ghost.style.height = `${box.height}px`;
      drag.ghost.style.left = `${box.left - host.left}px`;
      drag.ghost.style.top = `${box.top - host.top}px`;
      layer.append(drag.ghost);
      drag.node.classList.add('is-lifted');
      onLift?.(drag.id);
    }
    drag.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.08)`;
  }

  function home(drag) {
    drag.node.classList.remove('is-lifted');
    if (!drag.ghost) return;
    const ghost = drag.ghost;
    ghost.classList.add('is-home');
    ghost.style.transform = 'translate3d(0, 0, 0) scale(1)';
    setTimeout(() => ghost.remove(), 260);
  }

  function end(event) {
    const drag = drags.get(event.pointerId);
    if (!drag) return;
    drags.delete(event.pointerId);
    try {
      drag.node.releasePointerCapture(event.pointerId);
    } catch {
      // Already released.
    }
    if (!drag.ghost) {
      onTap(drag.id, drag.node);
      return;
    }
    drag.ghost.style.visibility = 'hidden';
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('[data-drop]');
    const taken = target ? onDrop(drag.id, target.dataset.drop, drag.node) : false;
    if (taken) {
      drag.ghost.remove();
      drag.node.classList.remove('is-lifted');
    } else {
      drag.ghost.style.visibility = '';
      home(drag);
    }
  }

  function cancel(event) {
    const drag = drags.get(event.pointerId);
    if (!drag) return;
    drags.delete(event.pointerId);
    home(drag);
  }

  /** Every carried sample floats home (the log opened, or the job was put away). */
  function cancelAll() {
    for (const [pointerId, drag] of [...drags]) {
      drags.delete(pointerId);
      try {
        drag.node.releasePointerCapture(pointerId);
      } catch {
        // Already released.
      }
      home(drag);
    }
  }

  // A sample lifted out of the page (the log took the tray) no longer hears its own finger.
  const onLoose = (event) => {
    const drag = drags.get(event.pointerId);
    if (drag && !drag.node.isConnected) cancel(event);
  };
  const LOOSE = ['pointerup', 'pointercancel', 'lostpointercapture'];
  for (const type of LOOSE) window.addEventListener(type, onLoose, true);

  return {
    add(node) {
      const handlers = {
        pointerdown: (event) => start(event, node),
        pointermove: move,
        pointerup: end,
        pointercancel: cancel,
        lostpointercapture: (event) => {
          if (drags.get(event.pointerId)?.node === node) cancel(event);
        },
      };
      for (const [type, fn] of Object.entries(handlers)) node.addEventListener(type, fn, type === 'pointerdown' ? { passive: false } : undefined);
      bound.set(node, handlers);
    },
    cancelAll,
    destroy() {
      for (const type of LOOSE) window.removeEventListener(type, onLoose, true);
      for (const [node, handlers] of bound) {
        for (const [type, fn] of Object.entries(handlers)) node.removeEventListener(type, fn);
      }
      bound.clear();
      for (const drag of drags.values()) drag.ghost?.remove();
      drags.clear();
    },
  };
}
