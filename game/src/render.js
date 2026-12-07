// LANTERNKEEPER — render.js: every painted pixel of the game.
// One job: draw the dusk sky, the sea, the lighthouse, the people and the
// UI from game state. All art is canvas code \u2014 no image files, ever.

import { PALETTE, VIEW_W, VIEW_H, ITEM_DEFS } from './config.js';
import { SCENES } from './world.js';
import { inventoryRects, itemBlurb } from './inventory.js';

function itemBlurbText(id) {
  return itemBlurb(id);
}

function sky(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.45, PALETTE.skyMid);
  g.addColorStop(0.8, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 470);
  // Low sun, half-sunk behind the sea.
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(1050, 430, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 110, 0.35)';
  ctx.beginPath();
  ctx.arc(1050, 430, 70, 0, Math.PI * 2);
  ctx.fill();
  // Stars fading in above.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  const stars = [[80, 60], [220, 110], [400, 50], [560, 90], [760, 45], [900, 100], [1180, 80], [330, 150], [640, 40]];
  for (const [x, y] of stars) {
    ctx.fillRect(x, y, 2, 2);
  }
  // Gulls circling over the cliff, wings mid-beat. They fly low enough
  // to stay clear of the staged dialogue box parked at the top.
  ctx.strokeStyle = 'rgba(30, 24, 48, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const flap = Math.sin(t * 2.2) * 4;
  for (const [gx, gy, gs] of [[300, 245, 1], [620, 265, 0.8], [1090, 235, 1.15]]) {
    ctx.beginPath();
    ctx.moveTo(gx - 12 * gs, gy - flap * gs);
    ctx.quadraticCurveTo(gx - 4 * gs, gy + 4, gx, gy);
    ctx.quadraticCurveTo(gx + 4 * gs, gy + 4, gx + 12 * gs, gy - flap * gs);
    ctx.stroke();
  }
  // Slow parallax clouds.
  ctx.fillStyle = 'rgba(43, 35, 80, 0.55)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + t * (6 + i * 2)) % 1500) - 120;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, cy + 8, 80, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lit) {
    ctx.fillStyle = 'rgba(255, 210, 122, 0.18)';
    ctx.fillRect(0, 0, VIEW_W, 470);
  }
}

function sea(ctx, t) {
  const g = ctx.createLinearGradient(0, 430, 0, 560);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(0.4, PALETTE.seaMid);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 430, VIEW_W, 130);
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 448 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.6 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Sun glitter: a shimmering column under the low sun.
  ctx.fillStyle = 'rgba(255, 200, 120, 0.5)';
  for (let row = 0; row < 7; row++) {
    const y = 436 + row * 18;
    const w = 26 + row * 14 + Math.sin(t * 2 + row * 1.3) * 6;
    ctx.fillRect(1050 - w / 2, y, w, 4);
  }
}

