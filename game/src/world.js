// LANTERNKEEPER — world.js: the three scenes, their hotspots and objects.
// One job: declare what exists where. No painting, no puzzle logic here.

import { ITEM_DEFS } from './config.js';

// A hotspot: { id, label, verb, x, y, r, kind, action }
// kind drives the cursor: walk | talk | take | use | enter | look | crank.
// action is a string the puzzle layer (puzzles.js) interprets.
export const SCENES = {
  cliff: {
    name: 'Cliff Path',
    title: 'GULLROCK CLIFF \u2014 dusk, the supply ship comes tonight',
    hotspots: [
      { id: 'bram', label: 'Bram the sailor', verb: 'Talk to Bram', x: 300, y: 470, r: 62, kind: 'talk', action: 'talk-bram' },
      { id: 'crate', label: 'Supply crate', verb: 'Open supply crate', x: 150, y: 520, r: 52, kind: 'take', action: 'open-crate' },
      { id: 'shed-door', label: 'Oil Shed', verb: 'Open shed door', x: 520, y: 470, r: 66, kind: 'enter', action: 'enter-shed' },
      { id: 'gull-nest', label: "Gull's nest", verb: 'Look at the nest', x: 700, y: 330, r: 58, kind: 'look', action: 'gull-nest' },
      { id: 'lighthouse-door', label: 'Lighthouse door', verb: 'Enter the lighthouse', x: 1010, y: 480, r: 70, kind: 'enter', action: 'enter-lamp' },
      { id: 'notice', label: 'Keeper\u2019s board', verb: 'Read the board', x: 880, y: 420, r: 44, kind: 'look', action: 'read-board' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    title: 'LAMP ROOM \u2014 the great lens waits in the dark',
    hotspots: [
      { id: 'reservoir', label: 'Oil reservoir', verb: 'Use oil on reservoir', x: 420, y: 470, r: 64, kind: 'use', action: 'reservoir' },
      { id: 'gauge', label: 'Oil gauge', verb: 'Check the oil gauge', x: 420, y: 355, r: 42, kind: 'look', action: 'gauge' },
      { id: 'wick-drawer', label: 'Wick drawer', verb: 'Open wick drawer', x: 640, y: 520, r: 56, kind: 'take', action: 'wick-drawer' },
      { id: 'lens', label: 'Great lens', verb: 'Look at the lens', x: 880, y: 330, r: 78, kind: 'look', action: 'lens' },
      { id: 'crank', label: 'Focus crank', verb: 'Turn the crank', x: 1060, y: 540, r: 56, kind: 'crank', action: 'crank' },
      { id: 'stairs', label: 'Stairs down', verb: 'Go down to the cliff', x: 130, y: 520, r: 56, kind: 'enter', action: 'exit-lamp' },
    ],
  },
  shed: {
    name: 'Keeper\u2019s Shed',
    title: 'OIL SHED \u2014 barrels, rope and the smell of lamp oil',
    hotspots: [
      { id: 'beam', label: 'Fallen beam', verb: 'Shift the beam', x: 640, y: 420, r: 64, kind: 'use', action: 'beam' },
      { id: 'oil-can', label: 'Oil can', verb: 'Take oil can', x: 300, y: 480, r: 58, kind: 'take', action: 'take-oil' },
      { id: 'logbook', label: 'Old logbook', verb: 'Read the logbook', x: 960, y: 470, r: 52, kind: 'look', action: 'logbook' },
      { id: 'shed-exit', label: 'Door to the cliff', verb: 'Step outside', x: 1130, y: 500, r: 56, kind: 'enter', action: 'exit-shed' },
    ],
  },
};

export const SCENE_ORDER = ['cliff', 'lamp', 'shed'];

export function hotspotCount() {
  return SCENE_ORDER.reduce((n, s) => n + SCENES[s].hotspots.length, 0);
}

export function itemCount() {
  return Object.keys(ITEM_DEFS).length;
}

export function findHotspot(sceneId, hotspotId) {
  const scene = SCENES[sceneId];
  if (!scene) return null;
  return scene.hotspots.find((h) => h.id === hotspotId) || null;
}
