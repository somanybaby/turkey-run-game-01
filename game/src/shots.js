// Staged screenshot scenes: each one sets the world to a fixed, real
// state (title, mid-run, caught, escaped) so a screenshot shows the
// game as it actually plays. The loop paints the scene twice, then
// sets window.__shotReady for the screenshot script.
import { GATE_X, GOAL_M, START_LIVES } from './config.js';
import { startRun } from './world.js';

function midRun(world) {
  startRun(world);
  world.turkey.x = 2400;
  world.turkey.y = 430;
  world.turkey.angle = 0.1;
  world.turkey.moving = true;
  world.turkey.step = 3.2;
  world.farmer.x = 2140;
  world.farmer.y = 470;
  world.farmer.angle = 0.1;
  world.distance = 285;
  world.score = 1240;
  world.lives = 2;
  world.time = 14.6;
  world.message = 'The farmer is gaining on you!';
  world.messageT = 5;
  let taken = 0;
  for (const p of world.pickups) {
    if (p.x < 2400 && taken < 9) {
      p.taken = true;
      taken += 1;
    }
  }
  for (const k of world.knives) {
    k.y = k.baseY + Math.sin(world.time * k.speed + k.phase) * k.amp;
    k.angle = Math.cos(world.time * k.speed + k.phase) * 0.9;
  }
}

export function stageShot(name, world) {
  if (name === 'title') {
    world.screen = 'title';
    return { screen: 'title' };
  }
  if (name === 'play') {
    midRun(world);
    return { screen: 'play' };
  }
  if (name === 'caught') {
    midRun(world);
    world.lives = 0;
    world.distance = 412;
    world.score = 980;
    world.message = '';
    world.messageT = 0;
    world.farmer.x = world.turkey.x - 20;
    world.farmer.y = world.turkey.y + 6;
    world.turkey.invuln = 0;
    world.screen = 'caught';
    return { screen: 'caught' };
  }
  if (name === 'escaped') {
    midRun(world);
    world.turkey.x = GATE_X - 30;
    world.turkey.y = 445;
    world.distance = GOAL_M;
    world.score = 3120;
    world.lives = 2;
    world.message = '';
    world.messageT = 0;
    world.screen = 'escaped';
    return { screen: 'escaped' };
  }
  return { screen: 'title' };
}

export { START_LIVES };
