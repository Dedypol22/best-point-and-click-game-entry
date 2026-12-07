// LANTERNKEEPER — main.js: boot, the one loop, the state machine and
// walking to what you clicked. Wren walks to a hotspot, then the hotspot
// answers at once \u2014 double-click skips the walk entirely.

import { VIEW_W, VIEW_H, WALK_SPEED, SEED_DEFAULT, seededRng } from './config.js';
import { SCENES, SCENE_ORDER } from './world.js';
import { createInventory, slotAtPoint } from './inventory.js';
import { createPuzzleState, resolveHotspot, useItemOnHotspot, resolveDialogueAction, objectiveStates, checkEnding } from './puzzles.js';
import { bramDialogue, bramStoryLine, gullDialogue, wrenLine, logbookDialogue } from './dialogue.js';
import { createInput, toViewCoords, hotspotAtPoint, cursorLabelFor, updateHover } from './input.js';
import { drawGame, dialogueChoiceRects } from './render.js';
import { startAmbience, playSfx, toggleMute, isMuted } from './audio.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// ---- game state -----------------------------------------------------------
export function createGame(seed) {
  const rng = seededRng(seed || SEED_DEFAULT);
  // Decorative scatter (stars, stones) is drawn from the seeded rng at
  // load so identical seeds paint identical frames.
  void rng;
  return {
    seed: seed || SEED_DEFAULT,
    scene: 'cliff',
    wrenX: 420,
    wrenY: 585,
    facing: 1,
    walkTarget: null,
    pendingAction: null,
    p: createPuzzleState(),
    inv: createInventory(),
    dialogue: null,
    narration: null,
    hoverHotspot: null,
    hoverSlot: -1,
    cursorLabel: null,
    mouseX: 640,
    mouseY: 360,
    beamAngle: 0.6,
    muted: false,
    time: 0,
    shotMode: false,
    get objectives() {
      return objectiveStates(this.p);
    },
  };
}

const { shot, seed } = shotFromUrl();
const G = createGame(seed);
G.shotMode = shot !== null;
if (shot) applyShot(G, shot);

const input = createInput(canvas);
let lastClickAt = 0;
let lastClickHotspot = null;

// ---- walking --------------------------------------------------------------
function startWalkTo(x, action) {
  const geo = { min: 90, max: 1190 };
  const tx = Math.max(geo.min, Math.min(geo.max, x));
  G.facing = tx >= G.wrenX ? 1 : -1;
  G.walkTarget = tx;
  G.pendingAction = action;
}

function arriveAndAct() {
  const action = G.pendingAction;
  G.pendingAction = null;
  if (!action) return;
  doHotspotAction(action.hotspot, action.sceneId, true);
}

// ---- actions --------------------------------------------------------------
// The single entry point for a hotspot click, from mouse or keyboard.
function doHotspotAction(hotspot, sceneId, arrived) {
  if (!hotspot) return;
  if (!arrived && Math.abs(G.wrenX - hotspot.x) > 60) {
    startWalkTo(hotspot.x, { hotspot, sceneId });
    return;
  }
  const sel = G.inv.selected;
  // Using a selected item on a hotspot first. If the item does not apply
  // to this hotspot, the click still works as a plain click \u2014 a selected
  // flint must never block turning the crank.
  if (sel) {
    const used = useItemOnHotspot(G.p, G.inv, sceneId, hotspot.action, sel);
    if (used) {
      // Scene change first: it clears narration, so the text must follow.
      if (used.moveTo) changeScene(used.moveTo);
      if (used.dialogue) openDialogueKind(used.dialogue);
      else if (used.text) showNarration(used.text);
      if (used.sfx) playSfx(used.sfx);
      afterAction();
      return;
    }
    const itemTargets = ['gull-nest', 'reservoir', 'lens', 'enter-shed', 'beam'];
    if (itemTargets.includes(hotspot.action)) {
      if (sel === 'fish' && hotspot.action !== 'gull-nest') {
        showNarration('The fish is for the gull, not for that.');
        return;
      }
      if (sel === 'oil' && hotspot.action !== 'reservoir') {
        showNarration('Oil belongs in the lamp\u2019s reservoir.');
        return;
      }
      if (sel === 'flint' && hotspot.action !== 'reservoir' && hotspot.action !== 'lens') {
        showNarration('The flint is for striking a spark on the wick.');
        return;
      }
    }
  }
  const res = resolveHotspot(G.p, G.inv, sceneId, hotspot.action, sel);
  // Scene change first: it clears narration, so the text must follow.
  if (res.moveTo) changeScene(res.moveTo);
  if (res.dialogue) {
    openDialogueKind(res.dialogue);
  } else if (res.text) {
    showNarration(res.text);
  }
  if (res.sfx) playSfx(res.sfx);
  afterAction();
}

