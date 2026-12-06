// The Last Lighthouse — puzzles: what happens when Mara uses a hotspot,
// with an item or with empty hands. Puzzles run on story, not on trying
// everything on everything: oil before winding, winding before light,
// the frequency before the radio answers. One job: consequences.

import { ITEMS, addItem, hasItem, removeItem } from './state.js';
import { LINES, catGreeting, setDialogue } from './dialogue.js';

export function useHotspot(state, hotspotId, itemId, sounds) {
  const f = state.flags;

  // Using an item on the wrong place is always the same flat refusal.
  if (itemId && !fitsItem(hotspotId, itemId)) {
    setDialogue(state, LINES.wrongItem);
    sounds.blip();
    return;
  }

  switch (hotspotId) {
    case 'lamp':
      if (itemId === 'oilCan') return oilLamp(state, sounds);
      if (!f.oilInLamp) return setDialogue(state, LINES.lampDark), sounds.blip();
      if (!f.clockWound) return setDialogue(state, LINES.needOilFirst), sounds.blip();
      return lightLamp(state, sounds);
    case 'chest':
      if (itemId === 'brassKey') return openChest(state, sounds);
      if (!f.chestOpen) {
        if (f.keyStolen) return setDialogue(state, LINES.noKey), sounds.blip();
        return setDialogue(state, LINES.chestLocked), sounds.blip();
      }
      return setDialogue(state, LINES.chestEmpty), sounds.blip();
    case 'clockwork':
      if (itemId === 'crankHandle') return windClock(state, sounds);
      if (!f.chestOpen) return setDialogue(state, LINES.clockwork), sounds.blip();
      if (f.clockWound) return setDialogue(state, LINES.clockworkWound), sounds.blip();
      return setDialogue(state, LINES.clockwork), sounds.blip();
    case 'logbook':
      return readLogbook(state, sounds);
    case 'radio':
      return tuneRadio(state, sounds);
    case 'cat':
      if (itemId === 'sardines') return feedCat(state, sounds);
      return greetCat(state, sounds);
    case 'window':
      return setDialogue(state, LINES.window), sounds.blip();
    default:
      return setDialogue(state, LINES.wrongItem), sounds.blip();
  }
}

function fitsItem(hotspotId, itemId) {
  const fits = {
    lamp: ['oilCan'],
    chest: ['brassKey'],
    clockwork: ['crankHandle'],
    cat: ['sardines'],
  };
  return (fits[hotspotId] ?? []).includes(itemId);
}

function oilLamp(state, sounds) {
  state.flags.oilInLamp = true;
  removeItem(state, 'oilCan');
  state.selectedItem = null;
  setDialogue(state, LINES.lampOiled);
  sounds.chime();
}

function openChest(state, sounds) {
  state.flags.chestOpen = true;
  addItem(state, ITEMS.oilCan);
  addItem(state, ITEMS.crankHandle);
  state.selectedItem = null;
  setDialogue(state, LINES.chestOpen);
  sounds.chime();
}

function windClock(state, sounds) {
  if (!state.flags.oilInLamp) return setDialogue(state, LINES.needOilFirst), sounds.blip();
  state.flags.clockWound = true;
  removeItem(state, 'crankHandle');
  state.selectedItem = null;
  setDialogue(state, LINES.clockworkWound);
  sounds.chime();
}

function readLogbook(state, sounds) {
  if (!state.flags.logbookRead) {
    state.flags.logbookRead = true;
    state.flags.frequencyKnown = true;
    setDialogue(state, LINES.logbook);
  } else {
    setDialogue(state, LINES.logbookAgain);
  }
  sounds.blip();
}

function tuneRadio(state, sounds) {
  if (!state.flags.frequencyKnown) return setDialogue(state, LINES.radioUnknown), sounds.blip();
  // The dial steps 87.0 -> 87.5 -> 88.0 -> 87.0, one click at a time.
  state.dial = state.dial >= 88.0 ? 87.0 : +(state.dial + 0.5).toFixed(1);
  if (state.dial === 87.5) {
    state.flags.radioTuned = true;
    setDialogue(state, LINES.radioTuned);
    sounds.horn();
    checkWin(state, sounds);
  } else {
    setDialogue(state, LINES.radioWrong);
    sounds.blip();
  }
}

function greetCat(state, sounds) {
  if (state.flags.catFed) return setDialogue(state, catGreeting(state)), sounds.blip();
  state.flags.catSnubs += 1;
  if (state.flags.catSnubs >= 2 && hasItem(state, 'brassKey')) {
    state.flags.keyStolen = true;
    removeItem(state, 'brassKey');
    state.selectedItem = null;
  }
  setDialogue(state, catGreeting(state));
  sounds.blip();
}

function feedCat(state, sounds) {
  removeItem(state, 'sardines');
  state.selectedItem = null;
  state.flags.catFed = true;
  if (state.flags.keyStolen) {
    state.flags.keyStolen = false;
    addItem(state, ITEMS.brassKey);
    setDialogue(state, LINES.catReturnsKey);
  } else {
    setDialogue(state, LINES.catFed);
  }
  sounds.chime();
}

function lightLamp(state, sounds) {
  state.flags.lampLit = true;
  setDialogue(state, LINES.lampLit);
  sounds.chime();
  checkWin(state, sounds);
}

// The night is won when the lamp burns AND the ship has been warned.
function checkWin(state, sounds) {
  const f = state.flags;
  if (f.lampLit && f.radioTuned && !f.won) {
    f.won = true;
    setDialogue(state, LINES.win);
    sounds.horn();
  }
}
