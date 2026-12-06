// The Last Lighthouse — boot and loop: input, walking, the frame loop,
// and the three scripted shot states the screenshots are taken from.
// One job: run the game.

import { freshState } from './state.js';
import { paintScene } from './scene.js';
import { HOTSPOTS, hotspotAt, hotspotById } from './hotspots.js';
import { useHotspot } from './puzzles.js';
import { LINES, setDialogue } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { makeSounds } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const labelEl = document.getElementById('hotspot-label');
const slotsEl = document.getElementById('inv-slots');
const winBanner = document.getElementById('win-banner');
const clockEl = document.getElementById('clock');

const state = freshState();
const sounds = makeSounds();
let pendingUse = null;
let lastDialogue = '';

applyShot(new URLSearchParams(window.location.search).get('shot') ?? 'play');

function applyShot(shot) {
  state.shot = shot;
  if (shot === 'start') {
    // Opening: everything dark, Mara at the door, pack holds key and sardines.
    setDialogue(state, LINES.intro);
    clockEl.textContent = '11:04 PM — storm rising';
    return;
  }
  if (shot === 'play') {
    // Mid-game: chest open, oil and crank in hand, Mara at the radio, Brine talking.
    state.flags.chestOpen = true;
    state.flags.logbookRead = true;
    state.flags.frequencyKnown = true;
    state.inventory.push(
      { id: 'oilCan', name: 'Oil can', glyph: '🛢' },
      { id: 'crankHandle', name: 'Crank handle', glyph: '⚙' },
    );
    state.mara.x = 300;
    state.mara.targetX = null;
    setDialogue(state, {
      speaker: 'BRINE',
      line: 'Mrrp! (Translation: the lamp, keeper. Oil first. I will sit here and supervise. It is a hard job.)',
    });
    clockEl.textContent = '11:31 PM — the Meridian is near';
    return;
  }
  if (shot === 'end') {
    // Won: lamp burning, ship warned, beam turning, banner up.
    state.flags.chestOpen = true;
    state.flags.oilInLamp = true;
    state.flags.clockWound = true;
    state.flags.frequencyKnown = true;
    state.flags.radioTuned = true;
    state.flags.lampLit = true;
    state.flags.won = true;
    state.flags.catFed = true;
    state.inventory = [
      { id: 'brassKey', name: 'Brass key', glyph: '🗝' },
      { id: 'sardines', name: 'Sardines', glyph: '🐟' },
    ];
    state.mara.x = 800;
    setDialogue(state, LINES.win);
    clockEl.textContent = '11:58 PM — the light is back';
    winBanner.classList.remove('hidden');
  }
}

// ---- input: click to walk, click a ring to use it, keyboard for the same ----

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  const hit = hotspotAt(p.x, p.y);
  state.hoveredHotspot = hit ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'default';
  if (hit) {
    const rect = canvas.getBoundingClientRect();
    labelEl.style.left = `${event.clientX - rect.left}px`;
    labelEl.style.top = `${event.clientY - rect.top}px`;
    labelEl.textContent = state.selectedItem ? `Use ${nameOf(state.selectedItem)} on ${hit.label}` : hit.verb;
    labelEl.classList.remove('hidden');
  } else {
    labelEl.classList.add('hidden');
  }
});

canvas.addEventListener('mouseleave', () => {
  state.hoveredHotspot = null;
  labelEl.classList.add('hidden');
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  const hit = hotspotAt(p.x, p.y);
  if (hit) {
    walkToThenUse(hit);
    return;
  }
  // Empty floor: walk there. Mara never walks into the walls.
  state.mara.targetX = Math.max(90, Math.min(1190, p.x));
  pendingUse = null;
});

function nameOf(itemId) {
  const found = state.inventory.find((item) => item.id === itemId);
  return found ? found.name : itemId;
}

function walkToThenUse(hotspot) {
  pendingUse = hotspot;
  state.mara.targetX = hotspot.standX;
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    cycleHotspot(event.shiftKey ? -1 : 1);
    return;
  }
  if (event.key === 'Enter' && state.hoveredHotspot) {
    walkToThenUse(hotspotById(state.hoveredHotspot));
    return;
  }
  const n = Number.parseInt(event.key, 10);
  if (n >= 1 && n <= HOTSPOTS.length) {
    walkToThenUse(HOTSPOTS[n - 1]);
  }
});

let cycleIndex = -1;
function cycleHotspot(step) {
  cycleIndex = (cycleIndex + step + HOTSPOTS.length) % HOTSPOTS.length;
  const h = HOTSPOTS[cycleIndex];
  state.hoveredHotspot = h.id;
  labelEl.style.left = `${(h.x / canvas.width) * 1280}px`;
  labelEl.style.top = `${(h.y / canvas.height) * 600}px`;
  labelEl.textContent = h.verb;
  labelEl.classList.remove('hidden');
}

document.getElementById('again').addEventListener('click', () => {
  window.location.search = '?shot=start';
});

// ---- the frame loop: walk, arrive, use; paint; keep the HUD honest ----

function stepMara() {
  const m = state.mara;
  if (m.targetX === null) {
    m.walking = false;
    return;
  }
  const dx = m.targetX - m.x;
  if (Math.abs(dx) < 4) {
    m.x = m.targetX;
    m.targetX = null;
    m.walking = false;
    if (pendingUse) {
      const use = pendingUse;
      pendingUse = null;
      useHotspot(state, use.id, state.selectedItem, sounds);
      state.selectedItem = null;
      renderInventory(state, slotsEl);
    }
    return;
  }
  m.facing = dx > 0 ? 1 : -1;
  m.walking = true;
  m.x += Math.sign(dx) * 3.2;
}

function frame(time) {
  stepMara();
  paintScene(ctx, state, time);
  if (state.dialogue.line !== lastDialogue) {
    lastDialogue = state.dialogue.line;
    speakerEl.textContent = state.dialogue.speaker;
    lineEl.textContent = state.dialogue.line;
    renderInventory(state, slotsEl);
  }
  if (state.flags.won) winBanner.classList.remove('hidden');
  requestAnimationFrame(frame);
}

renderInventory(state, slotsEl);
requestAnimationFrame(frame);