function openDialogueKind(kind) {
  if (kind === 'bram') {
    G.p.bramTalks += 1;
    G.dialogue = bramDialogue({ bramTalks: G.p.bramTalks, bramGaveFish: G.p.bramGaveFish, gullFed: G.p.gullFed, lit: G.p.lit });
  } else if (kind === 'gull') {
    G.dialogue = gullDialogue({ hasFlint: G.p.hasFlint, hasFish: G.p.hasFish });
  } else if (kind === 'gull-trade') {
    G.dialogue = gullDialogue({ hasFlint: false, hasFish: true });
  } else if (kind === 'logbook') {
    G.dialogue = logbookDialogue(1);
  }
  updateStatus();
}

function chooseDialogue(action) {
  const dlg = G.dialogue;
  G.dialogue = null;
  playSfx('click');
  if (!action || action === 'close') {
    updateStatus();
    return;
  }
  if (action === 'bram-story-1') {
    G.dialogue = bramStoryLine(1);
    return;
  }
  if (action === 'logbook-2') {
    G.dialogue = logbookDialogue(2);
    return;
  }
  if (action === 'logbook-3') {
    G.dialogue = logbookDialogue(3);
    return;
  }
  if (action === 'bram-story-2') {
    G.p.bramTalks = Math.max(G.p.bramTalks, 2);
    G.dialogue = bramStoryLine(2);
    return;
  }
  if (action === 'bram-fish-hint') {
    G.dialogue = wrenLine('Fish. Bram\u2019s smoked fish, if he\u2019ll share it. I should listen to his stories first \u2014 he likes to be heard.');
    return;
  }
  if (action === 'bram-crank') {
    G.dialogue = wrenLine('“Turn the crank once the lamp is lit,” Bram said. “The lens does the rest.”');
    return;
  }
  if (action === 'bram-gull-praise') {
    G.dialogue = wrenLine('The gull circles the lighthouse once, proud as a captain. Fair trade, little thief.');
    return;
  }
  if (action === 'take-fish' || action === 'trade-fish') {
    const res = resolveDialogueAction(G.p, G.inv, action);
    if (res.text) showNarration(res.text);
    if (res.sfx) playSfx(res.sfx);
    afterAction();
    return;
  }
  updateStatus();
}

function showNarration(text) {
  G.narration = text;
  updateStatus();
}

function changeScene(sceneId) {
  if (!SCENES[sceneId]) return;
  G.scene = sceneId;
  G.dialogue = null;
  G.narration = null;
  G.walkTarget = null;
  G.pendingAction = null;
  G.wrenX = sceneId === 'cliff' ? 640 : sceneId === 'lamp' ? 300 : 400;
  G.facing = 1;
  updateStatus();
}

function afterAction() {
  if (G.p.lit && !G.p.cranked) {
    // The lamp hums once it burns.
    playSfx('hum');
  }
  if (checkEnding(G.p)) {
    playSfx('hum');
  }
  updateStatus();
}

function updateStatus() {
  if (!statusEl) return;
  const scene = SCENES[G.scene];
  const done = G.objectives.filter((o) => o.done).length;
  statusEl.textContent = `LANTERNKEEPER. ${scene.name}. Objectives ${done} of 3 done. Inventory: ${G.inv.items.join(', ') || 'empty'}.`;
}

// ---- input wiring ---------------------------------------------------------
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

canvas.addEventListener('pointermove', (e) => {
  const p = toViewCoords(canvas, e.clientX, e.clientY);
  G.mouseX = p.x;
  G.mouseY = p.y;
  input.mouseX = p.x;
  input.mouseY = p.y;
});

canvas.addEventListener('pointerdown', (e) => {
  startAmbience();
  const p = toViewCoords(canvas, e.clientX, e.clientY);
  G.mouseX = p.x;
  G.mouseY = p.y;
  handleClick(p.x, p.y);
});

