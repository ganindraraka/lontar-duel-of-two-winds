// Every tuning number and colour of LONTAR in one place. The stage is a fixed 1280x720
// logical area; the renderer fits it to the window, so no rule depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 600, wall: 96 };

/** The simulation runs at a fixed 60 updates a second, whatever the display does. */
export const STEP = 1 / 60;

export const ROUND = {
  seconds: 60,
  winsNeeded: 2,
  introFrames: 80,
  endFrames: 150,
};

export const PHYSICS = { gravity: 0.92, groundFriction: 0.86 };

/** The two winds. Bayu is light and quick, Ranu is heavy and long. */
export const STATS = {
  bayu: {
    name: 'BAYU',
    title: 'Wind of the Valley',
    hp: 100,
    speed: 3.8,
    jump: 13.8,
    tint: '#3fc6d8',
    accent: '#ffd166',
    dark: '#0d3b4a',
  },
  ranu: {
    name: 'RANU',
    title: 'Wind of the Mountain',
    hp: 100,
    speed: 2.9,
    jump: 12.2,
    tint: '#e4572e',
    accent: '#f6f1d1',
    dark: '#4a140c',
  },
};

/**
 * Each fighter owns its move table, so the same button reaches differently in each pair of
 * hands: Bayu's jab reaches 86 px, Ranu's 70; Ranu's kick reaches 132 px but takes 11 frames of
 * startup against Bayu's 8. `reach` is the farthest centre-to-centre distance the strike lands
 * at; `startup`, `active` and `recovery` are frames.
 */
export const MOVES = {
  bayu: {
    jab: { key: 'jab', label: 'Jab', kind: 'jab', reach: 86, damage: 4, startup: 4, active: 3, recovery: 6, hitstun: 9, push: 6 },
    kick: { key: 'kick', label: 'Whirl Kick', kind: 'kick', reach: 118, damage: 9, startup: 8, active: 4, recovery: 13, hitstun: 13, push: 9 },
    sweep: { key: 'sweep', label: 'Reed Sweep', kind: 'sweep', reach: 100, damage: 6, startup: 9, active: 4, recovery: 15, hitstun: 16, push: 4, knockdown: true },
  },
  ranu: {
    jab: { key: 'jab', label: 'Hammer Jab', kind: 'jab', reach: 70, damage: 5, startup: 5, active: 3, recovery: 7, hitstun: 10, push: 7 },
    kick: { key: 'kick', label: 'Avalanche Kick', kind: 'kick', reach: 132, damage: 12, startup: 11, active: 5, recovery: 17, hitstun: 16, push: 11 },
    sweep: { key: 'sweep', label: 'Root Sweep', kind: 'sweep', reach: 106, damage: 8, startup: 12, active: 4, recovery: 18, hitstun: 18, push: 5, knockdown: true },
  },
};

/** A blocked strike costs this share of its damage (at least one point) and a short blockstun. */
export const CHIP = 0.16;
export const BLOCKSTUN = 8;

/** Frames both fighters freeze on a clean hit: the impact reads before anything moves again. */
export const HITSTOP = 7;

export const COLORS = {
  skyTop: '#080d1e',
  skyMid: '#241a3d',
  skyLow: '#6b2f4a',
  moon: '#ffe9c7',
  hillFar: '#1b2340',
  hillNear: '#111831',
  ground: '#1d2440',
  groundLine: '#2f3a60',
  ink: '#e9eef8',
  dim: '#9aa5bf',
  hp: '#7fe3a3',
  hpLow: '#f2b25c',
  hpCrit: '#ef5b5b',
  chip: '#ff8f6b',
  spark: '#ffe9a8',
};
