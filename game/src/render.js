// All the drawing: the night hilltop, the two fighters (every limb drawn in code, no images),
// hit sparks, the health bars, the round pips, the clock, and the title and winner panels.

import { FIELD, COLORS, ROUND } from './config.js';
import { STATE } from './fighter.js';

const FONT = 'system-ui, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawScene(ctx, state) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  ctx.save();
  if (state.shake > 0.4) {
    const sx = Math.sin(state.time * 1.9) * state.shake * 0.32;
    const sy = Math.cos(state.time * 2.3) * state.shake * 0.22;
    ctx.translate(sx, sy);
  }
  drawSky(ctx, state);
  drawRidges(ctx, state);
  drawGround(ctx, state);
  for (const fighter of state.fighters) drawFighter(ctx, fighter, state);
  drawSparks(ctx, state);
  ctx.restore();
  drawHud(ctx, state);
  drawOverlays(ctx, state);
}

function drawSky(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY + 40);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  for (let i = 0; i < 70; i += 1) {
    const x = (i * 173 + 41) % FIELD.width;
    const y = ((i * i * 37) % 330) + 24;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.012 + i));
    ctx.globalAlpha = 0.28 + 0.5 * twinkle;
    ctx.fillStyle = i % 7 === 0 ? '#ffd9a8' : '#dfe8ff';
    ctx.fillRect(x, y, i % 5 === 0 ? 2.6 : 1.7, i % 5 === 0 ? 2.6 : 1.7);
  }
  ctx.globalAlpha = 1;

  const glow = ctx.createRadialGradient(1016, 152, 10, 1016, 152, 150);
  glow.addColorStop(0, 'rgba(255,233,199,0.30)');
  glow.addColorStop(1, 'rgba(255,233,199,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(860, 0, 340, 320);

  ctx.fillStyle = COLORS.moon;
  ctx.beginPath();
  ctx.arc(1016, 152, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,170,150,0.18)';
  ctx.beginPath();
  ctx.arc(998, 138, 13, 0, Math.PI * 2);
  ctx.arc(1036, 170, 9, 0, Math.PI * 2);
  ctx.fill();
}

