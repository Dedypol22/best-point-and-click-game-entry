// LANTERNKEEPER — shots.js: deterministic staged states for ?shot=.
// One job: set up each screenshot's exact game state from a seed, so a
// screenshot is a real render of the game's own code, taken twice alike.
// Shot states are staged progress (a maker may show any real state of the
// game); every element on screen is drawn by the game itself.

import { bramDialogue, gullDialogue, wrenLine } from './dialogue.js';

// Apply a shot name to a fresh game state G. Returns true when known.
export function applyShot(G, name) {
  const p = G.p;
  const inv = G.inv;
  const setItems = (ids) => {
    inv.items = [...ids];
    inv.selected = null;
  };
  if (name === 'cover') {
    // Cliff at dusk: Wren mid-walk, Bram talking, 3+ labelled hotspots,
    // inventory holding oil can + fish. Wren stands left of the dialogue
    // box so the character stays visible in the same frame.
    G.scene = 'cliff';
    G.wrenX = 240;
    G.wrenScale = 1.4;
    G.facing = 1;
    G.walkTarget = null;
    p.hasCrowbar = true;
    p.beamMoved = true;
    p.hasOil = true;
    p.bramTalks = 1;
    setItems(['oil', 'fish']);
    p.hasFish = true;
    G.dialogue = bramDialogue({ bramTalks: 1, bramGaveFish: false, gullFed: false, lit: false });
    // Park the box at the top of the sky so every hotspot ring, Bram and
    // Wren stay fully visible in the same frame as the dialogue.
    G.dialogue.box = { x: 380, y: 60, w: 560 };
    G.narration = null;
    return true;
  }
  if (name === 'lamproom') {
    // Lamp room: lens, crank, reservoir; Wren's line; flint + wick carried.
    // Wren stands clear of the stairs, right of the dialogue box.
    G.scene = 'lamp';
    G.wrenX = 260;
    G.facing = 1;
    G.walkTarget = null;
    p.hasCrowbar = true;
    p.beamMoved = true;
    p.hasOil = true;
    p.oilIn = true;
    p.hasFlint = true;
    p.hasWick = true;
    setItems(['flint', 'wick']);
    G.dialogue = wrenLine('Oil in. Wick ready \u2014 one spark left.');
    // Small box at the top of the room (empty wall) so the reservoir,
    // gauge and wick-drawer rings stay fully visible in the same frame.
    G.dialogue.box = { x: 360, y: 96, w: 480, h: 120 };
    G.narration = null;
    return true;
  }
  if (name === 'gull') {
    // The trade at the nest: gull holds the flint, fish offered.
    // Wren stands on the open path, clear of the dialogue box.
    G.scene = 'cliff';
    G.wrenX = 240;
    G.facing = 1;
    G.walkTarget = null;
    p.hasCrowbar = true;
    p.beamMoved = true;
    p.bramTalks = 2;
    p.bramGaveFish = true;
    p.hasFish = true;
    setItems(['fish']);
    inv.selected = 'fish';
    G.dialogue = gullDialogue({ hasFlint: false, hasFish: true });
    G.narration = null;
    return true;
  }
  if (name === 'shed') {
    // Oil Shed interior: beam already shifted aside, oil can still on
    // its shelf, crowbar + fish carried, Wren's line on the find.
    // A third scene on the contact sheet, distinct from the cliff cover.
    G.scene = 'shed';
    G.wrenX = 480;
    G.facing = 1;
    G.walkTarget = null;
    p.hasCrowbar = true;
    p.beamMoved = true;
    p.bramTalks = 2;
    p.bramGaveFish = true;
    p.hasFish = true;
    setItems(['crowbar', 'fish']);
    G.dialogue = wrenLine('Oil. At last \u2014 the lamp can drink again.');
    // Same top-of-room park as the lamp room, smaller box: keeps all four
    // shed hotspot rings (beam, oil can, logbook, door) fully visible.
    G.dialogue.box = { x: 360, y: 96, w: 480, h: 120 };
    G.narration = null;
    return true;
  }
  if (name === 'ending') {
    // The light is back: beam sweeping, ship on the horizon, all done.
    G.scene = 'cliff';
    G.wrenX = 900;
    G.facing = -1;
    G.walkTarget = null;
    p.hasCrowbar = true;
    p.beamMoved = true;
    p.hasOil = true;
    p.oilIn = true;
    p.hasWick = true;
    p.wickIn = true;
    p.hasFlint = true;
    p.gullFed = true;
    p.bramTalks = 2;
    p.bramGaveFish = true;
    p.lit = true;
    p.cranked = true;
    p.ending = true;
    setItems(['flint']);
    G.dialogue = null;
    G.narration = null;
    return true;
  }
  return false;
}

// Read the shot name from the page URL (?shot=cover&seed=1).
export function shotFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    const seed = Number(params.get('seed') || '1') || 1;
    return { shot, seed };
  } catch {
    return { shot: null, seed: 1 };
  }
}
