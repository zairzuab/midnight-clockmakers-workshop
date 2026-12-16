// Boot, input wiring and staged screenshot scenes.
// ?shot=cover|play|found|win renders a real game state for the
// dossier screenshots; normal play starts on the title overlay.

import { newGame, startLevel, click, useHint, tick, W, H } from './game.js';
import { render } from './render.js';
import { setSound, soundOn } from './audio.js';
import { LEVELS } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const g = newGame();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const now0 = performance.now();

if (shot === 'cover') {
  // Mid-hunt on level 1: four rings found, six still hiding.
  startLevel(g, 0, now0 - 40000);
  g.found = new Set(LEVELS[0].diffs.slice(0, 4));
  g.totalFound = 4;
  g.score = 475;
  g.combo = 2;
  g.timeLeft = 187;
  g.message = 'Found: the cat wandered off  (+150)';
  g.messageUntil = now0 + 60000;
} else if (shot === 'play') {
  startLevel(g, 1, now0 - 20000);
  g.found = new Set(LEVELS[1].diffs.slice(0, 3));
  g.totalFound = 13;
  g.score = 1625;
  g.timeLeft = 231;
  g.hintsLeft = 2;
  g.message = '';
  g.messageUntil = 0;
} else if (shot === 'found') {
  startLevel(g, 2, now0 - 60000);
  g.found = new Set(LEVELS[2].diffs.slice(0, 8));
  g.totalFound = 29;
  g.score = 3100;
  g.combo = 4;
  g.timeLeft = 142;
  g.hintId = LEVELS[2].diffs[9];
  g.hintUntil = now0 + 60000;
  g.message = 'Found: the candle went out  (+200)';
  g.messageUntil = now0 + 60000;
} else if (shot === 'win') {
  startLevel(g, 2, now0 - 90000);
  g.found = new Set(LEVELS[2].diffs);
  g.totalFound = 33;
  g.score = 4280;
  g.misses = 2;
  g.timeLeft = 96;
  g.screen = 'win';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  if (!shot) tick(g, now, dt);
  render(ctx, g, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = canvasPos(ev);
  click(g, x, y, performance.now());
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint(g, now);
  else if (k === 'm') setSound(!soundOn());
  else if (k === 'r') {
    const score = g.screen === 'play' ? g.levelScoreStart : 0;
    Object.assign(g, newGame());
    g.score = score;
    startLevel(g, 0, now);
  } else if (k === ' ' || k === 'enter') {
    click(g, W / 2, H / 2, now);
  }
});

const status = document.getElementById('status');
setInterval(() => {
  if (status) {
    status.textContent =
      `Level ${g.level + 1}, ${g.found.size} found, score ${g.score}`;
  }
}, 1000);
