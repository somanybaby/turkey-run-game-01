// Boot and the one loop: input is read every frame, the world advances
// in fixed 1/60 s steps (several in a slow frame, none in a fast one),
// and the renderer paints what is there. The game moves between five
// screens: title, play, paused, caught and escaped.
//
// ?seed=N fixes the yard (ovens, knives, pickups). ?shot=title|play|
// caught|escaped stages that scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot.
//
// Test hooks (used by the Playwright play-test, not by players):
// window.__turkey = { state(), start(), win(), lose() }.
import { BEST_KEY, GATE_X, MUTE_BTN, RESTART_BTN, START_BTN, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, EVENT_CAUGHT, EVENT_ESCAPE, EVENT_FEATHER, EVENT_HIT, EVENT_PICKUP, EVENT_START, startRun, takeEvents, update } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const best = readBest();
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const audio = createAudio();
  const input = createInput(canvas);
  let best = readBest();
  let muted = false;

  function setStatus() {
    const screen = world.screen;
    const text =
      screen === 'title'
        ? 'Gobble Dash: title screen. Press Space or click Start to run from the Thanksgiving table to the forest gate.'
        : screen === 'play'
          ? `Running: score ${world.score}, distance ${world.distance} of 600 metres, ${world.lives} lives left.`
          : screen === 'paused'
            ? 'Paused. Press P to keep running.'
            : screen === 'caught'
              ? `Caught! You ran ${world.distance} metres and scored ${world.score} points. Press R to run again.`
              : `Escaped! You ran the full 600 metres and scored ${world.score} points. Press R to run again.`;
    status.textContent = text;
  }

  function handleEvents() {
    for (const event of takeEvents(world)) {
      if (event === EVENT_START) audio.gobble();
      else if (event === EVENT_PICKUP) audio.blip();
      else if (event === EVENT_FEATHER) audio.chime();
      else if (event === EVENT_HIT) audio.thud();
      else if (event === EVENT_ESCAPE) {
        audio.fanfare();
        if (world.score > best) {
          best = world.score;
          saveBest(best);
        }
      } else if (event === EVENT_CAUGHT) {
        audio.sting();
        if (world.score > best) {
          best = world.score;
          saveBest(best);
        }
      }
    }
  }

  function inRect(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      if (inRect(click, MUTE_BTN)) {
        muted = audio.toggleMute();
        continue;
      }
      if (world.screen === 'title' && inRect(click, START_BTN)) {
        audio.click();
        startRun(world);
        setStatus();
        continue;
      }
      if ((world.screen === 'caught' || world.screen === 'escaped') && inRect(click, RESTART_BTN)) {
        audio.click();
        startRun(world);
        setStatus();
        continue;
      }
      if (world.screen === 'play') {
        // Click-to-waddle: the turkey runs toward the clicked spot.
        // The click is canvas space; the yard scrolls, so add the camera.
        const camX = Math.max(0, Math.min(world.turkey.x - 420, 4800 - 1280));
        world.target = { x: click.x + camX, y: click.y };
      }
    }
  }

  function step() {
    handleClicks();
    if (input.hasAction(ACTION_MUTE)) {
      muted = audio.toggleMute();
    }
    if (world.screen === 'title' && input.hasAction(ACTION_CONFIRM)) {
      startRun(world);
    } else if (world.screen === 'play' && input.hasAction(ACTION_PAUSE)) {
      world.screen = 'paused';
    } else if (world.screen === 'paused' && (input.hasAction(ACTION_PAUSE) || input.hasAction(ACTION_CONFIRM))) {
      world.screen = 'play';
    } else if ((world.screen === 'caught' || world.screen === 'escaped') && (input.hasAction(ACTION_RESTART) || input.hasAction(ACTION_CONFIRM))) {
      startRun(world);
    } else if (world.screen === 'play' && input.hasAction(ACTION_RESTART)) {
      startRun(world);
    }
    const dir = input.direction();
    update(world, world.screen === 'play' ? dir : null, STEP);
    handleEvents();
    setStatus();
    renderer.draw(world, best, muted);
    input.endFrame();
  }

  // Test hooks for the Playwright play-test.
  window.__turkey = {
    state() {
      return {
        screen: world.screen,
        score: world.score,
        distance: world.distance,
        lives: world.lives,
        turkeyX: Math.round(world.turkey.x),
        turkeyY: Math.round(world.turkey.y),
        farmerX: Math.round(world.farmer.x),
        farmerY: Math.round(world.farmer.y),
      };
    },
    start() {
      startRun(world);
    },
    win() {
      if (world.screen !== 'play') startRun(world);
      world.turkey.x = GATE_X - 10;
    },
    lose() {
      if (world.screen !== 'play') startRun(world);
      world.lives = 1;
      world.turkey.invuln = 0;
      world.farmer.x = world.turkey.x;
      world.farmer.y = world.turkey.y;
    },
  };

  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    acc += elapsed;
    while (acc >= STEP) {
      step();
      acc -= STEP;
    }
    requestAnimationFrame(frame);
  }
  setStatus();
  renderer.draw(world, best, muted);
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
