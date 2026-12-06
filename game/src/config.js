// LANTERNKEEPER — config.js: constants, palette and scene geometry.
// One job: every number the painters and the world agree on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 560;
export const WALK_SPEED = 720;
export const SEED_DEFAULT = 1;

// Seeded RNG (mulberry32): decorative scatter is stable per seed, so a
// screenshot taken with ?seed=1 always paints the same sky, sea and rocks.
export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PALETTE = {
  skyTop: '#2b2350',
  skyMid: '#6b3a6e',
  skyLow: '#e07a4e',
  horizon: '#f2a65e',
  seaDeep: '#1d2f5e',
  seaMid: '#2e4d8a',
  seaLight: '#7fa8d8',
  cliffDark: '#3a2f45',
  cliffMid: '#5a4258',
  cliffLight: '#8a6a72',
  grass: '#4d6b3a',
  grassDry: '#8a7a4a',
  lighthouseWhite: '#f4ead8',
  lighthouseRed: '#b8452f',
  lampAmber: '#ffd27a',
  lampGlow: '#ffedb0',
  wood: '#6e4a2f',
  woodDark: '#4a2f1d',
  stone: '#8d8578',
  keeperCoat: '#f2c230',
  keeperHat: '#7a4a21',
  bramCoat: '#3f6b8a',
  gullWhite: '#f4f2ea',
  gullGrey: '#9aa0a8',
  uiPanel: 'rgba(20, 16, 38, 0.88)',
  uiPanelSoft: 'rgba(20, 16, 38, 0.62)',
  uiGold: '#ffd27a',
  uiText: '#f4ead8',
  uiDim: '#c9bfa8',
  hotRing: '#ffd27a',
  checkGreen: '#8fd694',
};

// Hotspot label pills and the walkable band per scene.
export const SCENE_GEOMETRY = {
  cliff: { walkMinX: 90, walkMaxX: 1190, groundY: 560 },
  lamp: { walkMinX: 180, walkMaxX: 1100, groundY: 600 },
  shed: { walkMinX: 150, walkMaxX: 1130, groundY: 580 },
};

// Inventory item definitions: id, display name, short blurb, drawn icon kind.
export const ITEM_DEFS = {
  crowbar: { name: 'Crowbar', blurb: 'Iron pry bar from the supply crate.', icon: 'crowbar' },
  oil: { name: 'Oil Can', blurb: 'Lamp oil, heavy and full.', icon: 'oil' },
  fish: { name: 'Smoked Fish', blurb: 'Bram\u2019s lunch. A gull would trade for it.', icon: 'fish' },
  flint: { name: 'Flint', blurb: 'Sharp grey flint. One good spark.', icon: 'flint' },
  wick: { name: 'Lamp Wick', blurb: 'Fresh cotton wick from the drawer.', icon: 'wick' },
};

export const OBJECTIVES = [
  { id: 'beam', label: 'Shift the shed beam (crowbar)' },
  { id: 'flint', label: 'Trade the gull for its flint' },
  { id: 'light', label: 'Oil, wick, spark \u2014 relight the lamp' },
];

export const SHOT_NAMES = ['cover', 'lamproom', 'gull', 'ending'];
