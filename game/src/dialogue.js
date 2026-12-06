// The Last Lighthouse — dialogue: what Mara says, what Brine the cat says back,
// and how the cat's lines change with what you already did to him.
// One job: words. Nothing here draws or moves.

export const LINES = {
  intro: {
    speaker: 'MARA',
    line: "The lamp has been dark for an hour. If the Meridian passes blind tonight, nobody eats this winter.",
  },
  lampDark: {
    speaker: 'MARA',
    line: 'The lamp is cold and dry. It wants oil, and the clockwork wants winding, before it will burn at all.',
  },
  lampOiled: {
    speaker: 'MARA',
    line: 'Oil glugs into the lamp. Now the clockwork — the crank handle should be in the sea-chest.',
  },
  lampWound: {
    speaker: 'MARA',
    line: 'The clockwork ticks, slow and sure. One strike of the flint and the light will turn again.',
  },
  lampLit: {
    speaker: 'MARA',
    line: 'There she is. The beam is turning, and out past the breakers something answers with a horn.',
  },
  chestLocked: {
    speaker: 'MARA',
    line: "The sea-chest is locked, and it is the only thing in this room older than me. The brass key, then.",
  },
  chestOpen: {
    speaker: 'MARA',
    line: 'Inside: an oil can, still heavy, and the crank handle for the clockwork. The old keeper packed for a storm.',
  },
  chestEmpty: {
    speaker: 'MARA',
    line: 'The chest is empty now except for a smell of tar and old winters.',
  },
  radioUnknown: {
    speaker: 'MARA',
    line: "The radio crackles. I don't know the storm frequency — the logbook will have it, if the old keeper wrote it down.",
  },
  radioTuned: {
    speaker: 'SHIP',
    line: '“Meridian here — we see your light, Grey Gull. Three blasts. Hold her steady, keeper.”',
  },
  radioWrong: {
    speaker: 'MARA',
    line: 'Static, and a fishing boat arguing about nets. Not the Meridian. The logbook says 87.5.',
  },
  logbook: {
    speaker: 'LOGBOOK',
    line: '“Storm frequency 87.5. Oil before winding, winding before light. And feed the cat — he remembers.”',
  },
  logbookAgain: {
    speaker: 'MARA',
    line: '87.5 on the radio. Oil, then winding, then light. Feed the cat. He remembers.',
  },
  clockwork: {
    speaker: 'MARA',
    line: 'The clockwork wheel sits still as a held breath. It turns the lamp — but only with its crank handle.',
  },
  clockworkWound: {
    speaker: 'MARA',
    line: 'The crank turns, the gears catch, and the whole lamp hums like a struck bell.',
  },
  window: {
    speaker: 'MARA',
    line: 'Rain comes sideways off the sea. Somewhere out there the Meridian is feeling for the light.',
  },
  catFirst: {
    speaker: 'BRINE',
    line: 'Mrrp. (Translation, roughly: you smell of rain, and my bowl is empty.)',
  },
  catFed: {
    speaker: 'BRINE',
    line: 'Mrrp! (Translation: you are forgiven everything, forever. Also, the chest smells of oil.)',
  },
  catSnubbed: {
    speaker: 'BRINE',
    line: 'Mrrp. (Translation: noted. I keep a list. It is a short list, and it has one name on it.)',
  },
  catSteals: {
    speaker: 'BRINE',
    line: 'Mrrp! (Translation: the key is mine now. It jingles. I like jingling things.)',
  },
  catReturnsKey: {
    speaker: 'BRINE',
    line: 'Mrrp. (Translation: a sardine for a key. Fair trade. Do not test me twice.)',
  },
  catFedHelps: {
    speaker: 'BRINE',
    line: 'Mrrp! (Translation: the lamp, keeper. Oil first. I will sit here and supervise. It is a hard job.)',
  },
  wrongItem: {
    speaker: 'MARA',
    line: "That does not belong there. The storm is not going to wait for me to try everything on everything.",
  },
  noKey: {
    speaker: 'MARA',
    line: 'My pocket is empty where the brass key should be. Brine is washing his face very innocently.',
  },
  needOilFirst: {
    speaker: 'MARA',
    line: 'Winding a dry lamp only grinds the gears. Oil first.',
  },
  win: {
    speaker: 'MARA',
    line: 'The light is back. The Meridian answers with three blasts of her horn — and Grey Gull keeps its keeper.',
  },
};

// The cat remembers. His greeting depends on your history with him.
export function catGreeting(state) {
  if (state.flags.catFed) return LINES.catFedHelps;
  if (state.flags.keyStolen) return LINES.catSteals;
  if (state.flags.catSnubs >= 2) return LINES.catSteals;
  if (state.flags.catSnubs === 1) return LINES.catSnubbed;
  return LINES.catFirst;
}

export function setDialogue(state, entry) {
  state.dialogue = { speaker: entry.speaker, line: entry.line };
}
