// LANTERNKEEPER — puzzles.js: the story puzzle chain and the ending.
// One job: decide what each hotspot click DOES, in story order.
// P1 beam (crowbar) -> oil can. P2 gull trade (fish -> flint). P3 lamp
// room: oil into reservoir, wick in, flint spark, crank -> the light.

export function createPuzzleState() {
  return {
    beamMoved: false,
    hasCrowbar: false,
    shedEntered: false,
    hasOil: false,
    bramTalks: 0,
    bramGaveFish: false,
    hasFish: false,
    gullFed: false,
    hasFlint: false,
    hasWick: false,
    oilIn: false,
    wickIn: false,
    lit: false,
    cranked: false,
    ending: false,
  };
}

// Objectives with their done state, for the checklist on screen.
export function objectiveStates(p) {
  return [
    { id: 'beam', label: 'Shift the shed beam (crowbar)', done: p.beamMoved },
    { id: 'flint', label: 'Trade the gull for its flint', done: p.hasFlint },
    { id: 'light', label: 'Oil, wick, spark \u2014 relight the lamp', done: p.lit && p.cranked },
  ];
}

export function objectivesDoneCount(p) {
  return objectiveStates(p).filter((o) => o.done).length;
}

// The ending is reachable only when the lamp is lit and the lens is focused.
export function checkEnding(p) {
  if (p.lit && p.cranked && !p.ending) {
    p.ending = true;
    return true;
  }
  return false;
}

// Resolve a hotspot action. Returns { text, dialogue, moveTo, sfx }.
// `inv` is the inventory object; `sel` is the selected item id or null.
export function resolveHotspot(p, inv, sceneId, action, sel) {
  const has = (id) => inv.items.includes(id);
  const take = (id) => { if (!has(id)) inv.items.push(id); };
  const drop = (id) => { inv.items = inv.items.filter((i) => i !== id); if (inv.selected === id) inv.selected = null; };

  switch (action) {
    case 'open-crate': {
      if (p.hasCrowbar) return { text: 'The crate is empty now \u2014 just straw and a shipping stamp: GULLROCK SUPPLY.' };
      p.hasCrowbar = true;
      take('crowbar');
      return { text: 'Inside the crate: a crowbar, still oiled. The old keeper left in a hurry.', sfx: 'take' };
    }
    case 'enter-shed': {
      if (!p.beamMoved) {
        if (sel === 'crowbar' || has('crowbar')) {
          p.beamMoved = true;
          return { moveTo: 'shed', text: 'The crowbar bites, the beam groans\u2026 and slides aside. The shed door swings open.', sfx: 'beam' };
        }
        return { text: 'The shed door is jammed \u2014 a fallen beam pins it shut. I need something to pry it with.' };
      }
      return { moveTo: 'shed', text: 'Into the shed \u2014 barrels, rope, and the smell of lamp oil.' };
    }
    case 'beam': {
      if (p.beamMoved) return { text: 'The beam lies where it fell, out of the way now.' };
      if (sel === 'crowbar' || has('crowbar')) {
        p.beamMoved = true;
        return { text: 'Crowbar under the beam, one good heave \u2014 it rolls aside.', sfx: 'beam' };
      }
      return { text: 'The beam is heavy. Bare hands won\u2019t move it \u2014 I need a pry bar.' };
    }
    case 'take-oil': {
      if (p.hasOil) return { text: 'One oil can is enough \u2014 the lamp drinks slowly.' };
      p.hasOil = true;
      take('oil');
      return { text: 'Oil can, full and heavy. This is what the lamp has been thirsting for.', sfx: 'take' };
    }
    case 'gauge': {
      if (p.oilIn) return { text: 'The gauge needle sits at FULL \u2014 oil pressing up the glass, the lamp ready to drink.' };
      return { text: 'The gauge reads EMPTY. The glass is dry \u2014 no oil, no light. The shed holds a can.' };
    }
    case 'logbook': {
      return { dialogue: 'logbook' };
    }
    case 'exit-shed': return { moveTo: 'cliff', text: '' };
    case 'enter-lamp': return { moveTo: 'lamp', text: 'Up the winding stair \u2014 ninety steps, and the great lens waiting in the dark.' };
    case 'exit-lamp': return { moveTo: 'cliff', text: '' };
    case 'read-board': {
      return { text: 'Keeper\u2019s board: 1) Shift the shed beam. 2) Trade the gull for its flint. 3) Oil, wick, spark \u2014 relight the lamp. \u2014 3 STORY PUZZLES \u00b7 NPC REMEMBERS \u00b7 5-ITEM INVENTORY' };
    }
    case 'talk-bram': return { dialogue: 'bram' };
    case 'gull-nest': return { dialogue: 'gull' };
    case 'reservoir': {
      if (p.oilIn) return { text: 'The reservoir is full of oil. The wick needs to drink it.' };
      if (sel === 'oil' || has('oil')) {
        p.oilIn = true;
        drop('oil');
        return { text: 'Glug, glug \u2014 oil fills the reservoir. One spark away from light.', sfx: 'pour' };
      }
      return { text: 'The reservoir is bone dry. Lamp oil first \u2014 there is a can in the shed.' };
    }
    case 'wick-drawer': {
      if (p.hasWick || p.wickIn) return { text: 'The drawer holds only dust and one bent nail now.' };
      p.hasWick = true;
      take('wick');
      return { text: 'A fresh cotton wick, still in its paper. The old keeper kept spares.', sfx: 'take' };
    }
    case 'lens': {
      if (p.lit) return { text: 'The lens throws the light in a great white sweep \u2014 ten miles of sea, lit like day.' };
      if (p.wickIn) return { text: 'The lens is clean, the wick is oiled. One spark and this room becomes a sun.' };
      return { text: 'The great lens \u2014 cold glass, patient as a held breath. It needs oil, a wick, and a spark.' };
    }
    case 'crank': {
      if (!p.lit) return { text: 'The crank turns the lens, but there is no light to turn yet. Spark first.' };
      if (p.cranked) return { text: 'The lens is already sweeping, slow and steady.' };
      p.cranked = true;
      checkEnding(p);
      return { text: 'The crank clicks home \u2014 the lens swings, and the beam sweeps out to sea!', sfx: 'crank' };
    }
    default: return { text: '' };
  }
}

