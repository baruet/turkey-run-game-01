// render.js: all the art, drawn with canvas paths — Giblet the turkey,
// Farmer Bramwell, the farmyard, the kitchen and the woods, in one coherent
// autumn palette. No image files: every sprite is code, so the game loads
// nothing and the screenshots are renders of this file.
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, PALETTE, stageAt } from './config.js';
import { KIND_FENCE, KIND_KNIFE_RACK, KIND_LOG, KIND_OVEN, KIND_THROWN_KNIFE, ovenBlastRect } from './hazards.js';
import { PX_PER_METRE } from './world.js';

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBackground(ctx, world, time) {
  const stage = stageAt(world.distanceM);
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, stage.sky);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Low autumn sun.
  ctx.fillStyle = PALETTE.sun;
  circle(ctx, 1080, 110, 52);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.5)';
  circle(ctx, 1080, 110, 74);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % 1500) - 120;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 70, 20);
    ellipse(ctx, cx + 44, cy + 8, 52, 16);
  }
  drawScenery(ctx, world);
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.accent;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 8);
  // Ground texture: dashes scrolling with the world.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  const offset = world.scrollPx % 90;
  for (let x = -offset; x < CANVAS_WIDTH; x += 90) ctx.fillRect(x, GROUND_Y + 34, 44, 6);
}

function drawScenery(ctx, world) {
  for (const item of world.scenery) {
    const x = CANVAS_WIDTH - (world.distanceM - item.atM) * PX_PER_METRE - 400;
    if (x < -220 || x > CANVAS_WIDTH + 220) continue;
    if (item.kind === 'barn') drawBarn(ctx, x);
    else if (item.kind === 'tree') drawTree(ctx, x, 0.9);
    else if (item.kind === 'pine') drawPine(ctx, x);
    else if (item.kind === 'bush') drawBush(ctx, x);
    else if (item.kind === 'fence') drawFenceLine(ctx, x);
    else if (item.kind === 'window') drawKitchenWindow(ctx, x);
    else if (item.kind === 'pot') drawHangingPot(ctx, x);
    else if (item.kind === 'table') drawKitchenTable(ctx, x);
  }
}

function drawBarn(ctx, x) {
  ctx.fillStyle = '#a33327';
  ctx.fillRect(x, GROUND_Y - 190, 170, 190);
  ctx.fillStyle = '#7d241c';
  ctx.beginPath();
  ctx.moveTo(x - 12, GROUND_Y - 190);
  ctx.lineTo(x + 85, GROUND_Y - 260);
  ctx.lineTo(x + 182, GROUND_Y - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4e3c2';
  ctx.fillRect(x + 60, GROUND_Y - 110, 50, 110);
  ctx.strokeStyle = '#f4e3c2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 60, GROUND_Y - 110);
  ctx.lineTo(x + 110, GROUND_Y);
  ctx.moveTo(x + 110, GROUND_Y - 110);
  ctx.lineTo(x + 60, GROUND_Y);
  ctx.stroke();
}

function drawTree(ctx, x, scale) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x + 14 * scale, GROUND_Y - 120 * scale, 16 * scale, 120 * scale);
  ctx.fillStyle = '#c96a1e';
  circle(ctx, x + 22 * scale, GROUND_Y - 150 * scale, 46 * scale);
  ctx.fillStyle = '#e08a2e';
  circle(ctx, x - 6 * scale, GROUND_Y - 128 * scale, 30 * scale);
  circle(ctx, x + 50 * scale, GROUND_Y - 126 * scale, 28 * scale);
}

function drawPine(ctx, x) {
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x + 18, GROUND_Y - 60, 12, 60);
  ctx.fillStyle = '#2f5d33';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 26 + i * 8, GROUND_Y - 50 - i * 48);
    ctx.lineTo(x + 24, GROUND_Y - 130 - i * 48);
    ctx.lineTo(x + 74 - i * 8, GROUND_Y - 50 - i * 48);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBush(ctx, x) {
  ctx.fillStyle = '#3f6b34';
  circle(ctx, x, GROUND_Y - 16, 34);
  circle(ctx, x + 34, GROUND_Y - 10, 26);
  ctx.fillStyle = '#c96a1e';
  circle(ctx, x + 10, GROUND_Y - 30, 6);
  circle(ctx, x + 30, GROUND_Y - 22, 5);
}

function drawFenceLine(ctx, x) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, GROUND_Y - 44, 10, 44);
  ctx.fillRect(x + 90, GROUND_Y - 44, 10, 44);
  ctx.fillRect(x, GROUND_Y - 40, 100, 8);
  ctx.fillRect(x, GROUND_Y - 22, 100, 8);
}