function handleClick(x, y) {
  // Mute button, top right.
  if (x >= 1216 && x <= 1264 && y >= 60 && y <= 90) {
    G.muted = toggleMute();
    return;
  }
  // Dialogue choices first.
  if (G.dialogue) {
    const rects = dialogueChoiceRects(G.dialogue);
    for (const r of rects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        chooseDialogue(r.action);
        return;
      }
    }
    // Clicking the dialogue box itself closes a line with no choices.
    return;
  }
  // Narration dismisses on any click.
  if (G.narration) {
    G.narration = null;
    return;
  }
  // Inventory slots.
  const slot = slotAtPoint(x, y);
  if (slot >= 0) {
    const id = G.inv.items[slot];
    if (id) {
      G.inv.selected = G.inv.selected === id ? null : id;
      playSfx('click');
    }
    return;
  }
  // Hotspots.
  const h = hotspotAtPoint(G.scene, x, y);
  if (h) {
    const now = performance.now();
    const isDouble = lastClickHotspot === h.id && now - lastClickAt < 350;
    lastClickAt = now;
    lastClickHotspot = h.id;
    playSfx('click');
    if (isDouble) {
      // Double-click: walk instantly, act at once.
      G.wrenX = h.x;
      G.walkTarget = null;
      doHotspotAction(h, G.scene, true);
    } else {
      doHotspotAction(h, G.scene, false);
    }
    return;
  }
  // Clicking bare ground: just walk there.
  const tx = Math.max(90, Math.min(1190, x));
  G.facing = tx >= G.wrenX ? 1 : -1;
  G.walkTarget = tx;
  G.pendingAction = null;
  G.narration = null;
}

window.addEventListener('keydown', (e) => {
  startAmbience();
  if (e.key === 'Escape') {
    if (G.dialogue) { G.dialogue = null; updateStatus(); }
    else if (G.narration) G.narration = null;
    return;
  }
  if (e.key === 'm' || e.key === 'M') {
    G.muted = toggleMute();
    return;
  }
  if (e.key === 'r' || e.key === 'R') {
    if (G.p.ending) resetGame();
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    if (G.dialogue && G.dialogue.choices.length > 0) {
      chooseDialogue(G.dialogue.choices[0].action);
      return;
    }
    if (G.narration) { G.narration = null; return; }
  }
  // Number keys select inventory items; Tab cycles hotspots.
  const n = Number(e.key);
  if (n >= 1 && n <= G.inv.items.length) {
    const id = G.inv.items[n - 1];
    G.inv.selected = G.inv.selected === id ? null : id;
    playSfx('click');
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    const hs = SCENES[G.scene].hotspots;
    const idx = hs.findIndex((h) => G.hoverHotspot && h.id === G.hoverHotspot.id);
    const next = hs[(idx + 1) % hs.length];
    G.hoverHotspot = next;
    G.mouseX = next.x;
    G.mouseY = next.y;
    return;
  }
});

function resetGame() {
  const fresh = createGame(G.seed);
  Object.assign(G, fresh, { seed: G.seed });
  G.shotMode = false;
  updateStatus();
}

// ---- the loop -------------------------------------------------------------
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  // In shot mode the clock is frozen so screenshots are reproducible.
  G.time = G.shotMode ? 1.2 : G.time + dt;
  const t = G.time;
  // Beam sweep.
  G.beamAngle = 0.6 + Math.sin(t * 0.35) * 1.1;
  // Walking: fixed step, answers at once on arrival.
  if (G.walkTarget !== null) {
    const dx = G.walkTarget - G.wrenX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      G.wrenX = G.walkTarget;
      G.walkTarget = null;
      arriveAndAct();
    } else {
      G.wrenX += Math.sign(dx) * step;
      G.facing = Math.sign(dx);
    }
  }
  // Hover + cursor label.
  updateHover(input, G.scene, !!G.dialogue);
  G.hoverHotspot = input.hoverHotspot;
  G.hoverSlot = input.hoverSlot;
  G.cursorLabel = G.hoverHotspot ? cursorLabelFor(G.hoverHotspot, G.inv.selected) : null;
  drawGame(ctx, G, t);
  requestAnimationFrame(frame);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
updateStatus();
requestAnimationFrame(frame);

// Test + harness handle: the playtest drives the real game through this.
window.__lantern = {
  G,
  actions: {
    clickHotspot(id) {
      const h = SCENES[G.scene].hotspots.find((hh) => hh.id === id);
      if (!h) return false;
      G.wrenX = h.x;
      G.walkTarget = null;
      doHotspotAction(h, G.scene, true);
      return true;
    },
    chooseDialogue(action) {
      chooseDialogue(action);
    },
    selectItem(id) {
      if (G.inv.items.includes(id)) G.inv.selected = id;
    },
    changeScene,
    resetGame,
  },
};
