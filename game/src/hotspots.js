// The Last Lighthouse — hotspots: the rings Mara can use, where they sit,
// what they are called, and where she stands to reach them.
// One job: the map of the room.

export const HOTSPOTS = [
  {
    id: 'lamp', label: 'The lamp', verb: 'Light the lamp',
    x: 905, y: 185, r: 62, standX: 830, standY: 470,
  },
  {
    id: 'radio', label: 'The radio', verb: 'Tune the radio',
    x: 185, y: 305, r: 52, standX: 250, standY: 470,
  },
  {
    id: 'logbook', label: "The keeper's logbook", verb: 'Read the logbook',
    x: 430, y: 335, r: 46, standX: 470, standY: 470,
  },
  {
    id: 'cat', label: 'Brine the cat', verb: 'Talk to Brine',
    x: 640, y: 470, r: 48, standX: 560, standY: 470,
  },
  {
    id: 'clockwork', label: 'The clockwork', verb: 'Wind the clockwork',
    x: 770, y: 265, r: 44, standX: 730, standY: 470,
  },
  {
    id: 'chest', label: 'The sea-chest', verb: 'Open the sea-chest',
    x: 1085, y: 465, r: 54, standX: 1000, standY: 470,
  },
  {
    id: 'window', label: 'The storm window', verb: 'Look at the storm',
    x: 305, y: 135, r: 70, standX: 330, standY: 470,
  },
];

export function hotspotAt(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of HOTSPOTS) {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d <= h.r + 14 && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}