function drawKitchenWindow(ctx, x) {
  ctx.fillStyle = '#f4e3c2';
  ctx.fillRect(x, 120, 110, 150);
  ctx.fillStyle = '#7fb3d5';
  ctx.fillRect(x + 10, 130, 90, 130);
  ctx.strokeStyle = '#f4e3c2';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 55, 130);
  ctx.lineTo(x + 55, 260);
  ctx.moveTo(x + 10, 195);
  ctx.lineTo(x + 100, 195);
  ctx.stroke();
}

function drawHangingPot(ctx, x) {
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, 90);
  ctx.stroke();
  ctx.fillStyle = '#3d3d3d';
  ellipse(ctx, x, 130, 42, 30);
  ctx.fillStyle = '#222';
  ellipse(ctx, x, 118, 34, 10);
}

function drawKitchenTable(ctx, x) {
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(x, GROUND_Y - 70, 150, 14);
  ctx.fillRect(x + 12, GROUND_Y - 56, 12, 56);
  ctx.fillRect(x + 126, GROUND_Y - 56, 12, 56);
  ctx.fillStyle = '#e8b64c';
  circle(ctx, x + 40, GROUND_Y - 82, 14);
  ctx.fillStyle = '#c0392b';
  circle(ctx, x + 95, GROUND_Y - 80, 11);
}

/** Giblet, mid-stride. `phase` drives the leg swing; `hidden` crouches him. */
export function drawTurkey(ctx, turkey, phase, hidden, flashing) {
  if (flashing && Math.floor(phase * 6) % 2 === 0) return;
  const x = turkey.x;
  const y = turkey.y + turkey.height;
  const squash = hidden ? 0.55 : 1;
  ctx.save();
  ctx.translate(x + turkey.width / 2, y);
  ctx.scale(1, squash);
  const legSwing = Math.sin(phase) * 10;
  // Tail feathers, fanned.
  ctx.fillStyle = PALETTE.turkeyTail;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-14, -34);
    ctx.rotate(i * 0.32);
    ellipse(ctx, 0, -22, 9, 26);
    ctx.restore();
  }
  ctx.fillStyle = '#e8b64c';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-14, -34);
    ctx.rotate(i * 0.32);
    ellipse(ctx, 0, -42, 4, 7);
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, -16);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(8, -16);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 6, -32, 30, 24);
  ctx.fillStyle = PALETTE.turkeyBelly;
  ellipse(ctx, 12, -26, 18, 15);
  // Wing.
  ctx.fillStyle = PALETTE.turkeyWing;
  ellipse(ctx, 2, -30, 16, 11);
  // Head, beak, wattle, eye.
  ctx.fillStyle = PALETTE.turkeyBody;
  circle(ctx, 32, -58, 13);
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(42, -60);
  ctx.lineTo(56, -55);
  ctx.lineTo(42, -51);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ellipse(ctx, 40, -46, 5, 8);
  ctx.fillStyle = '#fff';
  circle(ctx, 36, -62, 4);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, 37, -62, 2);
  // A little chef-hat-shaped tuft, because Giblet has seen the kitchen.
  ctx.fillStyle = '#f4e3c2';
  ellipse(ctx, 30, -70, 8, 5);
  ctx.restore();
}

/** Farmer Bramwell, running in from the left, pitchfork in hand. */
export function drawFarmer(ctx, farmer, turkeyX, phase) {
  const x = turkeyX - farmer.gap;
  const y = GROUND_Y;
  const legSwing = Math.sin(phase) * 12;
  ctx.save();
  ctx.translate(x, y);
  // Pitchfork.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(34, -96);
  ctx.lineTo(48, -30);
  ctx.stroke();
  ctx.strokeStyle = '#dfe6e9';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(34 + i * 6, -96);
    ctx.lineTo(34 + i * 8, -112);
    ctx.stroke();
  }
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -44);
  ctx.lineTo(16 - legSwing, 0);
  ctx.stroke();
  // Body: overalls + red shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-16, -92, 36, 50);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -62, 32, 20);
  // Arm reaching forward.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -84);
  ctx.lineTo(34, -66);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  circle(ctx, 6, -104, 15);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 6, -116, 24, 7);
  ctx.fillRect(-6, -132, 24, 16);
  // Angry eyes and moustache.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(2, -108, 5, 3);
  ctx.fillRect(12, -108, 5, 3);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-2, -96, 18, 4);
  // "!" when he is about to throw.
  if (farmer.windup > 0) {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('!', 26, -140);
  }
  ctx.restore();
}

