import { bindPress } from './press.js';

/** Wooden-block colors. A game may set `tone` to one of these; otherwise the shelf cycles them. */
export const TILE_TONES = ['sky', 'sage', 'ochre', 'clay', 'oak', 'birch'];

export function tileTone(game, index) {
  if (game && TILE_TONES.includes(game.tone)) return game.tone;
  const n = TILE_TONES.length;
  return TILE_TONES[((index % n) + n) % n];
}

/**
 * Columns and rows so every tile stays on screen.
 * Portrait prefers fewer, larger blocks. Landscape spreads them in a short shelf.
 */
export function tileGrid(count, landscape) {
  const n = Math.max(0, count | 0);
  const cols = landscape
    ? (n <= 3 ? Math.max(n, 1) : n <= 6 ? 3 : n <= 12 ? 4 : 5)
    : (n <= 1 ? 1 : n <= 4 ? 2 : 3);
  const rows = Math.max(1, Math.ceil((n || 1) / cols));
  return { cols, rows };
}

export function showHub(root, { games, audio, onPlay }) {
  const hub = document.createElement('section');
  hub.className = 'hub';
  const portrait = tileGrid(games.length, false);
  const landscape = tileGrid(games.length, true);
  hub.style.setProperty('--p-cols', String(portrait.cols));
  hub.style.setProperty('--p-rows', String(portrait.rows));
  hub.style.setProperty('--l-cols', String(landscape.cols));
  hub.style.setProperty('--l-rows', String(landscape.rows));
  hub.innerHTML = `
    <header class="hub-head">
      <div class="hub-mark" aria-hidden="true">${MARK}</div>
      <h1>Sparkle Games</h1>
    </header>
    <div class="tiles"></div>
  `;

  const tiles = hub.querySelector('.tiles');
  games.forEach((game, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.dataset.tone = tileTone(game, index);
    const face = document.createElement('span');
    face.className = 'tile-face';
    const icon = document.createElement('span');
    icon.className = 'tile-icon';
    icon.innerHTML = game.icon;
    const name = document.createElement('span');
    name.className = 'tile-name';
    name.textContent = game.name;
    face.append(icon);
    button.append(face, name);
    bindPress(button, () => {
      audio.unlockFromGesture();
      onPlay(game);
    });
    tiles.appendChild(button);
  });

  root.replaceChildren(hub);
  return {
    destroy() {
      if (hub.isConnected) hub.remove();
    },
  };
}

const MARK = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <ellipse cx="30" cy="50" rx="20" ry="8" fill="#9DB08F"/>
  <rect x="18" y="36" width="24" height="16" fill="#F5EFE4"/>
  <polygon points="14,38 30,22 46,38" fill="#C9A77C"/>
  <rect x="27" y="42" width="6" height="10" fill="#5E4632"/>
  <circle cx="48" cy="16" r="7" fill="#D4A857"/>
</svg>`;
