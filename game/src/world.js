// world.js: the road from the farmyard to the woods. Spawns fences, knife
// racks, ovens, logs, corn and haystacks by distance, with a seeded random
// so a staged run always looks the same. Also owns the scenery (barn,
// kitchen windows, trees) that scrolls past behind the turkey.
import { CANVAS_WIDTH, GROUND_Y, TOTAL_DISTANCE_M, mulberry32, stageAt } from './config.js';
import { makeFence, makeKnifeRack, makeLog, makeOven } from './hazards.js';

export function createWorld(seed) {
  return {
    random: mulberry32(seed),
    hazards: [],
    corns: [],
    haystacks: [],
    scenery: [],
    nextSpawnM: 26,
    nextCornM: 14,
    nextHayM: 120,
    nextSceneryM: 0,
    scrollPx: 0,
    distanceM: 0,
  };
}

// px per metre on screen: the world scrolls this fast per metre run.
export const PX_PER_METRE = 46;

function spawnScenery(world, atM) {
  const stage = stageAt(atM);
  const r = world.random;
  if (stage.name === 'THE FARMYARD') {
    world.scenery.push({ kind: r() < 0.3 ? 'barn' : r() < 0.5 ? 'fence' : 'tree', atM, w: 120 + r() * 80 });
  } else if (stage.name === 'THE KITCHEN') {
    world.scenery.push({ kind: r() < 0.4 ? 'window' : r() < 0.6 ? 'pot' : 'table', atM, w: 90 + r() * 70 });
  } else {
    world.scenery.push({ kind: r() < 0.5 ? 'pine' : 'bush', atM, w: 70 + r() * 90 });
  }
}

function spawnHazard(world, atM) {
  const stage = stageAt(atM);
  const r = world.random;
  const x = CANVAS_WIDTH + 60;
  if (stage.name === 'THE FARMYARD') {
    world.hazards.push(r() < 0.55 ? makeFence(x) : makeKnifeRack(x));
  } else if (stage.name === 'THE KITCHEN') {
    const roll = r();
    if (roll < 0.4) world.hazards.push(makeOven(x));
    else if (roll < 0.75) world.hazards.push(makeKnifeRack(x));
    else world.hazards.push(makeFence(x));
  } else {
    world.hazards.push(r() < 0.6 ? makeLog(x) : makeFence(x));
  }
}

function spawnCorn(world, atM) {
  const r = world.random;
  const golden = r() < 0.12;
  const arc = r() < 0.45;
  const baseY = GROUND_Y - 70 - r() * 130;
  const count = 3 + Math.floor(r() * 3);
  for (let i = 0; i < count; i += 1) {
    const lift = arc ? Math.sin((i / (count - 1)) * Math.PI) * 90 : 0;
    world.corns.push({
      x: CANVAS_WIDTH + 60 + i * 44,
      y: baseY - lift,
      golden: golden && i === Math.floor(count / 2),
      taken: false,
    });
  }
}

function spawnHaystack(world, atM) {
  world.haystacks.push({ x: CANVAS_WIDTH + 60, y: GROUND_Y - 64, width: 92, height: 64, used: false });
}

/** Advance the world by dt at the turkey's speed; spawn by distance. */
export function updateWorld(world, dt, speedMs) {
  const movedM = speedMs * dt;
  world.distanceM += movedM;
  world.scrollPx += movedM * PX_PER_METRE;
  const scroll = movedM * PX_PER_METRE;
  for (const h of world.hazards) h.x -= scroll;
  for (const c of world.corns) c.x -= scroll;
  for (const s of world.haystacks) s.x -= scroll;
  for (const s of world.scenery) s.atM -= movedM;
  world.hazards = world.hazards.filter((h) => h.x > -220);
  world.corns = world.corns.filter((c) => c.x > -60 && !c.taken);
  world.haystacks = world.haystacks.filter((s) => s.x > -160);
  world.scenery = world.scenery.filter((s) => s.atM > -8);

  if (world.distanceM >= world.nextSpawnM && world.distanceM < TOTAL_DISTANCE_M - 30) {
    spawnHazard(world, world.distanceM);
    const gap = 34 + world.random() * 30 - Math.min(12, world.distanceM / 220);
    world.nextSpawnM = world.distanceM + Math.max(24, gap);
  }
  if (world.distanceM >= world.nextCornM && world.distanceM < TOTAL_DISTANCE_M - 20) {
    spawnCorn(world, world.distanceM);
    world.nextCornM = world.distanceM + 26 + world.random() * 26;
  }
  if (world.distanceM >= world.nextHayM && world.distanceM < TOTAL_DISTANCE_M - 60) {
    spawnHaystack(world, world.distanceM);
    world.nextHayM = world.distanceM + 150 + world.random() * 120;
  }
  while (world.distanceM >= world.nextSceneryM) {
    spawnScenery(world, world.nextSceneryM);
    world.nextSceneryM += 6 + world.random() * 9;
  }
}

/** The nearest haystack the turkey could hide in right now, if any. */
export function haystackNear(world, turkeyX) {
  for (const stack of world.haystacks) {
    if (!stack.used && Math.abs(stack.x + stack.width / 2 - (turkeyX + 32)) < 110) return stack;
  }
  return null;
}

export function worldProgress(world) {
  return Math.min(1, world.distanceM / TOTAL_DISTANCE_M);
}
