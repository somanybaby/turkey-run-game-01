// Gobble Dash — every pixel: the farmyard, the table, the ovens, the
// knives, the turkey, the farmer, the HUD and the four screens.
// All art is drawn with canvas paths, no image files.
import {
  GATE_X,
  GOAL_M,
  MUTE_BTN,
  RESTART_BTN,
  START_BTN,
  START_X,
  VIEW_H,
  VIEW_W,
  YARD_BOTTOM,
  YARD_TOP,
  YARD_W,
} from './config.js';

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -6, -11, 0, -5);
  ctx.bezierCurveTo(6, -11, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.restore();
}

function drawTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(t.angle);
  const bob = t.moving ? Math.sin(t.step) * 2 : Math.sin(time * 2) * 1;
  // Tail feather fan.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(Math.PI + i * 0.42);
    ctx.fillStyle = i % 2 === 0 ? '#8b5a2b' : '#a06b32';
    ctx.beginPath();
    ctx.ellipse(-26, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(-40, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, bob * 0.4, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#935c2a';
  ctx.beginPath();
  ctx.ellipse(2, bob * 0.4, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 3;
  const legSwing = t.moving ? Math.sin(t.step) * 5 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(-6 + legSwing, 24);
  ctx.moveTo(8, 14);
  ctx.lineTo(8 - legSwing, 24);
  ctx.stroke();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#c96f4a';
  ctx.beginPath();
  ctx.arc(24, -6 + bob * 0.4, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4a259';
  ctx.beginPath();
  ctx.moveTo(33, -8 + bob * 0.4);
  ctx.lineTo(45, -4 + bob * 0.4);
  ctx.lineTo(33, -1 + bob * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(28, 4 + bob * 0.4, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(27, -9 + bob * 0.4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, f, time) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.angle);
  const wobble = Math.sin(time * 9) * 2;
  // Legs.
  ctx.strokeStyle = '#2b3a67';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(-8 + wobble, 26);
  ctx.moveTo(8, 12);
  ctx.lineTo(10 - wobble, 26);
  ctx.stroke();
  // Overalls + red shirt.
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b3a67';
  ctx.beginPath();
  ctx.ellipse(0, 8, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(-14, -2, 4, 12);
  ctx.fillRect(10, -2, 4, 12);
  // Arms reaching forward.
  ctx.strokeStyle = '#d62828';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(34, -2 + wobble);
  ctx.moveTo(14, 8);
  ctx.lineTo(32, 12 - wobble);
  ctx.stroke();
  // Head, beard, straw hat.
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(24, -4, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(26, 4, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(24, -10, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(24, -13, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry eyes.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(28, -7, 1.8, 0, Math.PI * 2);
  ctx.arc(31, -4, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (f.caughtFlash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, f.caughtFlash * 2);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOTCHA!', f.x, f.y - 44);
    ctx.restore();
  }
}

function drawOven(ctx, o) {
  const glow = 0.5 + 0.5 * Math.sin(o.heat);
  ctx.save();
  ctx.translate(o.x, o.y);
  // Heat shimmer.
  ctx.globalAlpha = 0.25 + glow * 0.25;
  ctx.fillStyle = '#ff6d00';
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 70, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Brick body.
  ctx.fillStyle = '#8d0801';
  roundRect(ctx, -70, -52, 140, 104, 10);
  ctx.fill();
  ctx.fillStyle = '#6a040f';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillRect(-62 + c * 34, -44 + r * 34, 28, 26);
    }
  }
  // Door with fire inside.
  ctx.fillStyle = '#1d3557';
  roundRect(ctx, -34, -26, 68, 52, 6);
  ctx.fill();
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 100)}, 0, 0.95)`;
  ctx.beginPath();
  ctx.moveTo(-24, 18);
  ctx.quadraticCurveTo(-28, -6, -12, -14);
  ctx.quadraticCurveTo(-6, -2, 0, -16);
  ctx.quadraticCurveTo(8, -2, 14, -10);
  ctx.quadraticCurveTo(24, 4, 24, 18);
  ctx.closePath();
  ctx.fill();
  // Chimney.
  ctx.fillStyle = '#370617';
  ctx.fillRect(34, -78, 26, 30);
  ctx.fillStyle = '#ffba08';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', 0, -58);
  ctx.restore();
}

function drawKnife(ctx, k, time) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.angle);
  // Shadow of the sweeping blade.
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(6, 44, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Blade.
  ctx.fillStyle = '#dee2e6';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(10, -52);
  ctx.lineTo(26, -6);
  ctx.lineTo(10, 6);
  ctx.lineTo(-8, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#adb5bd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -48);
  ctx.lineTo(8, -48);
  ctx.stroke();
  // Glint.
  ctx.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(time * 5)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(12, -12);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#6c3a1f';
  roundRect(ctx, -12, 6, 24, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(0, 14, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 30, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPickup(ctx, p, time) {
  if (p.taken) return;
  const bob = Math.sin(time * 3 + p.bob) * 4;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  if (p.kind === 'corn') {
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9b949';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 5, r * 8, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#57a773';
    ctx.beginPath();
    ctx.ellipse(0, 14, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'pumpkin') {
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e36414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#57a773';
    ctx.fillRect(-2, -19, 4, 7);
  } else {
    ctx.rotate(Math.sin(time * 2 + p.bob) * 0.3);
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(0, -4, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b08900';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTable(ctx) {
  // The Thanksgiving table the turkey just escaped from.
  ctx.save();
  ctx.translate(150, 445);
  ctx.fillStyle = '#6c3a1f';
  roundRect(ctx, -110, -60, 220, 120, 8);
  ctx.fill();
  ctx.fillStyle = '#f8edeb';
  roundRect(ctx, -100, -50, 200, 100, 6);
  ctx.fill();
  // Roasting pan, candles, plates.
  ctx.fillStyle = '#adb5bd';
  roundRect(ctx, -70, -18, 90, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#e07a5f';
  ctx.beginPath();
  ctx.ellipse(-25, 0, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(60, -30, 4, 0, Math.PI * 2);
  ctx.arc(60, 30, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(56, -26, 8, 10);
  ctx.fillRect(56, 26, 8, 10);
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.arc(-80, -32, 12, 0, Math.PI * 2);
  ctx.arc(-80, 32, 12, 0, Math.PI * 2);
  ctx.arc(80, -32, 12, 0, Math.PI * 2);
  ctx.arc(80, 32, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#370617';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THANKSGIVING TABLE', 0, 78);
  ctx.restore();
}

function drawGate(ctx) {
  // The forest gate: the way out.
  ctx.save();
  ctx.translate(GATE_X - 40, 445);
  for (const [dx, dy, s] of [[-70, -260, 1.2], [70, -260, 1.1], [-80, 260, 1.2], [80, 260, 1.1], [-60, -120, 1], [70, -120, 1]]) {
    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.arc(dx, dy, 46 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#40916c';
    ctx.beginPath();
    ctx.arc(dx - 10, dy - 8, 26 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c3a1f';
    ctx.fillRect(dx - 5, dy + 30, 10, 40);
  }
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(-14, -300, 28, 600);
  ctx.fillStyle = '#40916c';
  ctx.beginPath();
  ctx.ellipse(0, -300, 90, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', 0, -318);
  ctx.restore();
}

function drawWorld(ctx, world, camX) {
  // Grass.
  ctx.fillStyle = '#74a35a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#679652';
  for (let i = 0; i < 40; i++) {
    const gx = ((i * 317) % YARD_W) - camX;
    const gy = YARD_TOP + ((i * 173) % (YARD_BOTTOM - YARD_TOP));
    ctx.beginPath();
    ctx.ellipse(gx, gy, 60, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dirt path down the middle.
  ctx.fillStyle = '#c9a876';
  ctx.fillRect(-camX, 400, YARD_W, 90);
  ctx.fillStyle = '#b89a6a';
  for (let i = 0; i < 60; i++) {
    const px = ((i * 211) % YARD_W) - camX;
    ctx.beginPath();
    ctx.ellipse(px, 420 + ((i * 97) % 50), 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fences top and bottom.
  for (const fy of [YARD_TOP - 28, YARD_BOTTOM + 28]) {
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-camX, fy - 6, YARD_W, 10);
    for (let x = 0; x < YARD_W; x += 90) {
      ctx.fillRect(x - camX - 4, fy - 22, 8, 34);
    }
  }
  // Hay bales.
  ctx.fillStyle = '#e9c46a';
  for (const [hx, hy] of [[620, 210], [1500, 680], [2600, 200], [3500, 690], [4200, 210]]) {
    ctx.beginPath();
    ctx.arc(hx - camX, hy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b08900';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(hx - camX, hy, 22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(-camX, 0);
  drawTable(ctx);
  drawGate(ctx);
  for (const o of world.ovens) drawOven(ctx, o);
  for (const p of world.pickups) drawPickup(ctx, p, world.time);
  for (const k of world.knives) drawKnife(ctx, k, world.time);
  drawFarmer(ctx, world.farmer, world.time);
  // The turkey blinks while invulnerable.
  if (!(world.turkey.invuln > 0 && Math.floor(world.time * 10) % 2 === 0)) {
    drawTurkey(ctx, world.turkey, world.time);
  }
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 0.7);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Mouse walk-target marker.
  if (world.target !== null) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(world.target.x - camX, world.target.y, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(world.target.x - camX - 16, world.target.y);
    ctx.lineTo(world.target.x - camX + 16, world.target.y);
    ctx.moveTo(world.target.x - camX, world.target.y - 16);
    ctx.lineTo(world.target.x - camX, world.target.y + 16);
    ctx.stroke();
  }
}

function drawHud(ctx, world, muted) {
  ctx.fillStyle = 'rgba(20, 33, 20, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, 60);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${world.score}`, 20, 38);
  ctx.fillText(`DISTANCE ${world.distance} / ${GOAL_M} m`, 300, 38);
  ctx.fillText('LIVES', 640, 38);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 730 + i * 34, 30, 22, i < world.lives);
  }
  ctx.textAlign = 'right';
  ctx.fillText(`BEST ${Math.max(world.best, world.score)}`, 1180, 38);
  // Mute button.
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect(ctx, MUTE_BTN.x, MUTE_BTN.y, MUTE_BTN.w, MUTE_BTN.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(muted ? '♪  OFF' : '♪  ON', MUTE_BTN.x + MUTE_BTN.w / 2, MUTE_BTN.y + 24);
  // Progress strip along the bottom: turkey vs farmer, gate at the end.
  const barX = 20;
  const barW = VIEW_W - 40;
  const barY = VIEW_H - 26;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, barX, barY, barW, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  roundRect(ctx, barX, barY, (barW * world.distance) / GOAL_M, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TABLE', barX, barY - 6);
  ctx.textAlign = 'right';
  ctx.fillText('FOREST GATE', barX + barW, barY - 6);
  const tx = barX + (barW * world.distance) / GOAL_M;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(tx, barY + 5, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.arc(tx, barY + 5, 4, 0, Math.PI * 2);
  ctx.fill();
  // Transient message.
  if (world.messageT > 0) {
    ctx.fillStyle = 'rgba(20,33,20,0.75)';
    const msg = world.message;
    ctx.font = 'bold 22px sans-serif';
    const w = ctx.measureText(msg).width + 36;
    roundRect(ctx, (VIEW_W - w) / 2, 74, w, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.textAlign = 'center';
    ctx.fillText(msg, VIEW_W / 2, 104);
  }
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(10, 20, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW_W / 2, 250 + i * 34);
  });
}

function button(ctx, rect, label) {
  ctx.fillStyle = '#e9c46a';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 3;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#370617';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 42);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(world, best, muted) {
      world.best = best;
      const camX = clamp(world.turkey.x - 420, 0, YARD_W - VIEW_W);
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      drawWorld(ctx, world, camX);
      if (world.screen === 'title') {
        overlay(ctx, 'GOBBLE DASH', [
          'A Turkey Escape — Thanksgiving is coming, and YOU are the main course.',
          'Run 600 m from the dinner table to the forest gate. The farmer is right behind you.',
          'Dodge the ovens and the carving knives. Grab corn, pumpkins and golden feathers.',
          '',
          'Move: Arrow keys or WASD — or click anywhere to waddle there.',
          'Space starts · P pauses · M mutes · R restarts',
        ], '#ffd60a');
        button(ctx, START_BTN, '▶  START THE ESCAPE');
        ctx.fillStyle = '#ffe066';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(best > 0 ? `Best score: ${best}` : 'No turkey has ever made it out. Be the first.', VIEW_W / 2, 700);
      } else {
        drawHud(ctx, world, muted);
        if (world.screen === 'paused') {
          overlay(ctx, 'PAUSED', ['Take a breath. The farmer waits for no turkey.', 'Press P or Space to keep running.'], '#fff');
        } else if (world.screen === 'caught') {
          overlay(ctx, 'CAUGHT!', [
            'The farmer got you. Dinner is served… and it is you.',
            `You ran ${world.distance} m of ${GOAL_M} m and scored ${world.score} points.`,
            'The forest gate was so close. Gobble again?',
          ], '#e63946');
          button(ctx, RESTART_BTN, '↻  RUN AGAIN');
        } else if (world.screen === 'escaped') {
          overlay(ctx, 'ESCAPED!', [
            'You made it to the forest gate — no Thanksgiving dinner for you!',
            `You ran the full ${GOAL_M} m and scored ${world.score} points (escape bonus +500).`,
            'The farmer is still looking under the table. Gobble on!',
          ], '#80ed99');
          button(ctx, RESTART_BTN, '↻  RUN AGAIN');
        }
      }
    },
  };
}

export { START_BTN, RESTART_BTN };
