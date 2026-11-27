// Gobble Dash — the rules: the turkey runs the 600 m farmyard from the
// Thanksgiving table to the forest gate, the farmer chases from behind,
// ovens burn and carving knives sweep, corn and pumpkins score.
// Screens: title, play, paused, caught, escaped.
import {
  CATCH_DIST,
  CORN_POINTS,
  ESCAPE_BONUS,
  FARMER_BASE_SPEED,
  FARMER_MAX_SPEED,
  FARMER_RAMP,
  FEATHER_POINTS,
  GATE_X,
  GOAL_M,
  INVULN_S,
  KNIFE_HIT_DIST,
  PICKUP_DIST,
  PUMPKIN_POINTS,
  PX_PER_M,
  START_LIVES,
  START_X,
  TURKEY_RADIUS,
  TURKEY_SPEED,
  YARD_BOTTOM,
  YARD_TOP,
  YARD_W,
} from './config.js';

export const EVENT_PICKUP = 'pickup';
export const EVENT_FEATHER = 'feather';
export const EVENT_HIT = 'hit';
export const EVENT_ESCAPE = 'escape';
export const EVENT_CAUGHT = 'caught';
export const EVENT_START = 'start';

const OVEN_COUNT = 4;
const KNIFE_COUNT = 5;
const CORN_COUNT = 30;
const PUMPKIN_COUNT = 8;
const FEATHER_COUNT = 3;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function makeYard(random) {
  const ovens = [];
  for (let i = 0; i < OVEN_COUNT; i++) {
    ovens.push({
      x: 900 + i * 950 + random.range(-120, 120),
      y: random.pick([240, 620]) + random.range(-40, 40),
      heat: random.range(0, Math.PI * 2),
    });
  }
  const knives = [];
  for (let i = 0; i < KNIFE_COUNT; i++) {
    knives.push({
      x: 700 + i * 780 + random.range(-80, 80),
      baseY: 445,
      amp: random.range(190, 250),
      speed: random.range(1.1, 1.7),
      phase: random.range(0, Math.PI * 2),
      y: 445,
      angle: 0,
    });
  }
  const pickups = [];
  for (let i = 0; i < CORN_COUNT; i++) {
    pickups.push({
      x: random.range(400, GATE_X - 200),
      y: random.range(YARD_TOP + 30, YARD_BOTTOM - 30),
      kind: 'corn',
      taken: false,
      bob: random.range(0, Math.PI * 2),
    });
  }
  for (let i = 0; i < PUMPKIN_COUNT; i++) {
    pickups.push({
      x: random.range(500, GATE_X - 200),
      y: random.range(YARD_TOP + 30, YARD_BOTTOM - 30),
      kind: 'pumpkin',
      taken: false,
      bob: random.range(0, Math.PI * 2),
    });
  }
  for (let i = 0; i < FEATHER_COUNT; i++) {
    pickups.push({
      x: 1400 + i * 1300,
      y: random.pick([260, 445, 630]),
      kind: 'feather',
      taken: false,
      bob: random.range(0, Math.PI * 2),
    });
  }
  return { ovens, knives, pickups };
}

export function createWorld(random) {
  const yard = makeYard(random);
  const world = {
    screen: 'title',
    time: 0,
    score: 0,
    lives: START_LIVES,
    best: 0,
    distance: 0,
    turkey: { x: START_X, y: 445, angle: 0, invuln: 0, moving: false, step: 0 },
    farmer: { x: START_X - 260, y: 445, angle: 0, caughtFlash: 0 },
    target: null,
    ovens: yard.ovens,
    knives: yard.knives,
    pickups: yard.pickups,
    particles: [],
    events: [],
    message: '',
    messageT: 0,
  };
  return world;
}

export function startRun(world) {
  world.screen = 'play';
  world.time = 0;
  world.score = 0;
  world.lives = START_LIVES;
  world.distance = 0;
  world.turkey.x = START_X;
  world.turkey.y = 445;
  world.turkey.angle = 0;
  world.turkey.invuln = 0;
  world.farmer.x = START_X - 260;
  world.farmer.y = 445;
  world.farmer.caughtFlash = 0;
  world.target = null;
  world.particles = [];
  world.message = 'RUN! The farmer is coming!';
  world.messageT = 2.5;
  for (const p of world.pickups) p.taken = false;
  world.events.push(EVENT_START);
}

function burst(world, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 160;
    world.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.7, color });
  }
}

