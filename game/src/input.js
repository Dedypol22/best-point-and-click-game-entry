// LANTERNKEEPER — input.js: mouse, keyboard and the talking cursor.
// One job: turn pointer and key events into game intents, and say what
// answers back. The cursor label names the hotspot under the mouse
// ("Talk to Bram", "Use flint on wick") so the player never guesses.

import { SCENES } from './world.js';
import { slotAtPoint } from './inventory.js';

export function createInput(canvas) {
  return {
    canvas,
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    hoverHotspot: null,
    hoverSlot: -1,
    keys: {},
  };
}

// Convert a client pointer position to 1280x720 view coordinates.
export function toViewCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 720 / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

export function hotspotAtPoint(sceneId, x, y) {
  const scene = SCENES[sceneId];
  if (!scene) return null;
  for (const h of scene.hotspots) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// Cursor verb for the hotspot under the mouse, honouring the selected item.
export function cursorLabelFor(hotspot, selectedItem) {
  if (!hotspot) return null;
  if (selectedItem === 'fish' && hotspot.action === 'gull-nest') return 'Offer fish to the gull';
  if (selectedItem === 'oil' && hotspot.action === 'reservoir') return 'Pour oil into reservoir';
  if (selectedItem === 'crowbar' && (hotspot.action === 'enter-shed' || hotspot.action === 'beam')) return 'Pry with crowbar';
  if (selectedItem === 'flint' && (hotspot.action === 'reservoir' || hotspot.action === 'lens')) return 'Strike flint on wick';
  if (selectedItem === 'wick' && hotspot.action === 'reservoir') return 'Fit wick into reservoir';
  return hotspot.verb;
}

export function cursorKindFor(hotspot) {
  if (!hotspot) return 'walk';
  return hotspot.kind;
}

// Refresh hover state from the stored mouse position.
export function updateHover(input, sceneId, dialogueOpen) {
  const { mouseX, mouseY } = input;
  input.hoverSlot = dialogueOpen ? -1 : slotAtPoint(mouseX, mouseY);
  input.hoverHotspot = dialogueOpen ? null : hotspotAtPoint(sceneId, mouseX, mouseY);
  return input;
}
