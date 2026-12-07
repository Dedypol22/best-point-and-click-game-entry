// LANTERNKEEPER — dialogue.js: the dialogue box and Bram's memory.
// One job: lines, choices and what the NPC remembers about the player.
// Bram remembers three things: how often you listened, whether you fed
// the gull, and whether the light is back. His lines change on all three.

export function emptyDialogue() {
  return null;
}

// Build Bram's opening line from the flags the game passes in.
// flags: { bramTalks, bramGaveFish, gullFed, lit }
export function bramDialogue(flags) {
  if (flags.lit) {
    return {
      speaker: 'Bram',
      line: 'There she burns! The ship will see us ten miles out. You did it, keeper \u2014 Gullrock has its light back.',
      choices: [
        { label: '“We did it, Bram.”', action: 'close' },
        { label: '“The gull helped too.”', action: 'bram-gull-praise' },
      ],
    };
  }
  if (flags.gullFed) {
    return {
      speaker: 'Bram',
      line: 'The gull trusts you now \u2014 it never trusts anyone. You have the flint, then. Oil, wick, spark. Go, keeper.',
      choices: [
        { label: '“To the lamp room.”', action: 'close' },
        { label: 'Ask about the crank', action: 'bram-crank' },
      ],
    };
  }
  if (flags.bramTalks >= 2 && !flags.bramGaveFish) {
    return {
      speaker: 'Bram',
      line: 'You listened twice, and few do. Take my smoked fish \u2014 the gull up the cliff stole my flint, and it loves fish more than shiny stones.',
      choices: [
        { label: 'Take the fish', action: 'take-fish' },
        { label: '“Tell me about the storm.”', action: 'bram-story-2' },
      ],
    };
  }
  if (flags.bramTalks === 1) {
    return {
      speaker: 'Bram',
      line: 'Three nights dark, and the supply ship comes before dawn. The old keeper left in a hurry \u2014 the shed beam fell across the door, oil inside.',
      choices: [
        { label: '“Tell me more.”', action: 'bram-story-2' },
        { label: '“I\u2019ll get the light back.”', action: 'close' },
      ],
    };
  }
  return {
    speaker: 'Bram',
    line: 'The lamp\u2019s been dark three nights, keeper. The supply ship comes before dawn \u2014 and no light means no harbour.',
    choices: [
      { label: '“What happened here?”', action: 'bram-story-1' },
      { label: '“I\u2019ll fix it.”', action: 'close' },
    ],
  };
}

export function bramStoryLine(which) {
  if (which === 1) {
    return {
      speaker: 'Bram',
      line: 'The storm of \u2019 31 took the old keeper\u2019s nerve. He left the oil in the shed, the wick in the drawer \u2014 and the gull stole my flint for its nest.',
      choices: [
        { label: '“A gull stole your flint?”', action: 'bram-story-2' },
        { label: '“I\u2019ll get the light back.”', action: 'close' },
      ],
    };
  }
  return {
    speaker: 'Bram',
    line: 'Aye \u2014 magpie of the sea, that one. It guards the flint like treasure. Offer it something better and it will trade. Gulls always trade.',
    choices: [
      { label: '“Something better\u2026 like fish.”', action: 'bram-fish-hint' },
      { label: '“Thanks, Bram.”', action: 'close' },
    ],
  };
}

// One-line narration the game shows when Wren speaks to herself.
export function wrenLine(text) {
  return { speaker: 'Wren', line: text, choices: [{ label: 'Continue', action: 'close' }] };
}

export function gullDialogue(flags) {
  if (flags.hasFlint) {
    return wrenLine('The nest is empty now \u2014 just feathers and one shiny button. The gull got its fish, and I got my spark.');
  }
  if (flags.hasFish) {
    return {
      speaker: 'Gull',
      line: 'The gull eyes the fish\u2026 then the flint. A trade, then.',
      choices: [
        { label: 'Offer the smoked fish', action: 'trade-fish' },
        { label: 'Step back', action: 'close' },
      ],
    };
  }
  return wrenLine('A gull guards the nest \u2014 and there, under its wing: a flint! It watches my hands. It wants food, not a fight.');
}

// The old keeper's logbook, open on the workbench: three pages worth
// re-reading. The middle page is the clue that names the gull thief.
export function logbookDialogue(page) {
  if (page === 2) {
    return {
      speaker: "Keeper's Log",
      line: '“The gull stole Bram\u2019s flint again. It nests by the lighthouse door and guards shiny things like treasure. Offer it fish. Gulls always trade.”',
      choices: [
        { label: 'Read the last page', action: 'logbook-3' },
        { label: 'Close the book', action: 'close' },
      ],
    };
  }
  if (page === 3) {
    return {
      speaker: "Keeper's Log",
      line: '“Last entry. If you are reading this, you are the keeper now. Keep the light. The ships below are counting on it. \u2014 Anselm.”',
      choices: [
        { label: 'Close the book', action: 'close' },
      ],
    };
  }
  return {
    speaker: "Keeper's Log",
    line: '“12th of Storm-month. The lamp drinks a can a week. If the light ever dies, check the shed first \u2014 oil, wick, spark. In that order.”',
    choices: [
      { label: 'Turn the page', action: 'logbook-2' },
      { label: 'Close the book', action: 'close' },
    ],
  };
}
