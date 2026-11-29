// The match: two fighters, three rounds at most, a sixty second clock, hit resolution, chip
// damage through a block, hitstop on impact, knockdowns, and the round and match winners.

import { FIELD, ROUND, CHIP, BLOCKSTUN, HITSTOP, STATS, MOVES, COLORS } from './config.js';
import { createFighter, placeFighter, stepFighter, startAttack, attackIsActive, STATE } from './fighter.js';
import { createRng } from './random.js';

const NEUTRAL = Object.freeze({});
const SEPARATION = 62;

export function createMatch(seed, sound) {
  const rng = createRng(seed);
  const fighters = [
    createFighter('bayu', STATS.bayu, MOVES.bayu),
    createFighter('ranu', STATS.ranu, MOVES.ranu),
  ];

  const state = {
    phase: 'title',
    round: 1,
    wins: [0, 0],
    timerFrames: ROUND.seconds * 60,
    phaseFrames: 0,
    hitstop: 0,
    shake: 0,
    time: 0,
    sparks: [],
    banner: { title: 'LONTAR', sub: 'Duel of Two Winds', tint: COLORS.ink },
    lastWinner: -1,
    matchWinner: -1,
    fighters,
    rng,
  };

  const say = (name, ...args) => {
    if (sound && typeof sound[name] === 'function') sound[name](...args);
  };

  function toTitle() {
    state.phase = 'title';
    state.round = 1;
    state.wins = [0, 0];
    state.timerFrames = ROUND.seconds * 60;
    state.phaseFrames = 0;
    state.hitstop = 0;
    state.shake = 0;
    state.sparks = [];
    state.lastWinner = -1;
    state.matchWinner = -1;
    state.banner = { title: 'LONTAR', sub: 'Duel of Two Winds', tint: COLORS.ink };
    placeFighter(fighters[0], 452, 1);
    placeFighter(fighters[1], 828, -1);
  }

  function resetRound() {
    placeFighter(fighters[0], 452, 1);
    placeFighter(fighters[1], 828, -1);
    state.timerFrames = ROUND.seconds * 60;
    state.sparks = [];
    state.hitstop = 0;
    state.shake = 0;
  }

  function startMatch() {
    toTitle();
    state.phase = 'intro';
    state.phaseFrames = ROUND.introFrames;
    state.banner = { title: 'ROUND 1', sub: 'FIGHT', tint: COLORS.ink };
  }

  function addSpark(x, y, big, tint) {
    const count = big ? 14 : 7;
    for (let i = 0; i < count; i += 1) {
      const angle = rng.range(-Math.PI, Math.PI);
      const speed = rng.range(1.4, big ? 8.5 : 5);
      state.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.8,
        age: 0,
        life: Math.round(rng.range(big ? 18 : 10, big ? 30 : 18)),
        big,
        tint: tint || COLORS.spark,
      });
    }
  }

  function resolveHits() {
    for (let i = 0; i < 2; i += 1) {
      const striker = fighters[i];
      const target = fighters[1 - i];
      if (!striker.attack || striker.hasHit || !attackIsActive(striker)) continue;
      const move = striker.attack;
      if (Math.abs(target.x - striker.x) > move.reach) continue;
      if (Math.sign(target.x - striker.x) !== striker.facing) continue;
      if (target.y > 96) continue;
      if (move.kind === 'jab' && target.crouching) continue;

      striker.hasHit = true;
      const blocked = target.blocking && !target.ko;
      const contactX = (striker.x + target.x) / 2;
      const contactY = FIELD.groundY - 78 - (target.y || 0) - (target.crouching ? 18 : 0);

      if (blocked) {
        const chip = Math.max(1, Math.round(move.damage * CHIP));
        target.hp = Math.max(0, target.hp - chip);
        target.blockstun = BLOCKSTUN;
        target.vx = striker.facing * move.push * 0.4;
        target.flash = 3;
        addSpark(contactX, contactY, false, '#bfe9ff');
        say('block');
      } else {
        target.hp = Math.max(0, target.hp - move.damage);
        target.hitstun = move.hitstun;
        target.blocking = false;
        target.crouching = false;
        target.vx = striker.facing * move.push;
        target.flash = 6;
        state.hitstop = HITSTOP;
        state.shake = Math.min(14, 4 + move.damage);
        addSpark(contactX, contactY, move.damage >= 8);
        say('hit');
        if (move.knockdown) {
          target.vy = 5.2;
          target.hitstun += 8;
          target.vx = striker.facing * move.push * 1.4;
        }
        if (target.hp <= 0) {
          target.ko = true;
          target.vy = 6;
          target.vx = striker.facing * 3.4;
          target.state = STATE.KO;
          say('ko');
        }
      }
    }
  }

  function separate() {
    const [a, b] = fighters;
    const gap = b.x - a.x;
    const dist = Math.abs(gap);
    if (dist >= SEPARATION) return;
    const push = (SEPARATION - dist) / 2;
    const dir = gap >= 0 ? 1 : -1;
    a.x = Math.max(FIELD.wall, a.x - dir * push);
    b.x = Math.min(FIELD.width - FIELD.wall, b.x + dir * push);
  }

  function endRound() {
    const [a, b] = fighters;
    let winner = -1;
    if (a.ko && b.ko) winner = -1;
    else if (a.ko) winner = 1;
    else if (b.ko) winner = 0;
    else if (a.hp !== b.hp) winner = a.hp > b.hp ? 0 : 1;

    if (winner >= 0) state.wins[winner] += 1;
    state.lastWinner = winner;
    state.phase = 'roundEnd';
    state.phaseFrames = ROUND.endFrames;
    const timeUp = !a.ko && !b.ko;
    const title = winner < 0
      ? `ROUND ${state.round} — DRAW`
      : `${fighters[winner].name} WINS ${timeUp ? 'ON TIME' : 'BY KNOCKOUT'}`;
    state.banner = {
      title,
      sub: `ROUND ${state.round} · ${state.wins[0]} — ${state.wins[1]}`,
      tint: winner < 0 ? COLORS.dim : fighters[winner].tint,
    };
    say('bell');
  }

  function advanceRound() {
    if (state.wins[0] >= ROUND.winsNeeded || state.wins[1] >= ROUND.winsNeeded) {
      const w = state.wins[0] > state.wins[1] ? 0 : 1;
      state.matchWinner = w;
      state.phase = 'matchEnd';
      state.phaseFrames = 0;
      state.banner = {
        title: `${fighters[w].name} WINS THE MATCH`,
        sub: `${state.wins[0]} — ${state.wins[1]} · ${fighters[w].title}`,
        tint: fighters[w].tint,
      };
      say('bell');
      return;
    }
    state.round += 1;
    resetRound();
    state.phase = 'intro';
    state.phaseFrames = ROUND.introFrames;
    state.banner = { title: `ROUND ${state.round}`, sub: 'FIGHT', tint: COLORS.ink };
  }

  function updateExtras() {
    for (const f of fighters) {
      if (f.ghostHp === undefined) f.ghostHp = f.hp;
      if (f.ghostHp > f.hp) f.ghostHp = Math.max(f.hp, f.ghostHp - 0.7);
      else f.ghostHp = f.hp;
    }
    for (let i = state.sparks.length - 1; i >= 0; i -= 1) {
      const s = state.sparks[i];
      s.age += 1;
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.32;
      s.vx *= 0.97;
      if (s.age >= s.life) state.sparks.splice(i, 1);
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.9);
  }

  function step(inputs) {
    state.time += 1;
    const pair = inputs || [NEUTRAL, NEUTRAL];

    if (state.phase === 'title' || state.phase === 'matchEnd') {
      for (let i = 0; i < 2; i += 1) stepFighter(fighters[i], pair[i] || NEUTRAL, fighters[1 - i]);
      updateExtras();
      return;
    }

    if (state.phase === 'intro') {
      state.phaseFrames -= 1;
      updateExtras();
      if (state.phaseFrames <= 0) state.phase = 'fight';
      return;
    }

    if (state.phase === 'roundEnd') {
      for (let i = 0; i < 2; i += 1) stepFighter(fighters[i], NEUTRAL, fighters[1 - i]);
      state.phaseFrames -= 1;
      updateExtras();
      if (state.phaseFrames <= 0) advanceRound();
      return;
    }

    if (state.hitstop > 0) {
      state.hitstop -= 1;
      updateExtras();
      return;
    }

    for (let i = 0; i < 2; i += 1) stepFighter(fighters[i], pair[i] || NEUTRAL, fighters[1 - i]);
    resolveHits();
    separate();
    state.timerFrames = Math.max(0, state.timerFrames - 1);
    updateExtras();

    if (state.phase !== 'fight') return;
    if (fighters[0].ko || fighters[1].ko || state.timerFrames <= 0) endRound();
  }

  toTitle();

  return {
    state,
    fighters,
    toTitle,
    startMatch,
    resetRound,
    step,
    secondsLeft: () => Math.ceil(state.timerFrames / 60),
  };
}
