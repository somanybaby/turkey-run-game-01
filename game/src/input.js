// Keyboard and mouse input for Gobble Dash.
// Keys are held in a set; `pressed` holds codes tapped since the last
// frame and is cleared by the loop. Mouse clicks queue canvas-space
// points; the loop turns a play-field click into a walk target.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

const CONFIRM_KEYS = new Set(['Space', 'Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const MUTE_KEYS = new Set(['KeyM']);
const RESTART_KEYS = new Set(['KeyR']);

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const clicks = [];
  const mouse = { x: 0, y: 0, inside: false };

  function actionOf(code) {
    if (CONFIRM_KEYS.has(code)) return ACTION_CONFIRM;
    if (PAUSE_KEYS.has(code)) return ACTION_PAUSE;
    if (MUTE_KEYS.has(code)) return ACTION_MUTE;
    if (RESTART_KEYS.has(code)) return ACTION_RESTART;
    return null;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      keys.add(event.code);
      pressed.add(event.code);
      const action = actionOf(event.code);
      if (action !== null) pressed.add(`action:${action}`);
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  window.addEventListener('blur', () => {
    keys.clear();
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    clicks.push(p);
  });
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
  });

  return {
    keys,
    mouse,
    /** A held direction as x/y in [-1, 1], from arrows or WASD. */
    direction() {
      let x = 0;
      let y = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
      if (x !== 0 && y !== 0) {
        const k = Math.SQRT1_2;
        x *= k;
        y *= k;
      }
      return { x, y };
    },
    hasAction(action) {
      return pressed.has(`action:${action}`);
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    endFrame() {
      pressed.clear();
    },
  };
}
