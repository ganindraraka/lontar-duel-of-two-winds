// Boot: fit the canvas, read the ?shot= scene when a screenshot is being taken, or run the live
// match — a fixed-step loop, the keyboard map for both players, and the title and rematch keys.

import { FIELD, STEP } from './config.js';
import { createMatch } from './combat.js';
import { createAudio } from './audio.js';
import { drawScene } from './render.js';
import { stageShot, neutralInput } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const audio = createAudio();
const match = createMatch(seed, audio);

function fitCanvas() {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
}

fitCanvas();
window.addEventListener('resize', () => {
  fitCanvas();
  if (shotName) drawScene(ctx, match.state);
});

if (shotName) {
  stageShot(shotName, match);
  drawScene(ctx, match.state);
  document.title = `LONTAR — ${shotName}`;
} else {
  const KEYS = {
    KeyA: [0, 'left'],
    KeyD: [0, 'right'],
    KeyW: [0, 'jump'],
    KeyS: [0, 'crouch'],
    KeyF: [0, 'jab'],
    KeyG: [0, 'kick'],
    KeyH: [0, 'sweep'],
    KeyJ: [0, 'block'],
    ArrowLeft: [1, 'left'],
    ArrowRight: [1, 'right'],
    ArrowUp: [1, 'jump'],
    ArrowDown: [1, 'crouch'],
    KeyK: [1, 'jab'],
    KeyL: [1, 'kick'],
    Semicolon: [1, 'sweep'],
    Quote: [1, 'block'],
  };

  const held = [neutralInput(), neutralInput()];

  function advance() {
    audio.unlock();
    if (match.state.phase === 'title' || match.state.phase === 'matchEnd') {
      match.startMatch();
      status.textContent = 'Round 1. Fight.';
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Enter' || event.code === 'Space') {
      advance();
      event.preventDefault();
      return;
    }
    const bind = KEYS[event.code];
    if (!bind) return;
    held[bind[0]][bind[1]] = true;
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    const bind = KEYS[event.code];
    if (!bind) return;
    held[bind[0]][bind[1]] = false;
    event.preventDefault();
  });

  window.addEventListener('pointerdown', advance);

  let last = 0;
  let accumulator = 0;

  function frame(now) {
    if (last === 0) last = now;
    let delta = (now - last) / 1000;
    last = now;
    if (delta > 0.2) delta = 0.2;
    accumulator += delta;
    let steps = 0;
    while (accumulator >= STEP && steps < 6) {
      match.step(held);
      accumulator -= STEP;
      steps += 1;
    }
    drawScene(ctx, match.state);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
  status.textContent = 'Press Enter or click to fight. Player one: A, D, W, S, F, G, H, J. Player two: arrow keys, K, L, semicolon, quote.';
}