// Use the selected inventory item on a hotspot that expects it.
export function useItemOnHotspot(p, inv, sceneId, action, itemId) {
  if (itemId === 'fish' && action === 'gull-nest') {
    return { dialogue: 'gull-trade' };
  }
  if (itemId === 'oil' && action === 'reservoir') {
    return resolveHotspot(p, inv, sceneId, 'reservoir', 'oil');
  }
  if (itemId === 'crowbar' && (action === 'enter-shed' || action === 'beam')) {
    return resolveHotspot(p, inv, sceneId, action, 'crowbar');
  }
  if (itemId === 'flint' && action === 'reservoir') {
    if (!p.oilIn) return { text: 'Nothing to light yet \u2014 the reservoir is dry.' };
    if (!p.wickIn) return { text: 'No wick in the reservoir yet. The flint needs something to catch.' };
    return strikeFlint(p);
  }
  if (itemId === 'wick' && action === 'reservoir') {
    if (!p.oilIn) return { text: 'The wick needs oil to drink. Fill the reservoir first.' };
    if (p.wickIn) return { text: 'The wick is already in, drinking oil.' };
    p.wickIn = true;
    inv.items = inv.items.filter((i) => i !== 'wick');
    if (inv.selected === 'wick') inv.selected = null;
    return { text: 'Wick set in the reservoir, soaking up oil. Now \u2014 a spark.', sfx: 'take' };
  }
  if (itemId === 'flint' && action === 'lens') {
    if (!p.wickIn) return { text: 'The lens is cold glass. The spark belongs on the wick.' };
    return strikeFlint(p);
  }
  return null;
}

export function strikeFlint(p) {
  if (p.lit) return { text: 'The lamp is already burning bright.' };
  if (!p.oilIn || !p.wickIn) {
    return { text: 'The flint sparks, but nothing catches. Oil and wick first.' };
  }
  p.lit = true;
  return { text: 'SPARK \u2014 the wick catches! A small flame, then a steady glow. The lamp lives!', sfx: 'spark' };
}

// Bram's fish gift and the gull trade, resolved by dialogue choices.
export function resolveDialogueAction(p, inv, action) {
  const take = (id) => { if (!inv.items.includes(id)) inv.items.push(id); };
  const drop = (id) => { inv.items = inv.items.filter((i) => i !== id); if (inv.selected === id) inv.selected = null; };
  switch (action) {
    case 'take-fish': {
      p.bramGaveFish = true;
      p.hasFish = true;
      take('fish');
      return { text: 'Smoked fish, wrapped in cloth. Bram winks: “Gulls always trade.”', sfx: 'take' };
    }
    case 'trade-fish': {
      p.gullFed = true;
      p.hasFlint = true;
      p.hasFish = false;
      drop('fish');
      take('flint');
      return { text: 'The gull snatches the fish, hops twice\u2026 and drops the flint at my feet. A fair trade.', sfx: 'trade' };
    }
    default: return { text: '' };
  }
}
