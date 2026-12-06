// The Last Lighthouse — inventory strip: the two objects Mara carries,
// drawn as slots under the scene. Click an item to hold it; click it again
// to put it away. One job: the strip.

import { ITEMS } from './state.js';

export function renderInventory(state, slotsEl) {
  slotsEl.innerHTML = '';
  const shown = [...state.inventory];
  while (shown.length < 2) shown.push(null);
  for (const item of shown) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (item ? '' : ' empty');
    if (item) {
      if (state.selectedItem === item.id) slot.classList.add('selected');
      const glyph = document.createElement('span');
      glyph.className = 'glyph';
      glyph.textContent = item.glyph;
      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = item.name;
      slot.append(glyph, name);
      slot.addEventListener('click', () => {
        state.selectedItem = state.selectedItem === item.id ? null : item.id;
        renderInventory(state, slotsEl);
      });
    }
    slotsEl.append(slot);
  }
}

export function describeInventory() {
  return Object.keys(ITEMS).join(', ');
}
