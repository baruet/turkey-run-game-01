// hazards.js: everything that can hurt the turkey — the farmyard fences
// and knife racks, the kitchen's roaring oven, and the carving knives
// Farmer Bramwell throws. Each hazard knows its rectangle and how to move.
import { CANVAS_WIDTH, GROUND_Y, HAZARDS, TURKEY } from './config.js';
import { playOvenRoar } from './audio.js';

export const KIND_FENCE = 'fence';
export const KIND_KNIFE_RACK = 'knifeRack';
export const KIND_OVEN = 'oven';
export const KIND_THROWN_KNIFE = 'thrownKnife';
export const KIND_LOG = 'log';

export function makeFence(x) {
  return { kind: KIND_FENCE, x, y: GROUND_Y - HAZARDS.fenceHeight, width: 26, height: HAZARDS.fenceHeight, passed: false };
}

export function makeKnifeRack(x) {
  return { kind: KIND_KNIFE_RACK, x, y: GROUND_Y - HAZARDS.knifeRackHeight, width: 40, height: HAZARDS.knifeRackHeight, passed: false };
}

export function makeOven(x) {
  return {
    kind: KIND_OVEN, x, y: GROUND_Y - 150, width: 130, height: 150,
    warn: 0, blast: 0, cycle: 0, roared: false, passed: false,
  };
}

export function makeLog(x) {
  return { kind: KIND_LOG, x, y: GROUND_Y - 46, width: 56, height: 46, passed: false };
}

/** A knife thrown by the farmer: arcs from his hand to the turkey's torso. */
export function makeThrownKnife(fromX, fromY, targetX) {
  const dx = targetX - fromX;
  const flight = Math.max(0.5, Math.abs(dx) / HAZARDS.knifeSpeed);
  // Pick the launch speed so the knife is at torso height (80 px below its
  // launch) when it reaches the turkey: a standing turkey is hit, a jumping
  // turkey lets it pass underneath.
  const vy = (80 - 0.5 * 620 * flight * flight) / flight;
  return {
    kind: KIND_THROWN_KNIFE,
    x: fromX, y: fromY, width: 44, height: 12,
    vx: dx / flight,
    vy,
    gravity: 620,
    spin: 0,
    alive: true,
  };
}

/** Ovens cycle: rattle a warning, then blast heat from the open door. */
export function updateOven(oven, dt) {
  oven.cycle += dt;
  if (oven.blast > 0) {
    oven.blast -= dt;
  } else if (oven.warn > 0) {
    oven.warn -= dt;
    if (oven.warn <= 0) {
      oven.blast = HAZARDS.ovenBlastSeconds;
      if (!oven.roared) {
        oven.roared = true;
        playOvenRoar();
      }
    }
  } else if (oven.cycle > 2.6) {
    oven.cycle = 0;
    oven.warn = HAZARDS.ovenWarnSeconds;
    oven.roared = false;
  }
}

export function updateThrownKnife(knife, dt) {
  knife.vy += knife.gravity * dt;
  knife.x += knife.vx * dt;
  knife.y += knife.vy * dt;
  knife.spin += dt * 14;
  if (knife.y > GROUND_Y + 40 || knife.x > CANVAS_WIDTH + 80 || knife.x < -80) knife.alive = false;
}

/** The oven's blast zone while its door is open: the turkey must jump it.
 * The damage zone is the low, hottest part of the flame (72 px tall), so a
 * jump that clears it by a little really clears it — the drawn flame is
 * taller than the part that burns. */
export function ovenBlastRect(oven) {
  if (oven.blast <= 0) return null;
  return { x: oven.x - 40, y: GROUND_Y - 72, width: 88, height: 72 };
}

/** The oven's threat zone: the blast zone from the moment it starts
 * rattling its warning, so a player (or autopilot) can jump early on the
 * telegraph instead of only once the door is already open. */
export function ovenThreatRect(oven) {
  if (oven.blast <= 0 && oven.warn <= 0) return null;
  return { x: oven.x - 40, y: GROUND_Y - 72, width: 88, height: 72 };
}

export function hazardRect(hazard) {
  if (hazard.kind === KIND_OVEN) {
    // The oven body is scenery the turkey runs past; only its open-door
    // heat blast can hurt. A solid 150 px oven could never be jumped.
    return ovenBlastRect(hazard);
  }
  return { x: hazard.x, y: hazard.y, width: hazard.width, height: hazard.height };
}

/** The rect the autopilot jumps for: the damage rect, except an oven
 * counts from its rattling warning, so the jump starts on the telegraph. */
export function hazardThreatRect(hazard) {
  if (hazard.kind === KIND_OVEN) return ovenThreatRect(hazard);
  return hazardRect(hazard);
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function turkeyRect(turkey) {
  const shrink = turkey.hideTime > 0 ? 0.45 : 1;
  return {
    x: turkey.x + 6,
    y: turkey.y + turkey.height * (1 - shrink),
    width: turkey.width - 12,
    height: turkey.height * shrink,
  };
}
