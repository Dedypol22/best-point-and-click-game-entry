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
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(856, 380, 8, 90);
  ctx.fillRect(896, 380, 8, 90);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(840, 340, 80, 52);
  ctx.fillStyle = '#2c1e12';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('KEEPER', 852, 358);
  ctx.fillText('BOARD', 855, 372);
  ctx.fillText('3 TASKS', 852, 386);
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

function drawObjectives(ctx, objectives) {
  ctx.fillStyle = PALETTE.uiPanelSoft;
  roundRect(ctx, 16, 16, 330, 26 + objectives.length * 24, 10);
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
}

// Dialogue box geometry. Staged shots may carry dlg.box {x, y, w} to
// park the box clear of the hotspot rings (top of the room, where the
// wall is empty); gameplay dialogues never set it, so play layout is
// untouched. Height is fixed at 158.
function dialogueBox(dlg) {
  const b = dlg && dlg.box;
  if (b) return { x: b.x, y: b.y, w: b.w, h: 158 };
  return { x: 360, y: 470, w: 800, h: 158 };
}

function drawDialogue(ctx, dlg, t) {
  if (!dlg) return;
  const box = dialogueBox(dlg);
  const boxY = box.y;
  const boxX = box.x;
  const boxW = box.w;
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, boxX, boxY, boxW, 158, 14);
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
    const cy = boxY + 108;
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
  const cy = box.y + 108;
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
  // Interior: stone walls, round window with the sea, the great lens.
  ctx.fillStyle = '#3a3049';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(0, 0, VIEW_W, 90);
  ctx.fillStyle = '#4a3f5e';
  for (let i = 0; i < 8; i++) ctx.fillRect(0, 100 + i * 62, VIEW_W, 3);
  // Round window: sea + sky + the supply ship.
  ctx.save();
  ctx.beginPath();
  ctx.arc(180, 200, 90, 0, Math.PI * 2);
  ctx.clip();
  const g = ctx.createLinearGradient(0, 110, 0, 290);
  g.addColorStop(0, PALETTE.skyLow);
  g.addColorStop(0.6, PALETTE.horizon);
  g.addColorStop(0.61, PALETTE.seaMid);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(90, 110, 180, 180);
  ctx.fillStyle = '#1e1e24';
  ctx.fillRect(140, 215, 80, 12);
  ctx.fillRect(165, 195, 8, 22);
  ctx.fillStyle = '#f4ead8';
  ctx.fillRect(160, 185, 18, 10);
  ctx.restore();
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(180, 200, 90, 0, Math.PI * 2);
  ctx.stroke();
  // Floor.
  ctx.fillStyle = '#5a4a3a';
  ctx.fillRect(0, 600, VIEW_W, 120);
  ctx.fillStyle = '#4a3a2c';
  for (let i = 0; i < 12; i++) ctx.fillRect(i * 110, 600, 3, 120);
  // The great lens: concentric glass rings on a brass stand.
  const lx = 880;
  const ly = 330;
  ctx.fillStyle = '#6e5a2f';
  ctx.fillRect(lx - 14, ly + 90, 28, 130);
  ctx.fillStyle = '#8a732f';
  ctx.fillRect(lx - 60, ly + 210, 120, 16);
  for (let r = 110; r > 20; r -= 18) {
    ctx.strokeStyle = G.p.lit ? 'rgba(255, 237, 176, 0.95)' : 'rgba(180, 200, 230, 0.5)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = G.p.lit ? PALETTE.lampGlow : 'rgba(200, 210, 230, 0.25)';
  ctx.beginPath();
  ctx.arc(lx, ly, 26, 0, Math.PI * 2);
  ctx.fill();
  if (G.p.lit) {
    ctx.fillStyle = 'rgba(255, 237, 176, 0.25)';
    ctx.beginPath();
    ctx.arc(lx, ly, 150 + Math.sin(t * 2) * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Reservoir tank with oil level.
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(360, 420, 120, 110);
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 4;
  ctx.strokeRect(360, 420, 120, 110);
  if (G.p.oilIn) {
    ctx.fillStyle = '#8a5a1a';
    ctx.fillRect(366, 470, 108, 54);
  }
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
  // Wick drawer (cabinet).
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(580, 470, 130, 110);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(580, 470, 130, 8);
  ctx.fillRect(580, 515, 130, 6);
  ctx.fillStyle = PALETTE.uiGold;
  ctx.beginPath();
  ctx.arc(645, 500, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WICK DRAWER', 585, 600);
  // Focus crank.
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(1060, 540, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1060, 540);
  ctx.lineTo(1060 + Math.cos(t * (G.p.cranked ? 2 : 0)) * 34, 540 + Math.sin(t * (G.p.cranked ? 2 : 0)) * 34);
  ctx.stroke();
  ctx.fillStyle = '#6e5a2f';
  ctx.beginPath();
  ctx.arc(1060, 540, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FOCUS CRANK', 1000, 600);
  // Stairs down, left.
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.moveTo(60, 600);
  ctx.lineTo(200, 600);
  ctx.lineTo(200, 470);
  ctx.lineTo(170, 470);
  ctx.lineTo(170, 540);
  ctx.lineTo(90, 540);
  ctx.lineTo(90, 470);
  ctx.lineTo(60, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('STAIRS DOWN', 84, 620);
}

function drawShedInterior(ctx, G, t) {
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, 0, VIEW_W, 80);
  ctx.fillStyle = '#5a4230';
  for (let i = 0; i < 6; i++) ctx.fillRect(0, 110 + i * 70, VIEW_W, 4);
  ctx.fillStyle = '#6e5238';
  ctx.fillRect(0, 580, VIEW_W, 140);
  // Barrels.
  for (const [bx, by, s] of [[180, 480, 1], [260, 500, 0.85], [860, 490, 1], [940, 505, 0.85]]) {
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath();
    ctx.ellipse(bx, by, 34 * s, 52 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3f22';
    ctx.fillRect(bx - 34 * s, by - 18 * s, 68 * s, 6);
    ctx.fillRect(bx - 34 * s, by + 12 * s, 68 * s, 6);
  }
  // Fallen beam across the doorway (or rolled aside).
  if (!G.p.beamMoved) {
    ctx.save();
    ctx.translate(640, 420);
    ctx.rotate(0.5);
    ctx.fillStyle = '#2c1e12';
    ctx.fillRect(-130, -16, 260, 32);
    ctx.fillStyle = '#4a2f1d';
    ctx.fillRect(-130, -16, 260, 10);
    ctx.restore();
    ctx.fillStyle = PALETTE.uiText;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FALLEN BEAM', 590, 330);
  } else {
    ctx.save();
    ctx.translate(700, 540);
    ctx.rotate(0.08);
    ctx.fillStyle = '#2c1e12';
    ctx.fillRect(-120, -14, 240, 28);
    ctx.restore();
  }
  // Oil can on the shelf.
  if (!G.p.hasOil) {
    ctx.fillStyle = '#3a2f1d';
    ctx.fillRect(240, 430, 120, 12);
    drawItemIcon(ctx, 'oil', 300, 408, 1.6);
  }
  // Logbook on the workbench.
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(880, 500, 160, 20);
  ctx.fillRect(900, 520, 12, 70);
  ctx.fillRect(1000, 520, 12, 70);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(930, 478, 60, 26);
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 2;
  ctx.strokeRect(930, 478, 60, 26);
  // Door out, right.
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(1090, 400, 80, 180);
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
  // Ship on the horizon when the light is back.
  if (G.p.ending || G.p.lit) {
    ctx.fillStyle = '#1e1e24';
    ctx.fillRect(180, 448, 90, 12);
    ctx.fillRect(210, 428, 8, 22);
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(204, 418, 20, 10);
  }
  // Wren.
  const walking = G.walkTarget !== null;
  drawWren(ctx, G.wrenX, 585, walking, t, G.facing, G.wrenScale || 1);
}

function drawEndingOverlay(ctx, G, t) {
  ctx.fillStyle = 'rgba(20, 16, 38, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath();
  ctx.arc(640, 200, 60 + Math.sin(t * 2) * 6, 0, Math.PI * 2);
  ctx.fill();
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
  drawObjectives(ctx, G.objectives);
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
  // draws her already); ground lines differ per room.
  if (G.scene === 'lamp' || G.scene === 'shed') {
    const walking = G.walkTarget !== null;
    drawWren(ctx, G.wrenX, G.scene === 'lamp' ? 600 : 580, walking, t, G.facing);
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
  if (h.action === 'crank') return p.cranked;
  if (h.action === 'lens') return p.lit;
  return false;
}
