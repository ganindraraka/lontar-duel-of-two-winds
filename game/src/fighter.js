// One fighter's body and state machine: standing, walking, crouching, jumping, blocking, three
// strikes with their own startup and recovery, hitstun, blockstun and a knockout. Hit detection
// lives in combat.js; this file only moves the body and decides what it is doing.

import { FIELD, PHYSICS, HITSTOP } from './config.js';

export const STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  CROUCH: 'crouch',
  BLOCK: 'block',
  ATTACK: 'attack',
  HIT: 'hit',
  KO: 'ko',
};

export function createFighter(key, stats, moves) {
  return {
    key,
    name: stats.name,
    title: stats.title,
    tint: stats.tint,
    accent: stats.accent,
    dark: stats.dark,
    speed: stats.speed,
    jumpSpeed: stats.jump,
    moves,
    maxHp: stats.hp,
    hp: stats.hp,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    state: STATE.IDLE,
    attack: null,
    attackFrame: 0,
    hasHit: false,
    hitstun: 0,
    blockstun: 0,
    ko: false,
    crouching: false,
    blocking: false,
    walkDir: 1,
    walkPhase: 0,
    flash: 0,
    lastInput: {},
    landed: true,
  };
}

export function placeFighter(fighter, x, facing) {
  fighter.x = x;
  fighter.y = 0;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.facing = facing;
  fighter.hp = fighter.maxHp;
  fighter.state = STATE.IDLE;
  fighter.attack = null;
  fighter.attackFrame = 0;
  fighter.hasHit = false;
  fighter.hitstun = 0;
  fighter.blockstun = 0;
  fighter.ko = false;
  fighter.crouching = false;
  fighter.blocking = false;
  fighter.walkPhase = 0;
  fighter.flash = 0;
  fighter.lastInput = {};
  fighter.landed = true;
}

export function canAct(fighter) {
  return !fighter.ko && fighter.attack === null && fighter.hitstun <= 0 && fighter.blockstun <= 0;
}

export function startAttack(fighter, key) {
  if (!canAct(fighter)) return false;
  const move = fighter.moves[key];
  if (!move) return false;
  fighter.attack = move;
  fighter.attackFrame = 0;
  fighter.hasHit = false;
  fighter.state = STATE.ATTACK;
  fighter.blocking = false;
  fighter.crouching = false;
  return true;
}

/** Frames an attack stays on screen, startup and active and recovery together. */
export function attackLength(move) {
  return move.startup + move.active + move.recovery;
}

export function activeFrames(move) {
  return { from: move.startup, to: move.startup + move.active };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function stepFighter(fighter, input, foe) {
  fighter.flash = Math.max(0, fighter.flash - 1);

  if (fighter.ko) {
    fighter.state = STATE.KO;
    fighter.vx *= PHYSICS.groundFriction;
    fighter.x = clamp(fighter.x + fighter.vx, FIELD.wall, FIELD.width - FIELD.wall);
    if (fighter.y > 0) {
      fighter.y = Math.max(0, fighter.y + fighter.vy);
      fighter.vy -= PHYSICS.gravity;
    }
    fighter.lastInput = { ...input };
    return;
  }

  if (fighter.hitstun > 0) {
    fighter.hitstun -= 1;
    fighter.state = STATE.HIT;
    fighter.x = clamp(fighter.x + fighter.vx, FIELD.wall, FIELD.width - FIELD.wall);
    fighter.vx *= PHYSICS.groundFriction;
    if (fighter.hitstun === 0) fighter.state = STATE.IDLE;
    fighter.lastInput = { ...input };
    return;
  }

  if (fighter.blockstun > 0) {
    fighter.blockstun -= 1;
    fighter.state = STATE.BLOCK;
    fighter.blocking = true;
    fighter.x = clamp(fighter.x + fighter.vx, FIELD.wall, FIELD.width - FIELD.wall);
    fighter.vx *= PHYSICS.groundFriction;
    fighter.lastInput = { ...input };
    return;
  }

  if (fighter.attack) {
    fighter.attackFrame += 1;
    if (fighter.attackFrame >= attackLength(fighter.attack)) {
      fighter.attack = null;
      fighter.attackFrame = 0;
      fighter.state = fighter.y > 0 ? STATE.JUMP : STATE.IDLE;
    }
    fighter.x = clamp(fighter.x + fighter.vx, FIELD.wall, FIELD.width - FIELD.wall);
    fighter.vx *= PHYSICS.groundFriction;
    if (fighter.y > 0) {
      fighter.y = Math.max(0, fighter.y + fighter.vy);
      fighter.vy -= PHYSICS.gravity;
    }
    fighter.lastInput = { ...input };
    return;
  }

  const grounded = fighter.y <= 0.01;
  fighter.facing = foe.x >= fighter.x ? 1 : -1;
  fighter.blocking = grounded && !!input.block;
  fighter.crouching = grounded && !fighter.blocking && !!input.crouch;

  if (fighter.blocking) {
    fighter.state = STATE.BLOCK;
  } else {
    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;
    if (dir !== 0 && !fighter.crouching) {
      fighter.x += dir * fighter.speed;
      fighter.walkDir = dir;
      fighter.walkPhase += 0.24;
      fighter.state = grounded ? STATE.WALK : STATE.JUMP;
    } else if (dir !== 0) {
      fighter.x += dir * fighter.speed * 0.4;
      fighter.walkDir = dir;
      fighter.walkPhase += 0.12;
      fighter.state = STATE.CROUCH;
    } else {
      fighter.state = grounded ? (fighter.crouching ? STATE.CROUCH : STATE.IDLE) : STATE.JUMP;
    }

    if (grounded && input.jump && !fighter.lastInput.jump) {
      fighter.vy = fighter.jumpSpeed;
      fighter.state = STATE.JUMP;
    }
  }

  if (input.jab && !fighter.lastInput.jab) startAttack(fighter, 'jab');
  else if (input.kick && !fighter.lastInput.kick) startAttack(fighter, 'kick');
  else if (input.sweep && !fighter.lastInput.sweep) startAttack(fighter, 'sweep');

  if (fighter.y > 0 || fighter.vy !== 0) {
    fighter.y += fighter.vy;
    fighter.vy -= PHYSICS.gravity;
    if (fighter.y <= 0) {
      fighter.y = 0;
      fighter.vy = 0;
    }
  }

  fighter.x = clamp(fighter.x, FIELD.wall, FIELD.width - FIELD.wall);
  fighter.lastInput = { ...input };
}

/** Whether a strike's active window is open this frame. */
export function attackIsActive(fighter) {
  if (!fighter.attack) return false;
  const { from, to } = activeFrames(fighter.attack);
  return fighter.attackFrame >= from && fighter.attackFrame <= to;
}

export { HITSTOP };