function hurt(world, why) {
  if (world.turkey.invuln > 0 || world.screen !== 'play') return;
  world.lives -= 1;
  world.turkey.invuln = INVULN_S;
  world.turkey.x = Math.min(world.turkey.x + 130, GATE_X - 40);
  world.farmer.x = world.turkey.x - 320;
  world.farmer.caughtFlash = 0.6;
  burst(world, world.turkey.x, world.turkey.y, '#ffb347', 14);
  world.events.push(EVENT_HIT);
  if (world.lives <= 0) {
    world.lives = 0;
    world.screen = 'caught';
    world.events.push(EVENT_CAUGHT);
  } else {
    world.message = why;
    world.messageT = 1.6;
  }
}

/** Advance the world one fixed step. Input: {x, y} held direction, or null. */
export function update(world, input, dt) {
  world.time += dt;
  if (world.messageT > 0) world.messageT -= dt;
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  if (world.screen !== 'play') return;

  const t = world.turkey;
  if (t.invuln > 0) t.invuln -= dt;
  if (world.farmer.caughtFlash > 0) world.farmer.caughtFlash -= dt;

  // The knives sweep their lanes whether or not the turkey is near.
  for (const k of world.knives) {
    k.y = k.baseY + Math.sin(world.time * k.speed + k.phase) * k.amp;
    k.angle = Math.cos(world.time * k.speed + k.phase) * 0.9;
  }
  for (const o of world.ovens) o.heat += dt * 3;

  // Steering: keys win over a mouse walk-target.
  let mx = 0;
  let my = 0;
  if (input !== null && (input.x !== 0 || input.y !== 0)) {
    mx = input.x;
    my = input.y;
    world.target = null;
  } else if (world.target !== null) {
    const dx = world.target.x - t.x;
    const dy = world.target.y - t.y;
    const d = Math.hypot(dx, dy);
    if (d < 12) {
      world.target = null;
    } else {
      mx = dx / d;
      my = dy / d;
    }
  }
  t.moving = mx !== 0 || my !== 0;
  if (t.moving) {
    t.x = clamp(t.x + mx * TURKEY_SPEED * dt, 60, GATE_X);
    t.y = clamp(t.y + my * TURKEY_SPEED * dt, YARD_TOP, YARD_BOTTOM);
    t.angle = Math.atan2(my, mx);
    t.step += dt * 10;
  }

  // Distance and the score it earns: 1 point a metre.
  const d = Math.max(0, Math.floor((t.x - START_X) / PX_PER_M));
  if (d > world.distance) {
    world.score += d - world.distance;
    world.distance = d;
  }

  // The farmer chases, faster the further the turkey has run.
  const f = world.farmer;
  const fSpeed = Math.min(FARMER_BASE_SPEED + world.distance * FARMER_RAMP, FARMER_MAX_SPEED);
  const fdx = t.x - f.x;
  const fdy = t.y - f.y;
  const fd = Math.hypot(fdx, fdy);
  if (fd > 1) {
    f.x += (fdx / fd) * fSpeed * dt;
    f.y += (fdy / fd) * fSpeed * dt;
    f.angle = Math.atan2(fdy, fdx);
  }
  f.y = clamp(f.y, YARD_TOP, YARD_BOTTOM);

  // Pickups.
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (dist(t.x, t.y, p.x, p.y) < PICKUP_DIST) {
      p.taken = true;
      if (p.kind === 'corn') {
        world.score += CORN_POINTS;
        world.events.push(EVENT_PICKUP);
        burst(world, p.x, p.y, '#ffd94a', 8);
      } else if (p.kind === 'pumpkin') {
        world.score += PUMPKIN_POINTS;
        world.events.push(EVENT_PICKUP);
        burst(world, p.x, p.y, '#ff8c42', 10);
      } else {
        world.score += FEATHER_POINTS;
        world.events.push(EVENT_FEATHER);
        burst(world, p.x, p.y, '#ffe066', 14);
      }
    }
  }

  // Hazards, in order: farmer, ovens, knives.
  if (dist(t.x, t.y, f.x, f.y) < CATCH_DIST) {
    hurt(world, 'The farmer grabbed your tail!');
    return;
  }
  for (const o of world.ovens) {
    if (Math.abs(t.x - o.x) < 78 && Math.abs(t.y - o.y) < 58) {
      hurt(world, 'Ouch! That oven is HOT!');
      return;
    }
  }
  for (const k of world.knives) {
    if (dist(t.x, t.y, k.x, k.y) < KNIFE_HIT_DIST) {
      hurt(world, 'The carving knife nicked you!');
      return;
    }
  }

  // The gate: escape!
  if (t.x >= GATE_X - 20) {
    world.distance = GOAL_M;
    world.score += ESCAPE_BONUS;
    world.screen = 'escaped';
    burst(world, t.x, t.y, '#ffe066', 30);
    world.events.push(EVENT_ESCAPE);
  }
}

/** Drain the events queued since the last frame. */
export function takeEvents(world) {
  return world.events.splice(0, world.events.length);
}

export { clamp };