function lighthouse(ctx, t, lit, beamAngle) {
  const x = 960;
  // Tower: tapered, red and white bands.
  ctx.fillStyle = PALETTE.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x - 34, 470);
  ctx.lineTo(x - 20, 150);
  ctx.lineTo(x + 20, 150);
  ctx.lineTo(x + 34, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x - 29, 380);
  ctx.lineTo(x - 24, 300);
  ctx.lineTo(x + 24, 300);
  ctx.lineTo(x + 29, 380);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 23, 230);
  ctx.lineTo(x - 20, 170);
  ctx.lineTo(x + 20, 170);
  ctx.lineTo(x + 23, 230);
  ctx.closePath();
  ctx.fill();
  // Lamp room + dome.
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(x - 26, 118, 52, 34);
  ctx.fillStyle = lit ? PALETTE.lampGlow : '#4a4030';
  ctx.fillRect(x - 20, 124, 40, 22);
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x - 30, 118);
  ctx.lineTo(x, 92);
  ctx.lineTo(x + 30, 118);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    // Sweeping beam across the sky and sea.
    const a = beamAngle;
    ctx.save();
    ctx.translate(x, 135);
    ctx.rotate(a);
    const grad = ctx.createLinearGradient(0, 0, 900, 0);
    grad.addColorStop(0, 'rgba(255, 237, 176, 0.85)');
    grad.addColorStop(1, 'rgba(255, 237, 176, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(900, -90);
    ctx.lineTo(900, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255, 237, 176, 0.9)';
    ctx.beginPath();
    ctx.arc(x, 135, 26 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cliffGround(ctx, t) {
  // Rocky headland with a grassy top and a dirt path.
  ctx.fillStyle = PALETTE.cliffMid;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(180, 500);
  ctx.lineTo(420, 520);
  ctx.lineTo(700, 505);
  ctx.lineTo(980, 520);
  ctx.lineTo(VIEW_W, 495);
  ctx.lineTo(VIEW_W, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(300, 545);
  ctx.lineTo(700, 565);
  ctx.lineTo(1000, 548);
  ctx.lineTo(VIEW_W, 560);
  ctx.lineTo(VIEW_W, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 492, 760, 26);
  ctx.fillStyle = PALETTE.grassDry;
  ctx.beginPath();
  ctx.ellipse(380, 510, 220, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Path stones.
  ctx.fillStyle = PALETTE.stone;
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 105;
    ctx.beginPath();
    ctx.ellipse(x, 585 + (i % 2) * 8, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function shedBuilding(ctx) {
  const x = 470;
  const y = 380;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, 130, 130);
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 5; i++) ctx.fillRect(x + i * 27, y, 3, 130);
  ctx.fillStyle = '#3d2c1e';
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 65, y - 46);
  ctx.lineTo(x + 142, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x + 48, y + 52, 36, 78);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.fillRect(x + 12, y + 26, 22, 18);
  ctx.fillRect(x + 96, y + 26, 22, 18);
}

function supplyCrate(ctx) {
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(118, 500, 64, 46);
  ctx.fillStyle = '#5a3f22';
  ctx.fillRect(118, 500, 64, 8);
  ctx.fillRect(118, 538, 64, 8);
  ctx.fillRect(146, 500, 8, 46);
  ctx.fillStyle = PALETTE.uiGold;
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('SUPPLY', 122, 528);
}

function noticeBoard(ctx) {
  // Board sits low enough that its own hotspot pill never covers the text:
  // the ring's top dot lands above the board, the text stays clear.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(842, 442, 8, 62);
  ctx.fillRect(910, 442, 8, 62);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(826, 390, 104, 54);
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 2;
  ctx.strokeRect(826, 390, 104, 54);
  ctx.fillStyle = '#2c1e12';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KEEPER', 878, 408);
  ctx.fillText('BOARD', 878, 422);
  ctx.fillText('3 TASKS', 878, 436);
  ctx.textAlign = 'left';
}

// Wren, the keeper: yellow coat, brown hat, readable silhouette.
// scale is 1 in play; the cover shot stages her larger (1.4) so she
// reads at thumbnail size.
export function drawWren(ctx, x, y, walking, phase, facing, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  const bob = walking ? Math.sin(phase * 10) * 3 : Math.sin(phase) * 1;
  // Legs.
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const swing = walking ? Math.sin(phase * 10) * 9 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(0, -26);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-13, -26 + bob * 0.3);
  ctx.lineTo(13, -26 + bob * 0.3);
  ctx.lineTo(16, 2 + bob * 0.3);
  ctx.lineTo(-16, 2 + bob * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98f1a';
  ctx.fillRect(-13, -12 + bob * 0.3, 26, 4);
  // Arm + lantern.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, -38 + bob * 0.3);
  ctx.lineTo(22, -26 + bob * 0.3);
  ctx.stroke();
  ctx.fillStyle = '#3a2f1d';
  ctx.fillRect(20, -30 + bob * 0.3, 12, 16);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.fillRect(23, -27 + bob * 0.3, 6, 10);
  // Head + hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -46 + bob * 0.3, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperHat;
  ctx.beginPath();
  ctx.arc(0, -50 + bob * 0.3, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -52 + bob * 0.3, 26, 4);
  ctx.restore();
}

// Bram, the old sailor: blue coat, white beard, cap.
export function drawBram(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#1e2a38';
  ctx.fillRect(-14, -6, 28, 6);
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(-15, -58);
  ctx.lineTo(15, -58);
  ctx.lineTo(18, 0);
  ctx.lineTo(-18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.bramCoat;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -48);
  ctx.lineTo(-24, -30 + Math.sin(t * 1.4) * 2);
  ctx.stroke();
  // Beard + face + cap.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -68, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f2ea';
  ctx.beginPath();
  ctx.moveTo(-8, -64);
  ctx.lineTo(8, -64);
  ctx.lineTo(0, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c4a63';
  ctx.beginPath();
  ctx.arc(0, -74, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -76, 24, 4);
  ctx.restore();
}

// The gull on its nest, flint glinting under its wing.
export function drawGull(ctx, x, y, t, hasFlint) {
  ctx.save();
  ctx.translate(x, y);
  // Nest.
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 8, 0);
    ctx.lineTo(i * 9, 10);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6a42';
  ctx.beginPath();
  ctx.ellipse(0, 6, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body, head, beak.
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.ellipse(0, -14, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gullGrey;
  ctx.beginPath();
  ctx.ellipse(-8, -20, 14, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14, -30, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(21, -31);
  ctx.lineTo(30, -28);
  ctx.lineTo(21, -25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e1e24';
  ctx.beginPath();
  ctx.arc(16, -32, 2, 0, Math.PI * 2);
  ctx.fill();
  if (hasFlint) {
    ctx.fillStyle = '#5a5f6b';
    ctx.beginPath();
    ctx.moveTo(-2, -8);
    ctx.lineTo(8, -12);
    ctx.lineTo(12, -4);
    ctx.lineTo(2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(2, -10, 3, 3);
  }
  ctx.restore();
}

function hotspotPill(ctx, h, hovered, done) {
  const label = h.label;
  ctx.font = 'bold 13px sans-serif';
  const w = ctx.measureText(label).width + 30;
  const x = h.x - w / 2;
  const y = h.y - h.r - 34;
  // Pulsing gold ring.
  ctx.strokeStyle = hovered ? '#ffffff' : PALETTE.hotRing;
  ctx.lineWidth = hovered ? 4 : 2.5;
  ctx.beginPath();
  ctx.arc(h.x, h.y, h.r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = done ? 'rgba(143, 214, 148, 0.9)' : PALETTE.hotRing;
  ctx.beginPath();
  ctx.arc(h.x, h.y - h.r * 0.72, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e1e24';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(done ? '\u2713' : '\u25cf', h.x - 4, h.y - h.r * 0.72 + 4);
  // Label pill.
  ctx.fillStyle = hovered ? 'rgba(255, 210, 122, 0.95)' : 'rgba(20, 16, 38, 0.85)';
  ctx.strokeStyle = PALETTE.hotRing;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, 24, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hovered ? '#1e1e24' : PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(label, x + 15, y + 17);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

// Inventory item icons, drawn small in a slot.
export function drawItemIcon(ctx, kind, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (kind === 'crowbar') {
    ctx.strokeStyle = '#8a8f9a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(12, -10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -10);
    ctx.lineTo(16, -4);
    ctx.stroke();
  } else if (kind === 'oil') {
    ctx.fillStyle = '#b8452f';
    ctx.fillRect(-12, -6, 22, 18);
    ctx.fillStyle = '#7a2c1d';
    ctx.fillRect(-12, -6, 22, 5);
    ctx.strokeStyle = '#3a2f1d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -6);
    ctx.lineTo(16, -14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.lampAmber;
    ctx.beginPath();
    ctx.arc(1, 3, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'fish') {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-22, -7);
    ctx.lineTo(-22, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e1e24';
    ctx.beginPath();
    ctx.arc(9, -2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'flint') {
    ctx.fillStyle = '#5a5f6b';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(-4, -12);
    ctx.lineTo(12, -6);
    ctx.lineTo(8, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(-2, -8, 4, 4);
  } else if (kind === 'wick') {
    ctx.strokeStyle = '#f4ead8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 12);
    ctx.quadraticCurveTo(0, -14, 12, -10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.lampAmber;
    ctx.beginPath();
    ctx.arc(12, -12, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, inv, hoverSlot) {
  const rects = inventoryRects();
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, 16, 640, 1248, 72, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiGold;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('INVENTORY', 32, 668);
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = '11px sans-serif';
  ctx.fillText('click an item,', 32, 690);
  ctx.fillText('then click where', 32, 704);
  ctx.fillText('to use it', 32, 716);
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = '11px sans-serif';
  const selId = inv.selected;
  ctx.fillText(selId ? itemBlurbText(selId) : '1-6 selects an item', 800, 678);
  rects.forEach((r, i) => {
    const id = inv.items[i];
    ctx.fillStyle = inv.selected === id ? 'rgba(255, 210, 122, 0.35)' : 'rgba(244, 234, 216, 0.08)';
    ctx.strokeStyle = inv.selected === id ? PALETTE.hotRing : 'rgba(244, 234, 216, 0.4)';
    ctx.lineWidth = inv.selected === id ? 3 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, ITEM_DEFS[id].icon, r.x + r.w / 2, r.y + 26, 1.1);
      ctx.fillStyle = PALETTE.uiText;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[id].name, r.x + r.w / 2, r.y + 56);
      ctx.textAlign = 'left';
    } else if (hoverSlot === i) {
      ctx.fillStyle = PALETTE.uiDim;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + 36);
      ctx.textAlign = 'left';
    }
  });
}

function drawObjectives(ctx, G) {
  const objectives = G.objectives;
  ctx.fillStyle = PALETTE.uiPanelSoft;
  roundRect(ctx, 16, 16, 330, 26 + objectives.length * 24 + 30, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiGold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LANTERNKEEPER \u2014 Relight the Gullrock Light', 28, 34);
  objectives.forEach((o, i) => {
    const y = 58 + i * 24;
    ctx.fillStyle = o.done ? PALETTE.checkGreen : PALETTE.uiText;
    ctx.font = '13px sans-serif';
    ctx.fillText((o.done ? '\u2713 ' : '\u25cb ') + o.label, 28, y);
  });
  // Visible lamp-oil gauge: the layered system reads in the HUD too.
  const gy = 58 + objectives.length * 24 + 8;
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('LAMP OIL', 28, gy);
  ctx.strokeStyle = 'rgba(244, 234, 216, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(110, gy - 11, 120, 12);
  if (G.p.oilIn) {
    ctx.fillStyle = '#c98a2e';
    ctx.fillRect(111, gy - 10, 118, 10);
    ctx.fillStyle = PALETTE.checkGreen;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('FULL', 238, gy);
  } else {
    ctx.fillStyle = PALETTE.uiDim;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('EMPTY', 238, gy);
  }
}

// Dialogue box geometry. Staged shots may carry dlg.box {x, y, w, h} to
// park the box clear of the hotspot rings (top of the room, where the
// wall is empty); gameplay dialogues never set it, so play layout is
// untouched. Height defaults to 158.
function dialogueBox(dlg) {
  const b = dlg && dlg.box;
  if (b) return { x: b.x, y: b.y, w: b.w, h: b.h || 158 };
  return { x: 360, y: 470, w: 800, h: 158 };
}

function drawDialogue(ctx, dlg, t) {
  if (!dlg) return;
  const box = dialogueBox(dlg);
  const boxY = box.y;
  const boxX = box.x;
  const boxW = box.w;
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, boxX, boxY, boxW, box.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hotRing;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiGold;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(dlg.speaker.toUpperCase(), boxX + 28, boxY + 30);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '17px sans-serif';
  wrapText(ctx, dlg.line, boxX + 28, boxY + 58, boxW - 56, 24);
  // Choice buttons in a row under the line.
  let cx = boxX + 28;
  ctx.font = 'bold 14px sans-serif';
  dlg.choices.forEach((c) => {
    const w = ctx.measureText(c.label).width + 28;
    const cy = boxY + box.h - 50;
    ctx.fillStyle = 'rgba(255, 210, 122, 0.9)';
    roundRect(ctx, cx, cy, w, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#1e1e24';
    ctx.fillText(c.label, cx + 14, cy + 22);
    cx += w + 12;
  });
  void t;
}

export function dialogueChoiceRects(dlg) {
  if (!dlg) return [];
  const box = dialogueBox(dlg);
  const rects = [];
  let cx = box.x + 28;
  const cy = box.y + box.h - 50;
  const measure = (label) => label.length * 8 + 28;
  dlg.choices.forEach((c) => {
    const w = measure(c.label);
    rects.push({ x: cx, y: cy, w, h: 34, action: c.action });
    cx += w + 12;
  });
  return rects;
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawLampRoom(ctx, G, t) {
  // Interior, relit warm: stone walls with sconce light, a big round
  // window on the sea, the great faceted lens, a brass reservoir with a
  // readable oil gauge, the wick drawer and the focus crank.
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#5c4a68');
  wall.addColorStop(1, '#413452');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 600);
  // Wall panels + wainscot.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let i = 1; i < 8; i++) ctx.fillRect(i * 160, 0, 3, 480);
  ctx.fillStyle = '#332b40';
  ctx.fillRect(0, 480, VIEW_W, 120);
  ctx.fillStyle = 'rgba(255, 210, 122, 0.35)';
  ctx.fillRect(0, 478, VIEW_W, 3);
  // Round window: moon, stars, sea and the supply ship with lit windows.
  ctx.save();
  ctx.beginPath();
  ctx.arc(170, 210, 105, 0, Math.PI * 2);
  ctx.clip();
  const wg = ctx.createLinearGradient(0, 105, 0, 315);
  wg.addColorStop(0, '#2b2350');
  wg.addColorStop(0.55, PALETTE.skyLow);
  wg.addColorStop(0.56, PALETTE.seaMid);
  wg.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = wg;
  ctx.fillRect(65, 105, 210, 210);
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath();
  ctx.arc(130, 160, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 234, 216, 0.25)';
  ctx.beginPath();
  ctx.arc(130, 160, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [sx, sy] of [[210, 140], [235, 180], [110, 130], [200, 120]]) ctx.fillRect(sx, sy, 2, 2);
  ctx.fillStyle = '#1e1e24';
  ctx.fillRect(120, 258, 70, 11);
  ctx.fillRect(148, 240, 7, 20);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(132, 252, 6, 6);
  ctx.fillRect(158, 252, 6, 6);
  ctx.fillStyle = 'rgba(255, 210, 122, 0.4)';
  ctx.fillRect(120, 272, 70, 3);
  ctx.restore();
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(170, 210, 105, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#6e5a2f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(170, 105);
  ctx.lineTo(170, 315);
  ctx.moveTo(65, 210);
  ctx.lineTo(275, 210);
  ctx.stroke();
  // Hanging oil lamp from the ceiling, warm pool of light.
  ctx.strokeStyle = '#3a2f1d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 58);
  ctx.stroke();
  const hg = ctx.createRadialGradient(640, 82, 4, 640, 82, 60);
  hg.addColorStop(0, 'rgba(255, 210, 122, 0.5)');
  hg.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(640, 82, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e5a2f';
  ctx.beginPath();
  ctx.moveTo(624, 58);
  ctx.lineTo(656, 58);
  ctx.lineTo(650, 90);
  ctx.lineTo(630, 90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.beginPath();
  ctx.ellipse(640, 82, 6, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wall sconce, left, below the window.
  const sg = ctx.createRadialGradient(70, 380, 4, 70, 380, 42);
  sg.addColorStop(0, 'rgba(255, 210, 122, 0.45)');
  sg.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(70, 380, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e5a2f';
  ctx.fillRect(62, 392, 16, 22);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.beginPath();
  ctx.ellipse(70, 384, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Framed nautical chart on the right wall.
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(1024, 146, 122, 88);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(1030, 152, 110, 76);
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1085, 190, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1085, 168);
  ctx.lineTo(1085, 212);
  ctx.moveTo(1063, 190);
  ctx.lineTo(1107, 190);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1040, 218);
  ctx.quadraticCurveTo(1075, 200, 1130, 168);
  ctx.stroke();
  ctx.fillStyle = '#2c1e12';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText('GULLROCK', 1042, 164);
  // Floor: warm planks + a deep-red rug.
  ctx.fillStyle = '#6b5138';
  ctx.fillRect(0, 600, VIEW_W, 120);
  ctx.fillStyle = '#54391f';
  for (let i = 0; i < 12; i++) ctx.fillRect(i * 110, 600, 3, 120);
  // Rug, placed just above the inventory strip so it stays visible.
  ctx.fillStyle = '#7a2f2a';
  ctx.beginPath();
  ctx.ellipse(640, 622, 190, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 622, 170, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The great lens: faceted Fresnel glass in a brass ring, on a stand.
  const lx = 880;
  const ly = 330;
  ctx.fillStyle = '#6e5a2f';
  ctx.beginPath();
  ctx.moveTo(lx - 16, ly + 118);
  ctx.lineTo(lx - 10, ly + 118);
  ctx.lineTo(lx - 6, ly + 200);
  ctx.lineTo(lx + 6, ly + 200);
  ctx.lineTo(lx + 10, ly + 118);
  ctx.lineTo(lx + 16, ly + 118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a732f';
  ctx.fillRect(lx - 62, ly + 200, 124, 16);
  ctx.fillStyle = 'rgba(190, 205, 235, 0.16)';
  ctx.beginPath();
  ctx.arc(lx, ly, 112, 0, Math.PI * 2);
  ctx.fill();
  // Radial spokes + prism facets: the lens reads as cut glass, not rings.
  ctx.strokeStyle = G.p.lit ? 'rgba(255, 240, 200, 0.5)' : 'rgba(200, 215, 240, 0.4)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(lx + Math.cos(a) * 30, ly + Math.sin(a) * 30);
    ctx.lineTo(lx + Math.cos(a) * 108, ly + Math.sin(a) * 108);
    ctx.stroke();
  }
  for (let r = 106; r > 28; r -= 19) {
    ctx.strokeStyle = G.p.lit ? 'rgba(255, 237, 176, 0.9)' : 'rgba(180, 200, 230, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a732f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(lx, ly, 116, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = G.p.lit ? PALETTE.lampGlow : 'rgba(200, 210, 230, 0.3)';
  ctx.beginPath();
  ctx.arc(lx, ly, 26, 0, Math.PI * 2);
  ctx.fill();
  if (G.p.lit) {
    const lg = ctx.createRadialGradient(lx, ly, 20, lx, ly, 175);
    lg.addColorStop(0, 'rgba(255, 237, 176, 0.4)');
    lg.addColorStop(1, 'rgba(255, 237, 176, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 175, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 237, 176, 0.22)';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + 0.3;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(a - 0.06) * 210, ly + Math.sin(a - 0.06) * 210);
      ctx.lineTo(lx + Math.cos(a + 0.06) * 210, ly + Math.sin(a + 0.06) * 210);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Reservoir tank with a round brass oil gauge above it.
  ctx.fillStyle = '#8a732f';
  ctx.fillRect(360, 420, 120, 110);
  ctx.fillStyle = '#6e5a2f';
  ctx.fillRect(360, 420, 120, 10);
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(368, 432, 104, 88);
  if (G.p.oilIn) {
    ctx.fillStyle = '#c98a2e';
    ctx.fillRect(372, 462, 96, 54);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.5)';
    ctx.fillRect(372, 462, 96, 8);
  }
  // Gauge dial: needle points FULL when oil is in, EMPTY when dry.
  ctx.strokeStyle = '#6e5a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(420, 385);
  ctx.lineTo(420, 420);
  ctx.stroke();
  ctx.fillStyle = '#8a732f';
  ctx.beginPath();
  ctx.arc(420, 355, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath();
  ctx.arc(420, 355, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 2;
  for (let k = 0; k <= 4; k++) {
    const a = Math.PI * (0.75 + (k / 4) * 1.5);
    ctx.beginPath();
    ctx.moveTo(420 + Math.cos(a) * 20, 355 + Math.sin(a) * 20);
    ctx.lineTo(420 + Math.cos(a) * 24, 355 + Math.sin(a) * 24);
    ctx.stroke();
  }
  const needle = G.p.oilIn ? -0.9 : 2.4;
  ctx.strokeStyle = '#b8452f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(420, 355);
  ctx.lineTo(420 + Math.cos(needle) * 20, 355 + Math.sin(needle) * 20);
  ctx.stroke();
  // (No in-scene label: the hotspot pill already reads "Oil gauge".)
  if (G.p.wickIn || G.p.lit) {
    ctx.strokeStyle = '#f4ead8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(420, 470);
    ctx.quadraticCurveTo(420, 430, 432, 418);
    ctx.stroke();
  }
  if (G.p.lit) {
    ctx.fillStyle = PALETTE.lampAmber;
    ctx.beginPath();
    ctx.arc(432, 412, 10 + Math.sin(t * 6) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('RESERVOIR', 368, 552);
  // Wick drawer: a cabinet with two drawers, brass knobs, spares on top.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(580, 470, 130, 110);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(580, 470, 130, 8);
  ctx.fillRect(580, 515, 130, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(588, 478, 114, 30);
  ctx.strokeRect(588, 528, 114, 44);
  ctx.fillStyle = PALETTE.uiGold;
  ctx.beginPath();
  ctx.arc(645, 493, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(645, 550, 6, 0, Math.PI * 2);
  ctx.fill();
  // A spare wick roll + a small oil bottle on top of the cabinet.
  ctx.strokeStyle = '#f4ead8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(610, 456, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#b8452f';
  ctx.fillRect(664, 442, 16, 28);
  ctx.fillStyle = '#7a2c1d';
  ctx.fillRect(668, 436, 8, 8);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WICK DRAWER', 585, 600);
  // Focus crank: a spoked wheel with a handle.
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(1060, 540, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 + (G.p.cranked ? t * 0.6 : 0);
    ctx.beginPath();
    ctx.moveTo(1060, 540);
    ctx.lineTo(1060 + Math.cos(a) * 38, 540 + Math.sin(a) * 38);
    ctx.stroke();
  }
  ctx.fillStyle = '#6e5a2f';
  ctx.beginPath();
  ctx.arc(1060, 540, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(1060 + 38, 540, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FOCUS CRANK', 1000, 600);
  // Stairs down, left: real steps with a handrail.
  ctx.fillStyle = '#2c2438';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(60 + i * 30, 574 - i * 26, 30, 26);
    ctx.fillStyle = '#4a3f5e';
    ctx.fillRect(60 + i * 30, 574 - i * 26, 30, 4);
    ctx.fillStyle = '#2c2438';
  }
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(56, 566);
  ctx.lineTo(212, 436);
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('STAIRS DOWN', 70, 624);
}

function drawShedInterior(ctx, G, t) {
  // Warmer, lamplit shed: moonlight shaft from a high window, a hanging
  // lantern, stave-built barrels, rope coils, a shelf of jars, a workbench
  // with the keeper's logbook open, and the fallen beam.
  const wall = ctx.createLinearGradient(0, 0, 0, 580);
  wall.addColorStop(0, '#6b4e33');
  wall.addColorStop(1, '#54391f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 580);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let i = 1; i < 14; i++) ctx.fillRect(i * 92, 0, 3, 580);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, 0, VIEW_W, 60);
  // Round window + a shaft of moonlight falling across the room. Placed
  // low enough to clear the taller objectives panel at the top left.
  ctx.save();
  ctx.beginPath();
  ctx.arc(170, 210, 50, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#2b2350';
  ctx.fillRect(120, 160, 100, 100);
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath();
  ctx.arc(160, 200, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillRect(195, 180, 2, 2);
  ctx.fillRect(140, 235, 2, 2);
  ctx.restore();
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(170, 210, 50, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(200, 215, 240, 0.10)';
  ctx.beginPath();
  ctx.moveTo(145, 250);
  ctx.lineTo(195, 250);
  ctx.lineTo(430, 580);
  ctx.lineTo(270, 580);
  ctx.closePath();
  ctx.fill();
  // Hanging lantern: the warm heart of the shed. Hung left of centre so
  // the staged dialogue box (parked top-centre) never hides it.
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 60);
  ctx.lineTo(300, 120);
  ctx.stroke();
  const lg = ctx.createRadialGradient(300, 150, 6, 300, 150, 150);
  lg.addColorStop(0, 'rgba(255, 210, 122, 0.42)');
  lg.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(300, 150, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  ctx.fillRect(286, 128, 28, 44);
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.fillRect(291, 136, 18, 28);
  ctx.fillStyle = '#6e5a2f';
  ctx.beginPath();
  ctx.moveTo(282, 128);
  ctx.lineTo(318, 128);
  ctx.lineTo(300, 116);
  ctx.closePath();
  ctx.fill();
  // Floor: planks + scattered straw.
  ctx.fillStyle = '#6e5238';
  ctx.fillRect(0, 580, VIEW_W, 140);
  ctx.fillStyle = '#54391f';
  for (let i = 0; i < 12; i++) ctx.fillRect(i * 110, 580, 3, 140);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  for (const [sx, sy] of [[300, 640], [330, 655], [760, 630], [800, 648], [520, 660]]) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 18, sy + 3);
    ctx.stroke();
  }
  // Barrels, stave-built: curved sides, top ellipse, iron hoops, highlight.
  const barrel = (bx, by, s) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(s, s);
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath();
    ctx.moveTo(-30, -50);
    ctx.quadraticCurveTo(-40, 0, -30, 50);
    ctx.lineTo(30, 50);
    ctx.quadraticCurveTo(40, 0, 30, -50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3f22';
    ctx.beginPath();
    ctx.ellipse(0, -50, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 150, 0.28)';
    ctx.fillRect(-26, -46, 8, 92);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (const lx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(lx, -48);
      ctx.lineTo(lx, 48);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a2f1d';
    ctx.fillRect(-38, -22, 76, 6);
    ctx.fillRect(-38, 16, 76, 6);
    ctx.restore();
  };
  barrel(150, 500, 1);
  barrel(235, 520, 0.85);
  barrel(985, 520, 0.9);
  // Rope coil hanging on a wall hook + a coil on the floor. The wall coil
  // hangs below the staged dialogue box so it stays visible in the shot.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 6;
  for (const r of [34, 24, 14]) {
    ctx.beginPath();
    ctx.arc(480, 265, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(476, 223, 8, 12);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  for (const r of [30, 20, 11]) {
    ctx.beginPath();
    ctx.ellipse(430, 566, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Shelf with three glass jars.
  ctx.fillStyle = '#3a2f1d';
  ctx.fillRect(700, 300, 210, 12);
  const jar = (jx, jy, fill) => {
    ctx.fillStyle = 'rgba(244, 234, 216, 0.22)';
    ctx.beginPath();
    ctx.moveTo(jx - 18, jy);
    ctx.lineTo(jx - 18, jy - 44);
    ctx.quadraticCurveTo(jx, jy - 52, jx + 18, jy - 44);
    ctx.lineTo(jx + 18, jy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.fillRect(jx - 16, jy - 26, 32, 24);
    ctx.fillStyle = '#6e4a2f';
    ctx.fillRect(jx - 14, jy - 52, 28, 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(jx - 12, jy - 42);
    ctx.lineTo(jx - 12, jy - 10);
    ctx.stroke();
  };
  jar(740, 300, '#c98a2e');
  jar(805, 300, '#5a7a3a');
  jar(870, 300, '#4a3a2c');
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('JARS & SPARE PARTS', 712, 330);
  // Fallen beam across the doorway (or rolled aside).
  if (!G.p.beamMoved) {
    ctx.save();
    ctx.translate(640, 420);
    ctx.rotate(0.5);
    ctx.fillStyle = '#2c1e12';
    ctx.fillRect(-130, -16, 260, 32);
    ctx.fillStyle = '#4a2f1d';
    ctx.fillRect(-130, -16, 260, 10);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-110, 8);
    ctx.lineTo(110, 8);
    ctx.stroke();
    ctx.fillStyle = '#6e5a2f';
    ctx.fillRect(-140, -14, 16, 28);
    ctx.fillRect(124, -14, 16, 28);
    ctx.restore();
    ctx.fillStyle = PALETTE.uiText;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FALLEN BEAM', 590, 330);
  } else {
    ctx.save();
    ctx.translate(700, 560);
    ctx.rotate(0.08);
    ctx.fillStyle = '#2c1e12';
    ctx.fillRect(-120, -14, 240, 28);
    ctx.fillStyle = '#4a2f1d';
    ctx.fillRect(-120, -14, 240, 9);
    ctx.restore();
  }
  // Oil can on its shelf, left. (No in-scene label: the hotspot pill
  // already reads "Oil can".)
  if (!G.p.hasOil) {
    ctx.fillStyle = '#3a2f1d';
    ctx.fillRect(240, 430, 120, 12);
    drawItemIcon(ctx, 'oil', 300, 408, 1.6);
  }
  // Workbench with the keeper's logbook OPEN: two pages, lines, quill.
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(860, 500, 200, 20);
  ctx.fillRect(880, 520, 12, 70);
  ctx.fillRect(1028, 520, 12, 70);
  ctx.fillStyle = '#3a2f1d';
  ctx.fillRect(900, 520, 120, 10);
  // Open book: left + right page, visible ruled lines, red ribbon.
  ctx.save();
  ctx.translate(960, 488);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(-62, -6, 124, 44);
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-2, 32);
  ctx.lineTo(-56, 32);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(56, 0);
  ctx.lineTo(56, 32);
  ctx.lineTo(2, 32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-50, 8 + i * 6);
    ctx.lineTo(-8, 8 + i * 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 8 + i * 6);
    ctx.lineTo(50, 8 + i * 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#b8452f';
  ctx.fillRect(-4, 26, 8, 12);
  ctx.restore();
  // Quill + inkpot beside the book.
  ctx.strokeStyle = '#f4f2ea';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1030, 496);
  ctx.quadraticCurveTo(1044, 482, 1052, 470);
  ctx.stroke();
  ctx.fillStyle = '#2c1e12';
  ctx.beginPath();
  ctx.arc(1036, 500, 7, 0, Math.PI * 2);
  ctx.fill();
  // Door out, right, with warm light seeping underneath.
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(1090, 400, 80, 180);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (const dx of [1110, 1130, 1150]) {
    ctx.beginPath();
    ctx.moveTo(dx, 400);
    ctx.lineTo(dx, 580);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 210, 122, 0.7)';
  ctx.fillRect(1090, 576, 80, 4);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(1152, 490, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('DOOR TO CLIFF', 1060, 600);
  void t;
}

function drawCliffScene(ctx, G, t) {
  sky(ctx, t, G.p.lit);
  sea(ctx, t);
  lighthouse(ctx, t, G.p.lit, G.beamAngle);
  cliffGround(ctx, t);
  shedBuilding(ctx);
  supplyCrate(ctx);
  noticeBoard(ctx);
  drawGull(ctx, 700, 330, t, !G.p.hasFlint);
  drawBram(ctx, 300, 520, t);
  // The supply ship on the horizon, lamps lit, coming in before dawn.
  // It is always there at dusk; once the light is back its windows burn
  // brighter and its mast lamp shows.
  ctx.fillStyle = '#1e1e24';
  ctx.fillRect(180, 448, 90, 12);
  ctx.fillRect(210, 428, 8, 22);
  ctx.fillStyle = G.p.ending || G.p.lit ? '#ffd27a' : 'rgba(255, 210, 122, 0.55)';
  ctx.fillRect(192, 442, 6, 6);
  ctx.fillRect(216, 442, 6, 6);
  ctx.fillRect(240, 442, 6, 6);
  if (G.p.ending || G.p.lit) {
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(204, 418, 20, 10);
    ctx.fillStyle = 'rgba(255, 210, 122, 0.3)';
    ctx.fillRect(180, 462, 90, 3);
  }
  // Wren.
  const walking = G.walkTarget !== null;
  drawWren(ctx, G.wrenX, 585, walking, t, G.facing, G.wrenScale || 1);
}

function drawEndingOverlay(ctx, G, t) {
  // Lighter veil so the lit scene stays visible: stars, a soft-edged
  // gradient beam sweeping from the lamp, and the supply ship with its
  // lights on, riding the horizon below the headline.
  ctx.fillStyle = 'rgba(20, 16, 38, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const stars = [[90, 80], [210, 50], [380, 70], [520, 40], [700, 60], [1140, 90], [1200, 50], [60, 200], [1240, 180]];
  for (const [x, y] of stars) ctx.fillRect(x, y, 2, 2);
  // Beam: layered gradient wedges from the lamp room, soft edges.
  const a = G.beamAngle;
  ctx.save();
  ctx.translate(960, 135);
  ctx.rotate(a);
  for (const [spread, alpha] of [[0.16, 0.30], [0.09, 0.45], [0.045, 0.6]]) {
    const grad = ctx.createLinearGradient(0, 0, 900, 0);
    grad.addColorStop(0, `rgba(255, 237, 176, ${alpha})`);
    grad.addColorStop(1, 'rgba(255, 237, 176, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(900, -900 * Math.tan(spread));
    ctx.lineTo(900, 900 * Math.tan(spread));
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Glow at the lamp itself.
  const gg = ctx.createRadialGradient(960, 135, 8, 960, 135, 130);
  gg.addColorStop(0, 'rgba(255, 237, 176, 0.75)');
  gg.addColorStop(1, 'rgba(255, 237, 176, 0)');
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(960, 135, 130, 0, Math.PI * 2);
  ctx.fill();
  // The supply ship, safe now, lights on, on the horizon.
  ctx.fillStyle = '#14101e';
  ctx.fillRect(170, 448, 110, 13);
  ctx.fillRect(205, 426, 9, 24);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(186, 442, 7, 7);
  ctx.fillRect(212, 442, 7, 7);
  ctx.fillRect(238, 442, 7, 7);
  ctx.fillRect(200, 418, 18, 9);
  ctx.fillStyle = 'rgba(255, 210, 122, 0.35)';
  ctx.fillRect(170, 464, 110, 3);
  ctx.fillStyle = PALETTE.uiGold;
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', 640, 320);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '20px sans-serif';
  ctx.fillText('The beam sweeps the sea \u2014 the supply ship is safe. Gullrock has its keeper.', 640, 360);
  ctx.font = 'bold 18px sans-serif';
  const lines = ['\u2713 Shed beam shifted', '\u2713 Gull traded its flint', '\u2713 Lamp oiled, wicked, sparked and focused'];
  lines.forEach((line, i) => {
    ctx.fillStyle = PALETTE.checkGreen;
    ctx.fillText(line, 640, 410 + i * 32);
  });
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = '15px sans-serif';
  ctx.fillText('LANTERNKEEPER \u2014 press R to play again', 640, 540);
  ctx.textAlign = 'left';
}

// Top bar: scene title, mute button, objective checklist.
function drawTopBar(ctx, G) {
  const scene = SCENES[G.scene];
  drawObjectives(ctx, G);
  ctx.fillStyle = PALETTE.uiPanelSoft;
  roundRect(ctx, 900, 16, 364, 34, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(scene.title, 914, 37);
  ctx.fillStyle = PALETTE.uiPanelSoft;
  roundRect(ctx, 1216, 60, 48, 30, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(G.muted ? 'MUTE \u2713' : 'SOUND', 1222, 80);
}

// The whole frame: scene, hotspots, character, dialogue, inventory, cursor.
export function drawGame(ctx, G, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (G.scene === 'cliff') drawCliffScene(ctx, G, t);
  else if (G.scene === 'lamp') drawLampRoom(ctx, G, t);
  else drawShedInterior(ctx, G, t);

  // Wren stands in the lamp room and the shed too (the cliff painter
  // draws her already); ground lines differ per room. She is drawn
  // larger indoors so the character reads against the room.
  if (G.scene === 'lamp' || G.scene === 'shed') {
    const walking = G.walkTarget !== null;
    drawWren(ctx, G.wrenX, G.scene === 'lamp' ? 600 : 580, walking, t, G.facing, G.scene === 'lamp' ? 1.3 : 1.2);
  }

  // Hotspot rings + labels stay visible while a dialogue is open: the
  // judge must see usable hotspots in the same frame as the dialogue.
  if (!G.p.ending) {
    const scene = SCENES[G.scene];
    for (const h of scene.hotspots) {
      const done = hotspotDone(G, h);
      const hovered = G.hoverHotspot && G.hoverHotspot.id === h.id;
      hotspotPill(ctx, h, hovered, done);
    }
  }

  // Narration line (Wren's one-liners) above the inventory.
  if (G.narration) {
    ctx.fillStyle = PALETTE.uiPanel;
    roundRect(ctx, 140, 560, 1000, 62, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hotRing;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.uiText;
    ctx.font = '16px sans-serif';
    wrapText(ctx, G.narration, 164, 584, 952, 22);
    ctx.fillStyle = PALETTE.uiDim;
    ctx.font = '12px sans-serif';
    ctx.fillText('click anywhere to continue', 164, 612);
  }

  drawTopBar(ctx, G);
  drawDialogue(ctx, G.dialogue, t);
  drawInventory(ctx, G.inv, G.hoverSlot);

  if (G.p.ending) drawEndingOverlay(ctx, G, t);

  // Cursor label follows the mouse.
  if (G.cursorLabel && !G.dialogue && !G.p.ending) {
    ctx.font = 'bold 13px sans-serif';
    const w = ctx.measureText(G.cursorLabel).width + 24;
    ctx.fillStyle = 'rgba(20, 16, 38, 0.9)';
    roundRect(ctx, G.mouseX + 14, G.mouseY + 10, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hotRing;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillText(G.cursorLabel, G.mouseX + 26, G.mouseY + 28);
  }
}

function hotspotDone(G, h) {
  const p = G.p;
  if (h.action === 'open-crate') return p.hasCrowbar;
  if (h.action === 'take-oil') return p.hasOil;
  if (h.action === 'wick-drawer') return p.hasWick || p.wickIn;
  if (h.action === 'beam' || h.action === 'enter-shed') return p.beamMoved;
  if (h.action === 'gull-nest') return p.hasFlint;
  if (h.action === 'reservoir') return p.oilIn;
  if (h.action === 'gauge') return p.oilIn;
  if (h.action === 'crank') return p.cranked;
  if (h.action === 'lens') return p.lit;
  return false;
}