function ridgePath(ctx, baseY, amp, phase, step) {
  ctx.beginPath();
  ctx.moveTo(-20, FIELD.height);
  for (let x = -20; x <= FIELD.width + 20; x += step) {
    const y = baseY + Math.sin(x * 0.0032 + phase) * amp + Math.sin(x * 0.0091 + phase * 2.2) * amp * 0.36;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(FIELD.width + 20, FIELD.height);
  ctx.closePath();
}

function drawRidges(ctx, state) {
  const drift = Math.sin(state.time * 0.004) * 6;
  ctx.fillStyle = COLORS.hillFar;
  ridgePath(ctx, 452, 26, 1.4 + drift * 0.01, 18);
  ctx.fill();

  ctx.fillStyle = COLORS.hillNear;
  ridgePath(ctx, 518, 18, 3.1 + drift * 0.02, 14);
  ctx.fill();

  ctx.strokeStyle = 'rgba(10,14,28,0.65)';
  ctx.lineWidth = 5;
  for (const base of [88, 126, 1176, 1214]) {
    const sway = Math.sin(state.time * 0.02 + base) * 3;
    ctx.beginPath();
    ctx.moveTo(base, FIELD.groundY + 8);
    ctx.quadraticCurveTo(base + sway, FIELD.groundY - 120, base + sway * 1.8, 430);
    ctx.stroke();
    for (let y = 470; y < FIELD.groundY; y += 46) {
      ctx.beginPath();
      ctx.moveTo(base + sway * 0.6, y);
      ctx.lineTo(base + 16 + sway, y - 12);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 211 + state.time * (0.25 + (i % 5) * 0.06)) % (FIELD.width + 120)) - 60;
    const y = 300 + ((i * 97) % 260) + Math.sin(state.time * 0.03 + i) * 8;
    ctx.globalAlpha = 0.10 + (i % 4) * 0.03;
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGround(ctx, state) {
  const ground = ctx.createLinearGradient(0, FIELD.groundY - 10, 0, FIELD.height);
  ground.addColorStop(0, '#2a3358');
  ground.addColorStop(0.25, COLORS.ground);
  ground.addColorStop(1, '#0b1020');
  ctx.fillStyle = ground;
  ctx.fillRect(0, FIELD.groundY - 6, FIELD.width, FIELD.height - FIELD.groundY + 6);

  ctx.strokeStyle = COLORS.groundLine;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY - 4);
  ctx.lineTo(FIELD.width, FIELD.groundY - 4);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(120,140,200,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const y = FIELD.groundY + 24 + i * 13;
    ctx.beginPath();
    ctx.moveTo(60 + i * 18, y);
    ctx.lineTo(FIELD.width - 120 - i * 22, y);
    ctx.stroke();
  }

  for (const fighter of state.fighters) {
    ctx.fillStyle = 'rgba(4,7,16,0.45)';
    ctx.beginPath();
    ctx.ellipse(fighter.x, FIELD.groundY + 4, 46 - fighter.y * 0.08, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function limb(ctx, points, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.stroke();
}

function attackExtension(fighter) {
  const move = fighter.attack;
  if (!move) return 0;
  const frame = fighter.attackFrame;
  if (frame < move.startup) return (frame / Math.max(1, move.startup)) * 0.32;
  if (frame <= move.startup + move.active) return 1;
  const out = (frame - move.startup - move.active) / Math.max(1, move.recovery);
  return Math.max(0, 1 - out);
}

function drawFighter(ctx, fighter, state) {
  const crouched = fighter.crouching || fighter.state === STATE.CROUCH;
  const ratio = crouched ? 0.8 : 1;
  const feetY = FIELD.groundY - fighter.y;
  const hipY = feetY - 54 * ratio;
  const shoulderY = feetY - 94 * ratio;
  const headY = feetY - 112 * ratio;
  const thick = fighter.key === 'ranu' ? 15 : 11;
  const armThick = fighter.key === 'ranu' ? 12 : 9;
  const bob = fighter.state === STATE.WALK ? Math.sin(fighter.walkPhase) : Math.sin(state.time * 0.06 + (fighter.key === 'ranu' ? 1.7 : 0));

  ctx.save();
  if (fighter.ko) {
    ctx.translate(fighter.x, FIELD.groundY - 12);
    ctx.rotate(-fighter.facing * 1.42);
    ctx.translate(0, -6);
  } else {
    ctx.translate(fighter.x, 0);
  }

  const lean = fighter.state === STATE.HIT ? -fighter.facing * 7 : 0;
  const sway = fighter.state === STATE.WALK ? bob * 2 : bob * 1.2;
  const hipX = lean * 0.4 + sway * 0.3;
  const shoulderX = lean + sway * 0.6;

  if (fighter.flash > 0) {
    ctx.shadowColor = '#fff6d8';
    ctx.shadowBlur = 18;
  }

  // legs
  const walkSwing = fighter.state === STATE.WALK ? Math.sin(fighter.walkPhase) * 22 : 0;
  const frontFootX = fighter.facing * 16 + walkSwing;
  const backFootX = -fighter.facing * 18 - walkSwing;
  const airborne = fighter.y > 4;
  limb(ctx, [hipX, hipY, hipX + fighter.facing * 12, hipY + 26, airborne ? hipX + 8 : frontFootX, airborne ? hipY + 40 : feetY - 4], thick * 0.92, fighter.tint);
  limb(ctx, [hipX, hipY, hipX - fighter.facing * 10, hipY + 24, airborne ? hipX - 10 : backFootX, airborne ? hipY + 38 : feetY - 4], thick * 0.92, shade(fighter.dark, 1.08));

  // torso
  limb(ctx, [hipX, hipY, shoulderX, shoulderY], thick * 1.25, fighter.tint);
  // sash
  ctx.strokeStyle = fighter.accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hipX - 12, hipY - 6);
  ctx.lineTo(hipX + 14, hipY + 2);
  ctx.stroke();

  // head
  ctx.fillStyle = fighter.tint;
  ctx.beginPath();
  ctx.arc(shoulderX + fighter.facing * 2, headY, fighter.key === 'ranu' ? 15 : 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fighter.accent;
  ctx.fillRect(shoulderX + fighter.facing * 2 - 14, headY - 12, 28, 5);
  if (fighter.key === 'bayu') {
    ctx.strokeStyle = fighter.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 12, headY - 6);
    ctx.quadraticCurveTo(shoulderX - 34, headY + 4 + Math.sin(state.time * 0.12) * 5, shoulderX - 46, headY + 18);
    ctx.stroke();
  }

  // arms
  const ext = attackExtension(fighter);
  const move = fighter.attack;
  const strikeReach = move ? move.reach * 0.56 : 24;
  const fistX = shoulderX + fighter.facing * (22 + ext * strikeReach);
  let fistY = shoulderY + 16;
  if (move && move.kind === 'jab') fistY = shoulderY + 2;
  if (move && move.kind === 'kick') fistY = shoulderY + 20;

  if (fighter.blocking || fighter.state === STATE.BLOCK) {
    limb(ctx, [shoulderX, shoulderY + 6, shoulderX + fighter.facing * 18, shoulderY + 4, shoulderX + fighter.facing * 26, shoulderY - 16], armThick, fighter.tint);
    limb(ctx, [shoulderX, shoulderY + 10, shoulderX + fighter.facing * 12, shoulderY + 18, shoulderX + fighter.facing * 24, shoulderY - 4], armThick, shade(fighter.dark, 1.1));
  } else {
    limb(ctx, [shoulderX, shoulderY + 4, shoulderX + fighter.facing * 12, shoulderY + 22, shoulderX - fighter.facing * 6, shoulderY + 34], armThick, shade(fighter.dark, 1.12));
    limb(ctx, [shoulderX, shoulderY + 4, (shoulderX + fistX) / 2, (shoulderY + fistY) / 2 - 6, fistX, fistY], armThick, fighter.tint);
    ctx.fillStyle = fighter.accent;
    ctx.beginPath();
    ctx.arc(fistX, fistY, fighter.key === 'ranu' ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
  }

  if (move && move.kind === 'kick') {
    const kickX = shoulderX + fighter.facing * (30 + ext * (strikeReach + 26));
    const kickY = hipY - 6 - ext * 26;
    limb(ctx, [hipX, hipY, hipX + fighter.facing * 18, hipY - ext * 14, kickX, kickY], thick * 0.95, fighter.tint);
    ctx.fillStyle = fighter.accent;
    ctx.beginPath();
    ctx.arc(kickX, kickY, fighter.key === 'ranu' ? 10 : 8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (move && move.kind === 'sweep') {
    const sweepX = shoulderX + fighter.facing * (30 + ext * (strikeReach + 14));
    limb(ctx, [hipX, hipY + 4, hipX + fighter.facing * 20, hipY + 30, sweepX, FIELD.groundY - (fighter.y > 0 ? fighter.y : 0) - 10], thick, fighter.tint);
    ctx.fillStyle = fighter.accent;
    ctx.beginPath();
    ctx.arc(sweepX, FIELD.groundY - 12, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // the reach this strike covers, drawn faintly for the whole active window
  if (move) {
    const { from, to } = { from: move.startup, to: move.startup + move.active };
    if (fighter.attackFrame >= from && fighter.attackFrame <= to) {
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = fighter.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const base = Math.atan2(-0.12, fighter.facing);
      ctx.arc(shoulderX + fighter.facing * 6, shoulderY + 18, move.reach * 0.78, base - 0.34, base + 0.34);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  ctx.restore();
  ctx.shadowBlur = 0;

  // move name and the reach it covers, above the striker's head
  if (move && fighter.attackFrame >= move.startup - 2 && fighter.attackFrame <= move.startup + move.active) {
    const label = `${move.label} · ${move.reach}px`;
    ctx.font = `600 15px ${FONT}`;
    const w = ctx.measureText(label).width + 18;
    const lx = Math.min(FIELD.width - w - 12, Math.max(12, fighter.x - w / 2));
    const ly = feetY - 150;
    ctx.fillStyle = 'rgba(8,12,24,0.72)';
    roundRect(ctx, lx, ly, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = fighter.accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + w / 2, ly + 14);
  }

  if (fighter.flash > 0) {
    const glow = ctx.createRadialGradient(fighter.x, feetY - 64, 6, fighter.x, feetY - 64, 70);
    glow.addColorStop(0, `rgba(255,244,214,${0.55 * (fighter.flash / 8)})`);
    glow.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fighter.x, feetY - 64, 70, 0, Math.PI * 2);
    ctx.fill();
  }
}

function shade(hex, factor) {
  const value = hex.replace('#', '');
  const r = Math.min(255, Math.round(parseInt(value.slice(0, 2), 16) * factor));
  const g = Math.min(255, Math.round(parseInt(value.slice(2, 4), 16) * factor));
  const b = Math.min(255, Math.round(parseInt(value.slice(4, 6), 16) * factor));
  return `rgb(${r},${g},${b})`;
}

function drawSparks(ctx, state) {
  for (const spark of state.sparks) {
    const life = 1 - spark.age / spark.life;
    ctx.globalAlpha = Math.max(0, life);
    ctx.fillStyle = spark.tint;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, (spark.big ? 4.2 : 2.6) * (0.4 + life), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  const barW = 424;
  const barH = 26;
  const y = 34;
  const fighters = state.fighters;

  const panel = ctx.createLinearGradient(0, 0, 0, 96);
  panel.addColorStop(0, 'rgba(5,8,18,0.72)');
  panel.addColorStop(1, 'rgba(5,8,18,0)');
  ctx.fillStyle = panel;
  ctx.fillRect(0, 0, FIELD.width, 96);

  for (let i = 0; i < 2; i += 1) {
    const fighter = fighters[i];
    const mirrored = i === 1;
    const x = mirrored ? FIELD.width - 40 - barW : 40;
    const ratio = Math.max(0, fighter.hp / fighter.maxHp);
    const ghost = Math.max(ratio, Math.min(1, (fighter.ghostHp ?? fighter.hp) / fighter.maxHp));

    ctx.fillStyle = 'rgba(9,13,26,0.85)';
    roundRect(ctx, x - 4, y - 4, barW + 8, barH + 8, 8);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,143,107,0.35)';
    roundRect(ctx, x, y, barW * ghost, barH, 6);
    ctx.fill();

    const colour = ratio > 0.5 ? COLORS.hp : ratio > 0.22 ? COLORS.hpLow : COLORS.hpCrit;
    const fill = ctx.createLinearGradient(x, y, x, y + barH);
    fill.addColorStop(0, colour);
    fill.addColorStop(1, shade(colour, 0.72));
    ctx.fillStyle = fill;
    if (mirrored) roundRect(ctx, x + barW * (1 - ratio), y, barW * ratio, barH, 6);
    else roundRect(ctx, x, y, barW * ratio, barH, 6);
    ctx.fill();

    ctx.strokeStyle = 'rgba(233,238,248,0.28)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, barW, barH, 6);
    ctx.stroke();

    ctx.font = `700 19px ${FONT}`;
    ctx.fillStyle = COLORS.ink;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = mirrored ? 'right' : 'left';
    ctx.fillText(fighter.name, mirrored ? x + barW : x, y - 12);

    ctx.font = `500 13px ${FONT}`;
    ctx.fillStyle = 'rgba(233,238,248,0.6)';
    ctx.fillText(`${Math.ceil(Math.max(0, fighter.hp))} HP`, mirrored ? x + barW : x, y + barH + 18);

    // round pips: two wins take the match
    for (let p = 0; p < ROUND.winsNeeded; p += 1) {
      const px = mirrored ? x + barW - 12 - p * 24 : x + 12 + p * 24;
      const py = y + barH + 34;
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fillStyle = p < state.wins[i] ? fighter.tint : 'rgba(233,238,248,0.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(233,238,248,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(9,13,26,0.88)';
  roundRect(ctx, FIELD.width / 2 - 58, 22, 116, 62, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,238,248,0.22)';
  ctx.lineWidth = 2;
  roundRect(ctx, FIELD.width / 2 - 58, 22, 116, 62, 12);
  ctx.stroke();

  const seconds = Math.max(0, Math.ceil(state.timerFrames / 60));
  ctx.fillStyle = seconds <= 10 ? COLORS.hpCrit : COLORS.ink;
  ctx.font = `700 40px ui-monospace, "SF Mono", Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(seconds).padStart(2, '0'), FIELD.width / 2, 52);

  ctx.font = `600 12px ${FONT}`;
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`ROUND ${state.round}`, FIELD.width / 2, 76);
}

function banner(ctx, title, sub, tint, y) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 54px ${FONT}`;
  const width = Math.max(ctx.measureText(title).width, 320) + 76;
  ctx.fillStyle = 'rgba(6,9,19,0.78)';
  roundRect(ctx, FIELD.width / 2 - width / 2, y - 46, width, 108, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,238,248,0.16)';
  ctx.lineWidth = 2;
  roundRect(ctx, FIELD.width / 2 - width / 2, y - 46, width, 108, 18);
  ctx.stroke();

  ctx.fillStyle = tint;
  ctx.fillText(title, FIELD.width / 2, y);
  ctx.font = `600 20px ${FONT}`;
  ctx.fillStyle = 'rgba(233,238,248,0.78)';
  ctx.fillText(sub, FIELD.width / 2, y + 38);
}

function drawOverlays(ctx, state) {
  const { phase } = state;

  if (phase === 'title') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 78px ${FONT}`;
    ctx.fillStyle = COLORS.ink;
    ctx.fillText('LONTAR', FIELD.width / 2, 148);
    ctx.font = `500 24px ${FONT}`;
    ctx.fillStyle = 'rgba(233,238,248,0.72)';
    ctx.fillText('Duel of Two Winds', FIELD.width / 2, 196);

    ctx.font = `700 20px ${FONT}`;
    ctx.fillStyle = 'rgba(8,12,24,0.66)';
    roundRect(ctx, FIELD.width / 2 - 214, 228, 428, 40, 20);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.fillText('PRESS ENTER OR CLICK TO FIGHT', FIELD.width / 2, 249);

    const controls = [
      ['BAYU', MOVES_OF(state, 0), COLORS.ink],
      ['RANU', MOVES_OF(state, 1), COLORS.ink],
    ];
    for (let i = 0; i < controls.length; i += 1) {
      const [name, text] = controls[i];
      const x = i === 0 ? 60 : FIELD.width - 60;
      ctx.textAlign = i === 0 ? 'left' : 'right';
      ctx.font = `700 16px ${FONT}`;
      ctx.fillStyle = 'rgba(233,238,248,0.9)';
      ctx.fillText(name, x, 626);
      ctx.font = `500 14px ${FONT}`;
      ctx.fillStyle = 'rgba(233,238,248,0.62)';
      ctx.fillText(text, x, 650);
      ctx.fillText('Jab · Kick · Sweep · Block', x, 672);
    }
    return;
  }

  if (phase === 'intro') {
    const scale = Math.min(1, (ROUND.introFrames - state.phaseFrames) / 14);
    ctx.globalAlpha = Math.max(0.35, scale);
    banner(ctx, state.banner.title, state.banner.sub, state.banner.tint, 268);
    ctx.globalAlpha = 1;
    return;
  }

  if (phase === 'roundEnd') {
    banner(ctx, state.banner.title, state.banner.sub, state.banner.tint, 258);
    return;
  }

  if (phase === 'matchEnd') {
    banner(ctx, state.banner.title, state.banner.sub, state.banner.tint, 250);
    ctx.textAlign = 'center';
    ctx.font = `600 18px ${FONT}`;
    ctx.fillStyle = 'rgba(233,238,248,0.7)';
    ctx.fillText('PRESS ENTER TO FIGHT AGAIN', FIELD.width / 2, 330);
  }
}

function MOVES_OF(state, index) {
  const fighter = state.fighters[index];
  return `${fighter.title} — ${fighter.moves.jab.reach}px jab · ${fighter.moves.kick.reach}px kick`;
}
