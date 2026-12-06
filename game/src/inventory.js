// LANTERNKEEPER — inventory.js: the inventory strip and item use.
// One job: what Wren carries, what is selected, and where it is drawn.
// Items are used on hotspots (fish on gull, oil on reservoir, flint on
// wick) or combined only where the story allows it \u2014 never everything
// with everything.

import { ITEM_DEFS } from './config.js';

export const INVENTORY_SLOTS = 6;

export function createInventory() {
  return { items: [], selected: null };
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

export function addItem(inv, id) {
  if (!inv.items.includes(id) && inv.items.length < INVENTORY_SLOTS) inv.items.push(id);
  return inv;
}

export function removeItem(inv, id) {
  inv.items = inv.items.filter((i) => i !== id);
  if (inv.selected === id) inv.selected = null;
  return inv;
}

export function selectItem(inv, id) {
  inv.selected = inv.selected === id ? null : id;
  return inv;
}

export function itemName(id) {
  return ITEM_DEFS[id] ? ITEM_DEFS[id].name : id;
}

export function itemBlurb(id) {
  return ITEM_DEFS[id] ? ITEM_DEFS[id].blurb : '';
}

// Inventory strip geometry (1280x720 view): six slots along the bottom.
export function inventoryRects() {
  const rects = [];
  const slotW = 92;
  const slotH = 64;
  const gap = 10;
  const startX = 170;
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    rects.push({ x: startX + i * (slotW + gap), y: 648, w: slotW, h: slotH, index: i });
  }
  return rects;
}

// Which slot (if any) a point in view coordinates falls in.
export function slotAtPoint(x, y) {
  const rects = inventoryRects();
  for (const r of rects) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.index;
  }
  return -1;
}