export function drawHazard(ctx, hazard, time) {
  if (hazard.kind === KIND_FENCE) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(hazard.x, hazard.y, 8, hazard.height);
    ctx.fillRect(hazard.x + 18, hazard.y, 8, hazard.height);
    ctx.fillRect(hazard.x - 4, hazard.y + 8, 34, 8);
    ctx.fillRect(hazard.x - 4, hazard.y + 30, 34, 8);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('KEEP OUT', hazard.x - 14, hazard.y - 8);
  } else if (hazard.kind === KIND_KNIFE_RACK) {
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(hazard.x, hazard.y + hazard.height - 12, hazard.width, 12);
    for (let i = 0; i < 3; i += 1) {
      const kx = hazard.x + 5 + i * 12;
      ctx.fillStyle = PALETTE.knifeSteel;
      ctx.beginPath();
      ctx.moveTo(kx, hazard.y + 6);
      ctx.lineTo(kx + 10, hazard.y + 6);
      ctx.lineTo(kx + 5, hazard.y + 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a3220';
      ctx.fillRect(kx + 1, hazard.y, 8, 10);
    }
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SHARP!', hazard.x + 6, hazard.y - 8);
  } else if (hazard.kind === KIND_OVEN) {
    ctx.fillStyle = PALETTE.ovenSteel;
    ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(hazard.x + 12, hazard.y + 18, hazard.width - 24, 62);
    const blast = ovenBlastRect(hazard);
    if (blast) {
      const flicker = 0.6 + Math.sin(time * 30) * 0.4;
      ctx.fillStyle = `rgba(255, 123, 36, ${0.55 + flicker * 0.35})`;
      ctx.beginPath();
      ctx.moveTo(hazard.x + 12, hazard.y + 80);
      ctx.lineTo(hazard.x - 40, GROUND_Y);
      ctx.lineTo(hazard.x + 48, GROUND_Y);
      ctx.lineTo(hazard.x + hazard.width - 12, hazard.y + 80);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('HOT!', hazard.x - 30, GROUND_Y - 76);
    } else if (hazard.warn > 0) {
      ctx.fillStyle = `rgba(255, 123, 36, ${0.4 + Math.sin(time * 18) * 0.3})`;
      ctx.fillRect(hazard.x + 12, hazard.y + 18, hazard.width - 24, 62);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('rattle…', hazard.x + 34, hazard.y - 8);
    }
    ctx.fillStyle = '#f4e3c2';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('OVEN', hazard.x + 42, hazard.y + 108);
    ctx.fillStyle = '#c0392b';
    circle(ctx, hazard.x + 22, hazard.y + 128, 7);
    circle(ctx, hazard.x + 52, hazard.y + 128, 7);
  } else if (hazard.kind === KIND_LOG) {
    ctx.fillStyle = '#6b4423';
    ellipse(ctx, hazard.x + hazard.width / 2, hazard.y + hazard.height / 2, hazard.width / 2, hazard.height / 2);
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, hazard.x + hazard.width / 2, hazard.y + hazard.height / 2, hazard.width / 2 - 8, hazard.height / 2 - 8);
    ctx.fillStyle = '#3f6b34';
    circle(ctx, hazard.x + 14, hazard.y - 4, 10);
    circle(ctx, hazard.x + 60, hazard.y - 6, 8);
  } else if (hazard.kind === KIND_THROWN_KNIFE) {
    ctx.save();
    ctx.translate(hazard.x + hazard.width / 2, hazard.y + hazard.height / 2);
    ctx.rotate(hazard.spin);
    ctx.fillStyle = PALETTE.knifeSteel;
    ctx.beginPath();
    ctx.moveTo(-22, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(22, 0);
    ctx.lineTo(14, 4);
    ctx.lineTo(-22, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-22, -4, 10, 8);
    ctx.restore();
  }
}

export function drawCorn(ctx, corn) {
  ctx.save();
  ctx.translate(corn.x, corn.y);
  ctx.fillStyle = corn.golden ? '#ffd700' : '#f7c948';
  ellipse(ctx, 0, 0, 12, 18);
  ctx.fillStyle = corn.golden ? '#fff3b0' : '#fbe08a';
  for (let i = -1; i <= 1; i += 1) {
    for (let j = -2; j <= 2; j += 1) circle(ctx, i * 6, j * 6, 2.4);
  }
  ctx.fillStyle = '#58b368';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(-8, -32);
  ctx.lineTo(0, -26);
  ctx.lineTo(8, -32);
  ctx.lineTo(0, -18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHaystack(ctx, stack, turkeyHidden) {
  ctx.fillStyle = turkeyHidden ? '#e8c15a' : '#d9a441';
  ctx.beginPath();
  ctx.moveTo(stack.x, stack.y + stack.height);
  ctx.quadraticCurveTo(stack.x + stack.width / 2, stack.y - 26, stack.x + stack.width, stack.y + stack.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(stack.x + 12 + i * 16, stack.y + stack.height - 6);
    ctx.quadraticCurveTo(stack.x + 16 + i * 16, stack.y + 18, stack.x + 22 + i * 16, stack.y + 4);
    ctx.stroke();
  }
  if (!stack.used) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('HIDE ↓', stack.x + 16, stack.y - 10);
  }
}

/** Feathers and dust kicked up by the run. */
export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
