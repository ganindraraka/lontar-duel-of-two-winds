// The three screenshot scenes behind ?shot=start|clash|ko. Each one plays the real rules forward
// from the opening bell with a deterministic autopilot — a local seeded generator decides when it
// swings, and every step is a fixed sixtieth of a second — so the same seed always frames the same
// instant: the title, a kick landing at range, and a knockout with its winner panel.

import { ROUND } from './config.js';

export function neutralInput() {
  return { left: false, right: false, jump: false, crouch: false, block: false, jab: false, kick: false, sweep: false };
}

/** A readable opponent: walk to its range, swing on a fixed beat, guard when the foe winds up. */
function pilot(match, index) {
  const state = match.state;
  const me = state.fighters[index];
  const foe = state.fighters[1 - index];
  const input = neutralInput();
  const distance = Math.abs(foe.x - me.x);
  const toward = foe.x > me.x ? 'right' : 'left';
  const away = toward === 'right' ? 'left' : 'right';

  if (distance > 96) input[toward] = true;
  else if (distance < 62) input[away] = true;

  const beat = (state.time + index * 5) % 13;
  if (distance <= me.moves.jab.reach && beat === 0) input.jab = true;
  else if (distance <= me.moves.kick.reach && beat === 5) input.kick = true;
  else if (distance <= me.moves.sweep.reach && beat === 9) input.sweep = true;

  if (foe.attack && distance <= foe.attack.reach + 10 && (state.time + index) % 17 < 4) input.block = true;
  return input;
}

function striking(state) {
  return state.fighters.some((fighter) => {
    if (!fighter.attack) return false;
    return fighter.attackFrame >= fighter.attack.startup && fighter.attackFrame <= fighter.attack.startup + fighter.attack.active;
  });
}

/** The one fighter whose strike is in its active window, or -1 when none or both are. */
function loneStriker(state) {
  const active = [];
  state.fighters.forEach((fighter, index) => {
    if (!fighter.attack) return;
    if (fighter.attackFrame >= fighter.attack.startup && fighter.attackFrame <= fighter.attack.startup + fighter.attack.active) active.push(index);
  });
  return active.length === 1 ? active[0] : -1;
}

function play(match, frames, stop) {
  for (let i = 0; i < frames; i += 1) {
    match.step([pilot(match, 0), pilot(match, 1)]);
    if (stop && stop(match.state)) return i + 1;
  }
  return frames;
}

/**
 * Put `match` in the named scene and leave it on the frame to capture. Any other name is the
 * title, so a stray query never leaves a blank canvas.
 */
export function stageShot(name, match) {
  match.toTitle();

  if (name === 'start') {
    for (let i = 0; i < 96; i += 1) match.step([neutralInput(), neutralInput()]);
    return 'title';
  }

  match.startMatch();

  if (name === 'clash') {
    const state = match.state;
    play(match, 1400, (s) => {
      if (s.phase === 'roundEnd' || s.phase === 'matchEnd') return true;
      const striker = loneStriker(s);
      if (striker < 0) return false;
      const attacker = s.fighters[striker];
      const defender = s.fighters[1 - striker];
      const gap = Math.abs(defender.x - attacker.x);
      return attacker.attack.kind === 'kick'
        && gap > attacker.attack.reach * 0.62
        && gap <= attacker.attack.reach
        && s.fighters[0].hp < 96 && s.fighters[1].hp < 96;
    });
    if (state.phase === 'intro') {
      while (match.state.phase === 'intro') match.step([neutralInput(), neutralInput()]);
    }
    return 'clash';
  }

  if (name === 'ko') {
    play(match, ROUND.seconds * 60 + 600, (s) => s.phase === 'roundEnd' || s.phase === 'matchEnd');
    // let the winner panel settle and the loser hit the ground
    for (let i = 0; i < 26; i += 1) match.step([neutralInput(), neutralInput()]);
    return 'ko';
  }

  for (let i = 0; i < 96; i += 1) match.step([neutralInput(), neutralInput()]);
  return 'title';
}
