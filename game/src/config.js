// Gobble Dash — Turkey Escape: tuning numbers in one place.
// The yard is 4800 px wide, 600 m long at 8 px per metre. The turkey
// starts by the Thanksgiving table (x = 120) and must reach the forest
// gate (x = 4680) before the farmer catches it three times.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const YARD_W = 4800;
export const YARD_TOP = 150;
export const YARD_BOTTOM = 740;
export const PX_PER_M = 8;
export const START_X = 120;
export const GATE_X = 4680;
export const GOAL_M = 600;

export const TURKEY_SPEED = 265;
export const TURKEY_RADIUS = 26;
export const FARMER_RADIUS = 30;
export const FARMER_BASE_SPEED = 192;
export const FARMER_RAMP = 0.28;
export const FARMER_MAX_SPEED = 300;
export const CATCH_DIST = 48;
export const KNIFE_HIT_DIST = 42;
export const PICKUP_DIST = 36;

export const START_LIVES = 3;
export const INVULN_S = 2.0;
export const CORN_POINTS = 10;
export const PUMPKIN_POINTS = 25;
export const FEATHER_POINTS = 50;
export const ESCAPE_BONUS = 500;

export const BEST_KEY = 'gobble-dash-best';

/** One fixed simulation step: the loop advances the world in 1/60 s slices. */
export const STEP = 1 / 60;

/** Canvas-space buttons, shared by the renderer and the click handler. */
export const START_BTN = { x: 470, y: 566, w: 340, h: 64 };
export const RESTART_BTN = { x: 470, y: 566, w: 340, h: 64 };
export const MUTE_BTN = { x: 1192, y: 12, w: 76, h: 36 };
