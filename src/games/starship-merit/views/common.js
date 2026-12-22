/** Small DOM helpers shared by the views. */

export function el(tag, className = '', html = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html) node.innerHTML = html;
  return node;
}

/** A square board centred in the stage; children are placed in 0..100 board units. */
export function boardSquare(scene) {
  const board = el('div', 'sm-board');
  const square = el('div', 'sm-square');
  board.append(square);
  scene.append(board);
  return square;
}

export function place(node, x, y) {
  node.style.left = `${x}%`;
  node.style.top = `${y}%`;
}

/** Restart a one-shot CSS animation class on an element (transform/opacity keyframes only). */
export function pulse(node, className) {
  if (!node) return;
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}

export function centerOf(node, stage) {
  if (!node || !stage) return null;
  const a = node.getBoundingClientRect();
  const b = stage.getBoundingClientRect();
  return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2];
}

export const HINT_CLASS = 'is-hint';

export function markHint(nodes) {
  for (const node of nodes.filter(Boolean)) pulse(node, HINT_CLASS);
}

export function clearHints(root) {
  for (const node of root.querySelectorAll(`.${HINT_CLASS}, .is-call`)) node.classList.remove(HINT_CLASS, 'is-call');
}
