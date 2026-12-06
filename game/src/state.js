// The Last Lighthouse — game state: flags, inventory, Mara's position, the cat's memory.
// One job: hold the truth of the game. Nothing here draws or talks.

export const ITEMS = {
  brassKey: { id: 'brassKey', name: 'Brass key', glyph: '🗝' },
  sardines: { id: 'sardines', name: 'Sardines', glyph: '🐟' },
  oilCan: { id: 'oilCan', name: 'Oil can', glyph: '🛢' },
  crankHandle: { id: 'crankHandle', name: 'Crank handle', glyph: '⚙' },
};

export function freshState() {
  return {
    // Mara, the keeper: walks the floor, stands at hotspots to use them.
    mara: { x: 210, y: 470, targetX: null, facing: 1, walking: false },
    // The chain, in story order: chest -> oil -> wind -> frequency -> tune -> light.
    flags: {
      chestOpen: false,
      oilInLamp: false,
      clockWound: false,
      frequencyKnown: false,
      radioTuned: false,
      lampLit: false,
      won: false,
      // The cat remembers: fed early means a friend; snubbed twice means a thief.
      catFed: false,
      catSnubs: 0,
      keyStolen: false,
      logbookRead: false,
    },
    inventory: [ITEMS.brassKey, ITEMS.sardines],
    selectedItem: null,
    hoveredHotspot: null,
    // Radio dial, in MHz; the logbook says the storm frequency is 87.5.
    dial: 88.0,
    dialogue: {
      speaker: 'MARA',
      line: "The lamp has been dark for an hour. If the Meridian passes blind tonight, nobody eats this winter.",
    },
    // Which scripted scene the screenshots show: start | play | end.
    shot: 'play',
  };
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
}
