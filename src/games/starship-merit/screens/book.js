// S20: the Log book, opened from the LOG key anywhere. It pauses what is under it and closes back to it.
import { h, key, bezel, px } from '../ui.js';
import { puzzlePic } from '../art/pics.js';
import { bust } from '../art/figure.js';
import { CAST } from '../../../cast.js';
import { CHAPTERS as ST, ROUND_LOGS, CHAPTER_NAMES } from '../story.js';
import { PUZ, storyOf, chapterOfPuzzle, chapterRow } from '../data.js';
import { outcome, listNames } from '../rules/round.js';
import { fill, textOf } from '../lines.js';
import { planetUrl } from '../art/planets.js';
import { isCompact, CKW, CKH } from '../layout.js';

const crewOfPuzzle = (p) => ST[chapterOfPuzzle(p)].crew;
export function openBook(env) {
  if (env.mode === 'book') return; const prevMode = env.mode; env.mode = 'book'; env.settled = false; let tab = 'log'; let page = 0;
  const veil = h('div', { class: 'bookveil' }); env.stage.append(veil);
  const close = () => { veil.remove(); env.resizeBook = null; env.mode = prevMode; env.settled = true; };
  const entries = () => {
    const out = []; const S = env.S;
    if (S.legacy) out.push({ k: 'legacy', n: S.legacy.jobs });
    for (const e of S.log) {
      if (e.k === 'puzzle') out.push({ k: 'puzzle', id: e.id });
      else if (e.k === 'round') { const r = S.rounds[e.id]; if (r) out.push({ k: 'round', id: e.id, r }); }
      else if (e.k === 'fix') out.push({ k: 'fix', id: e.id });
    }
    return out;
  };
  const stampsFor = (p) => { const helped = env.S.solved[p]?.helped || []; return [`<span class="st own" aria-label="Audrey's stamp">A</span>`, ...helped.map((c) => `<button type="button" class="st ${env.S.stamps[p]?.[c] ? 'inked' : 'blank'}" data-stamp="${p}:${c}" aria-label="${CAST[c].name}'s stamp, ${env.S.stamps[p]?.[c] ? 'inked' : 'blank. Press to ink.'}">${env.S.stamps[p]?.[c] ? CAST[c].name : '+'}</button>`)].join(''); };
  const rowHtml = (e) => {
    if (e.k === 'legacy') return `<div class="lrow"><div class="lpic"></div><div class="ltext"><b>Earlier voyages</b><br>Earlier entries: ${e.n} jobs kept.</div></div>`;
    if (e.k === 'puzzle') { const line = storyOf(e.id).log; const made = env.S.solved[e.id]?.made; return `<div class="lrow" data-say="${e.id}"><div class="lpic">${made !== undefined || true ? puzzlePic(e.id, made, 96) : ''}</div><div class="ltext">${fill(line, { route: (made?.legs || []).join(' ') }).text}</div><div class="lstamps">${stampsFor(e.id)}</div></div>`; }
    if (e.k === 'fix') return `<div class="lrow fix"><div class="lpic"></div><div class="ltext">${ST[e.id].round.fixLog.text}</div></div>`;
    const r = e.r; const set = new Set(r.checked); const branch = r.signed === 'all' ? 'all' : r.signed; const o = outcome(e.id, set, branch === 'claim' ? 'claim' : branch === 'truth' ? 'truth' : 'all');
    const fixLine = ST[e.id].round.fixLog.text; const lines = (o.lines || []).map((l) => l.text).filter((t) => t !== fixLine);
    const body = lines.map((t, i) => (i === 0 && r.claimed && r.corrected ? `<s class="struck">${t}</s>` : `<span>${t}</span>`)).join(' ');
    const fixed = r.corrected ? `<span class="gold">${o.scene === 'clear' ? ROUND_LOGS.correctClear.text : ST[e.id].round.correct.newLine}</span>` : '';
    return `<div class="lrow round${r.corrected ? ' corrected' : ''}"><div class="lpic"><span class="moon">${CHAPTER_NAMES[e.id]}</span></div><div class="ltext"><b>Night round, ${CHAPTER_NAMES[e.id]}</b><br>${body} ${fixed}</div></div>`;
  };
  const factCards = () => env.S.facts.map((k) => { const [pid, fid] = k.split('.'); const st = storyOf(pid); const f = (st.facts || []).find((x, i) => String(x.id ?? i) === fid); return f ? { pid, f } : null; }).filter(Boolean);
  function build() {
    const { w, h: hh, inset } = env.size(); veil.replaceChildren(); const land = w > hh; const compact = isCompact(w, hh);
    const per = compact ? (w >= 760 ? 2 : 1) : land ? 3 : 4; const list = tab === 'log' ? entries() : factCards(); const spread = land && !compact ? 2 : 1; const pages = Math.max(1, Math.ceil(list.length / per)); const maxPage = Math.max(0, Math.ceil(pages / spread) - 1); page = Math.min(page, maxPage);
    const bw = compact ? w - 104 - 22 - CKW - 8 - inset.left - inset.right : land ? Math.min(980, w - 40) : Math.min(720, w - 24); const bh = compact ? hh - 9 - 56 - 9 - inset.bottom : hh - 132 - inset.bottom - 124; const bx = compact ? 104 + inset.left : (w - bw) / 2; const by = compact ? 9 + 56 : 118;
    const book = h('div', { class: 'bookbox', style: { left: px(bx), top: px(by), width: px(bw), height: px(bh) } });
    for (let s = 0; s < spread; s++) {
      const slice = list.slice((page * spread + s) * per, (page * spread + s + 1) * per); const pg = h('div', { class: 'bpage', style: { width: px(land ? (bw - 60) / 2 : bw - 44) } });
      if (tab === 'log') pg.innerHTML = slice.map(rowHtml).join('') || (s === 0 && !list.length ? '<div class="lrow"><div class="ltext"><i>The log is empty. The first job is on deck four.</i></div></div>' + [0, 1].map(() => '<div class="lrow ghost" aria-hidden="true"><div class="lpic"></div><div class="ltext"><span class="gl"></span><span class="gl s"></span></div><div class="lstamps"><span class="st"></span></div></div>').join('') : '');
      else slice.forEach(({ pid, f }) => { const img = planetUrl('earth', 70, { spin: 0.2 }); pg.append(h('button', { type: 'button', class: 'frow', 'aria-label': `Hear: ${f.text}`, html: `<span class="fpic"><b style="background:${{ wire: '#FFC93C', earth: '#2FD3E6', beads: '#E8B33A', phases: '#BFD8FF', window: '#FFA35C', drift: '#FF6A1F', chart: '#8CF3FF', evidence: '#5BE08A', orbit: '#F0D9A0' }[PUZ[pid].family]}"></b></span><span class="ftext">${f.text}</span><small>${CAST[f.who]?.name || 'Horizon'}</small>`, onpointerdown: (e) => { e.preventDefault(); env.say(f); } })); void img; });
      book.append(pg);
    }
    veil.append(book);
    const tabs = ['log', 'facts'].map((t) => h('button', { type: 'button', class: `btab${tab === t ? ' on' : ''}`, 'data-rect': `tab:${t}`, 'aria-label': t === 'log' ? 'Log entries' : 'Discoveries', onpointerdown: (e) => { e.preventDefault(); tab = t; page = 0; build(); } }, t === 'log' ? 'LOG' : 'FACTS')); tabs.forEach((t, i) => { t.style.left = px(Math.max(bx + 24, 14 + inset.left + 100) + i * (w < 520 ? 100 : 120)); t.style.top = px(by - (compact ? 56 : 60)); if (w < 520) t.style.width = px(94); if (compact) { t.style.left = px(bx + i * 124); t.style.height = '56px'; } veil.append(t); });
    const back = key({ name: 'bookBack', label: 'BACK', icon: 'back', size: 72, aria: 'Close the log book', onPress: close }); if (compact) { back.style.left = `${w - 22 - inset.right - CKW}px`; back.style.top = `${9 + inset.top}px`; } else { back.style.left = `${w - 10 - inset.right - 80}px`; back.style.top = '10px'; }
    const prev = key({ name: 'prevPage', label: 'PAGE', icon: 'prev', size: 72, aria: 'Page back', quiet: page === 0, onPress: () => { if (page > 0) { page--; build(); } } }); const next = key({ name: 'nextPage', label: 'PAGE', icon: 'next', size: 72, aria: 'Page forward', quiet: page >= maxPage, onPress: () => { if (page < maxPage) { page++; build(); } } });
    if (compact) { prev.style.left = next.style.left = `${w - 22 - inset.right - CKW}px`; prev.style.top = `${9 + inset.top + CKH + 7}px`; next.style.top = `${9 + inset.top + 2 * (CKH + 7)}px`; } else { prev.style.left = `${bx}px`; next.style.left = `${bx + bw - 72}px`; prev.style.top = next.style.top = `${hh - 124 - inset.bottom}px`; }
    const home = key({ name: 'home', label: 'HOME', icon: 'home', size: 72, aria: 'Home', onPress: () => env.onHome() }); home.style.left = `${(compact ? 22 : 14) + inset.left}px`; home.style.top = `${compact ? 9 + inset.top : 10}px`;
    veil.append(home, back, prev, next, bezel());
    for (const r of veil.querySelectorAll('[data-say]')) r.addEventListener('pointerdown', () => env.say(storyOf(r.dataset.say).log));
    for (const s of veil.querySelectorAll('[data-stamp]')) s.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); const [p, c] = s.dataset.stamp.split(':'); if (!env.S.stamps[p]?.[c]) { env.update((S2) => { (S2.stamps[p] ||= {})[c] = true; }); env.sounds.play('stamp'); build(); } });
  }
  build(); env.resizeBook = build; setTimeout(() => { env.settled = true; }, 360);
  veil._rebuild = build;
}
void chapterRow; void listNames; void textOf; void bust;
