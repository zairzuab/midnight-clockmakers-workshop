// Midnight Clockmaker's Workshop — game state and rules.
// Three levels, each a pair of workshop pictures. Click a difference in
// either panel to ring it on both. Hints cost points, misclicks cost
// ten seconds, and chained finds build a combo multiplier.

import { LEVELS, DETAILS } from './scenes.js';
import { sfxFind, sfxMiss, sfxHint, sfxClear, sfxBell, sfxTick } from './audio.js';

export const W = 1280;
export const H = 800;
export const PANEL_Y = 118;
export const LEFT_X = 24;
export const RIGHT_X = 652;

export function newGame() {
  return {
    screen: 'title',          // title | play | clear | win | timeup
    level: 0,
    found: new Set(),
    hintsLeft: 3,
    hintId: null,
    hintUntil: 0,
    score: 0,
    combo: 0,
    lastFindAt: 0,
    misses: 0,
    timeLeft: LEVELS[0].seconds,
    startedAt: 0,
    message: '',
    messageUntil: 0,
    marks: [],                // transient misclick X marks {side,x,y,until}
    shakeUntil: 0,
    levelScoreStart: 0,
    totalFound: 0,
  };
}

export function startLevel(g, idx, now) {
  g.level = idx;
  g.found = new Set();
  g.hintsLeft = 3;
  g.hintId = null;
  g.combo = 0;
  g.misses = 0;
  g.timeLeft = LEVELS[idx].seconds;
  g.startedAt = now;
  g.levelScoreStart = g.score;
  g.marks = [];
  g.screen = 'play';
  g.message = LEVELS[idx].sub;
  g.messageUntil = now + 2600;
}

export function remaining(g) {
  return LEVELS[g.level].diffs.length - g.found.size;
}

// A click in canvas space. Returns true if it hit a difference.
export function click(g, cx, cy, now) {
  if (g.screen === 'title') { startLevel(g, 0, now); return false; }
  if (g.screen === 'clear') {
    if (g.level + 1 < LEVELS.length) startLevel(g, g.level + 1, now);
    else { g.screen = 'win'; sfxBell(); }
    return false;
  }
  if (g.screen === 'win' || g.screen === 'timeup') {
    Object.assign(g, newGame());
    startLevel(g, 0, now);
    return false;
  }
  // play screen: figure out which panel, in panel coordinates
  let side = null, px = 0;
  if (cx >= LEFT_X && cx < LEFT_X + 604) { side = 'L'; px = cx - LEFT_X; }
  else if (cx >= RIGHT_X && cx < RIGHT_X + 604) { side = 'R'; px = cx - RIGHT_X; }
  const py = cy - PANEL_Y;
  if (!side || py < 0 || py > 560) return false;

  for (const id of LEVELS[g.level].diffs) {
    if (g.found.has(id)) continue;
    const d = DETAILS[id];
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r + 8) {
      g.found.add(id);
      g.totalFound++;
      g.combo = (now - g.lastFindAt < 6000) ? g.combo + 1 : 0;
      g.lastFindAt = now;
      const pts = 100 + g.combo * 25;
      g.score += pts;
      if (g.hintId === id) g.hintId = null;
      g.message = `Found: ${d.label}  (+${pts})`;
      g.messageUntil = now + 2400;
      sfxFind(g.combo);
      if (remaining(g) === 0) {
        const bonus = Math.round(g.timeLeft) * 2;
        g.score += bonus;
        g.screen = g.level + 1 < LEVELS.length ? 'clear' : 'win';
        if (g.screen === 'win') sfxBell(); else sfxClear();
        g.message = `Level clear! Time bonus +${bonus}`;
        g.messageUntil = now + 4000;
      }
      return true;
    }
  }
  // misclick
  g.misses++;
  g.combo = 0;
  g.timeLeft = Math.max(0, g.timeLeft - 10);
  g.marks.push({ side, x: px, y: py, until: now + 900 });
  g.shakeUntil = now + 320;
  g.message = 'Not a difference — minus ten seconds';
  g.messageUntil = now + 1800;
  sfxMiss();
  return false;
}

export function useHint(g, now) {
  if (g.screen !== 'play' || g.hintsLeft <= 0) return;
  const open = LEVELS[g.level].diffs.filter((id) => !g.found.has(id));
  if (!open.length) return;
  g.hintsLeft--;
  g.score = Math.max(0, g.score - 50);
  g.hintId = open[Math.floor(Math.random() * open.length)];
  g.hintUntil = now + 2600;
  g.message = 'The workshop whispers… (−50)';
  g.messageUntil = now + 1800;
  sfxHint();
}

let lastTickSecond = -1;

export function tick(g, now, dtMs) {
  if (g.screen !== 'play') return;
  g.timeLeft -= dtMs / 1000;
  const sec = Math.ceil(g.timeLeft);
  if (sec !== lastTickSecond) {
    lastTickSecond = sec;
    if (sec <= 10 && sec > 0) sfxTick();
  }
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    g.screen = 'timeup';
    g.message = 'The clock struck twelve';
    g.messageUntil = now + 4000;
  }
  g.marks = g.marks.filter((m) => m.until > now);
  if (g.hintId && now > g.hintUntil) g.hintId = null;
}

export function grade(g) {
  const total = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
  if (g.totalFound >= total && g.misses <= 3) return 'Master Clockmaker';
  if (g.totalFound >= total) return 'Journeyman of the Gears';
  if (g.totalFound >= total * 0.7) return 'Apprentice, promising';
  if (g.totalFound >= total * 0.4) return 'Winding-key novice';
  return 'Still learning to tell time';
}
