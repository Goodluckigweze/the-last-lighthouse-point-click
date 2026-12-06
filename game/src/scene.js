// The Last Lighthouse — the painted scene: the lamp room at night, drawn
// entirely in canvas code. No images, no files, no network.
// One job: what the room looks like, frame by frame.

import { HOTSPOTS } from './hotspots.js';

const W = 1280;
const H = 600;
const FLOOR_Y = 500;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function paintScene(ctx, state, time) {
  paintWall(ctx);
  paintStormWindow(ctx, state, time);
  paintFloor(ctx);
  paintRug(ctx);
  paintLamp(ctx, state, time);
  paintClockwork(ctx, state, time);
  paintRadio(ctx, state);
  paintLogbook(ctx, state);
  paintChest(ctx, state);
  paintCat(ctx, state, time);
  paintMara(ctx, state, time);
  if (state.flags.lampLit) paintBeam(ctx, state, time);
  paintHotspotRings(ctx, state, time);
}

function paintWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, '#22364f');
  g.addColorStop(1, '#101d33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, FLOOR_Y);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 60; y < FLOOR_Y; y += 62) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row++) {
    for (let x = (row % 2) * 90; x < W; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, row * 62);
      ctx.lineTo(x, row * 62 + 62);
      ctx.stroke();
    }
  }
  // Wooden wainscot along the floor.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, FLOOR_Y - 26, W, 26);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, FLOOR_Y - 30, W, 5);
}

function paintFloor(ctx) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  g.addColorStop(0, '#4a3624');
  g.addColorStop(1, '#2a1e12');
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 18, H);
    ctx.stroke();
  }
}

function paintRug(ctx) {
  ctx.fillStyle = '#5a2e35';
  ctx.beginPath();
  ctx.ellipse(640, 545, 210, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 545, 185, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintStormWindow(ctx, state, time) {
  const cx = 305;
  const cy = 135;
  const r = 78;
  // Brass ring and stone surround.
  ctx.fillStyle = '#6b5222';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
  ctx.fill();
  // The sea at night.
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, '#0e1e33');
  g.addColorStop(0.55, '#16324e');
  g.addColorStop(1, '#0a1826');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Lightning flicker, now and then.
  const flash = Math.sin(time / 900) > 0.985 ? 0.35 : 0;
  if (flash > 0) {
    ctx.fillStyle = `rgba(220,230,255,${flash})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // Waves.
  ctx.strokeStyle = 'rgba(140,175,210,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const wy = cy + 8 + i * 22;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const yy = wy + Math.sin(x / 26 + time / 700 + i * 2) * 5;
      if (x === cx - r) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Rain on the glass, inside the window only — never inside the room.
  ctx.strokeStyle = 'rgba(160,190,220,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const rx = cx - r + ((i * 37 + 20) % (r * 2));
    const ry = cy - r + ((time / 16 + i * 53) % (r * 2));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 14);
    ctx.stroke();
  }
  // The Meridian, out past the breakers — a dark hull and one small light.
  ctx.fillStyle = '#050a12';
  ctx.fillRect(cx - 52, cy + 34, 104, 14);
  ctx.fillStyle = state.flags.radioTuned ? '#ffd27a' : '#3a4a63';
  ctx.beginPath();
  ctx.arc(cx - 28, cy + 30, 4, 0, Math.PI * 2);
  ctx.fill();
  // The beam, once the lamp burns, reaches out through the glass.
  if (state.flags.lampLit) {
    const a = Math.sin(time / 2400) * 0.5;
    const grad = ctx.createLinearGradient(cx, cy, cx + 260, cy + a * 120);
    grad.addColorStop(0, 'rgba(255,200,90,0.5)');
    grad.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 260, cy - 26 + a * 120);
    ctx.lineTo(cx + 260, cy + 26 + a * 120);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Window bars.
  ctx.strokeStyle = '#6b5222';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

function paintLamp(ctx, state, time) {
  // A wall-mounted lighthouse lamp: a domed brass lens-room on a bracket,
  // not a cabinet. The glass is wide and domed; the flame burns inside it.
  const cx = 905;
  const cy = 185;
  const lit = state.flags.lampLit;
  const flicker = lit ? 0.85 + Math.sin(time / 130) * 0.08 + Math.sin(time / 47) * 0.07 : 1;
  // Glow behind the glass when lit.
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 200);
    glow.addColorStop(0, `rgba(255,190,80,${0.5 * flicker})`);
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 200, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wall bracket: a brass arm from the wall to the housing.
  ctx.fillStyle = '#6b5222';
  ctx.fillRect(cx - 150, cy + 52, 96, 12);
  ctx.fillRect(cx - 150, cy + 52, 12, 34);
  // Base shelf under the housing.
  ctx.fillStyle = '#4a3624';
  ctx.fillRect(cx - 66, cy + 66, 132, 12);
  // Brass housing: a wide chamber with a domed top.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(cx - 56, cy - 58, 112, 126);
  ctx.fillStyle = '#b98a3a';
  ctx.fillRect(cx - 56, cy - 58, 112, 10);
  ctx.fillRect(cx - 56, cy + 58, 112, 10);
  // The domed glass: dark and cold, or burning amber.
  const glass = ctx.createLinearGradient(cx - 48, cy - 48, cx + 48, cy + 58);
  if (lit) {
    glass.addColorStop(0, `rgba(255,220,130,${flicker})`);
    glass.addColorStop(0.5, `rgba(255,170,50,${flicker})`);
    glass.addColorStop(1, `rgba(200,110,20,${flicker})`);
  } else {
    glass.addColorStop(0, '#31435c');
    glass.addColorStop(1, '#1a2636');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 48, cy + 58);
  ctx.lineTo(cx - 48, cy - 20);
  ctx.arc(cx, cy - 20, 48, Math.PI, 0);
  ctx.lineTo(cx + 48, cy + 58);
  ctx.closePath();
  ctx.fill();
  // Vertical lens ribs across the glass.
  ctx.strokeStyle = lit ? 'rgba(120,70,10,0.6)' : 'rgba(10,16,26,0.6)';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 24, cy - 62);
    ctx.lineTo(cx + i * 24, cy + 58);
    ctx.stroke();
  }
  // The flame, when lit.
  if (lit) {
    ctx.fillStyle = `rgba(255,240,180,${0.9 * flicker})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, 13, 28 + Math.sin(time / 90) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Finial ball on the dome.
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath();
  ctx.arc(cx, cy - 76, 8, 0, Math.PI * 2);
  ctx.fill();
  // Oil gauge on the side.
  ctx.fillStyle = '#101d33';
  ctx.fillRect(cx + 60, cy + 10, 10, 46);
  ctx.fillStyle = state.flags.oilInLamp ? '#ffb347' : '#31435c';
  ctx.fillRect(cx + 61, cy + 10 + (state.flags.oilInLamp ? 8 : 38), 8, state.flags.oilInLamp ? 36 : 6);
}

function paintClockwork(ctx, state, time) {
  const cx = 770;
  const cy = 265;
  const wound = state.flags.clockWound;
  // Brass wheel on the wall, turning slowly once wound.
  ctx.strokeStyle = '#b98a3a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.stroke();
  const spin = wound ? time / 900 : 0;
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = spin + (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#6b5222';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  // The crank socket, empty until the handle goes in.
  if (!wound) {
    ctx.fillStyle = '#101d33';
    ctx.fillRect(cx - 5, cy + 38, 10, 16);
  } else {
    ctx.strokeStyle = '#d9b45a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 40);
    ctx.lineTo(cx + 22, cy + 52);
    ctx.stroke();
  }
}

function paintRadio(ctx, state) {
  const x = 120;
  const y = 300;
  // Wooden table.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(x - 14, y + 30, 150, 10);
  ctx.fillRect(x + 8, y + 40, 8, 60);
  ctx.fillRect(x + 112, y + 40, 8, 60);
  // The set: a brown box with a glowing dial.
  ctx.fillStyle = '#5a3a22';
  roundRect(ctx, x, y - 34, 130, 66, 8);
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  roundRect(ctx, x + 10, y - 26, 58, 34, 4);
  ctx.fill();
  // Dial needle, parked where the dial says.
  const dialX = x + 12 + ((state.dial - 87.0) / 1.0) * 52;
  ctx.strokeStyle = state.flags.radioTuned ? '#ffd27a' : '#7a5a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(dialX, y - 22);
  ctx.lineTo(dialX, y + 4);
  ctx.stroke();
  ctx.fillStyle = '#e8ddc4';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('87.0', x + 10, y + 18);
  ctx.fillText('87.5', x + 34, y + 18);
  ctx.fillText('88.0', x + 58, y + 18);
  // Speaker grille.
  ctx.fillStyle = '#3a2412';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(x + 78, y - 24 + i * 13, 42, 5);
  }
  // Aerial: a short stub on the set itself, going nowhere near the window.
  ctx.strokeStyle = '#b98a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 118, y - 34);
  ctx.lineTo(x + 128, y - 62);
  ctx.stroke();
}

function paintLogbook(ctx, state) {
  const x = 400;
  const y = 330;
  // The desk.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(x - 46, y + 12, 140, 10);
  ctx.fillRect(x - 30, y + 22, 8, 78);
  ctx.fillRect(x + 78, y + 22, 8, 78);
  // Open book.
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath();
  ctx.moveTo(x, y - 6);
  ctx.lineTo(x - 42, y - 16);
  ctx.lineTo(x - 42, y + 8);
  ctx.lineTo(x, y + 14);
  ctx.lineTo(x + 42, y + 8);
  ctx.lineTo(x + 42, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 9 + i * 7);
    ctx.lineTo(x - 6, y - 5 + i * 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 5 + i * 7);
    ctx.lineTo(x + 36, y - 9 + i * 7);
    ctx.stroke();
  }
  // The frequency, written large once read.
  if (state.flags.frequencyKnown) {
    ctx.fillStyle = '#5a2e35';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('87.5', x + 12, y - 22);
  }
}

function paintChest(ctx, state) {
  const x = 1030;
  const y = 430;
  const open = state.flags.chestOpen;
  ctx.fillStyle = '#4a2e18';
  roundRect(ctx, x, y, 116, 62, 8);
  ctx.fill();
  ctx.strokeStyle = '#2a1a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 38, y);
  ctx.lineTo(x + 38, y + 62);
  ctx.moveTo(x + 78, y);
  ctx.lineTo(x + 78, y + 62);
  ctx.stroke();
  // Lid: shut, or thrown back.
  ctx.fillStyle = '#5a3a22';
  if (open) {
    ctx.save();
    ctx.translate(x + 58, y);
    ctx.rotate(-1.9);
    roundRect(ctx, -58, -34, 116, 30, 8);
    ctx.fill();
    ctx.restore();
    // Empty dark inside.
    ctx.fillStyle = '#120c06';
    ctx.fillRect(x + 6, y + 4, 104, 16);
  } else {
    roundRect(ctx, x, y - 26, 116, 30, 10);
    ctx.fill();
    // Brass lock.
    ctx.fillStyle = '#d9b45a';
    ctx.fillRect(x + 48, y - 14, 20, 18);
    ctx.beginPath();
    ctx.arc(x + 58, y - 14, 8, Math.PI, 0);
    ctx.strokeStyle = '#d9b45a';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function paintCat(ctx, state, time) {
  const cx = 640;
  const cy = 500;
  const fed = state.flags.catFed;
  const tail = Math.sin(time / 500) * 12;
  // Tail, flicking.
  ctx.strokeStyle = '#c97b2e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 38, cy + 6);
  ctx.quadraticCurveTo(cx + 66, cy - 6 + tail, cx + 58, cy - 30 + tail);
  ctx.stroke();
  // Curled body.
  ctx.fillStyle = '#c97b2e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 8, 46, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#8a4d16';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 18 - 6, cy - 12);
    ctx.lineTo(cx + i * 18 + 2, cy + 26);
    ctx.stroke();
  }
  // Head, ears, and the one green eye that watches you.
  ctx.fillStyle = '#d98a3a';
  ctx.beginPath();
  ctx.arc(cx - 42, cy - 12, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy - 26);
  ctx.lineTo(cx - 52, cy - 40);
  ctx.lineTo(cx - 44, cy - 28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy - 30);
  ctx.lineTo(cx - 28, cy - 42);
  ctx.lineTo(cx - 22, cy - 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a2a1a';
  ctx.beginPath();
  ctx.arc(cx - 46, cy - 14, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // A contented purr-line when fed.
  if (fed) {
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('~ purr ~', cx - 66, cy - 48 + Math.sin(time / 600) * 3);
  }
}

function paintMara(ctx, state, time) {
  const m = state.mara;
  const bob = m.walking ? Math.sin(time / 110) * 3 : Math.sin(time / 900) * 1;
  const x = m.x;
  const feetY = 540;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 4, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oilskin coat, readable by silhouette: wide shoulders, long hem.
  ctx.fillStyle = '#3d5a4a';
  ctx.beginPath();
  ctx.moveTo(x - 24, feetY);
  ctx.lineTo(x - 18, feetY - 74);
  ctx.lineTo(x - 12, feetY - 96);
  ctx.lineTo(x + 12, feetY - 96);
  ctx.lineTo(x + 18, feetY - 74);
  ctx.lineTo(x + 24, feetY);
  ctx.closePath();
  ctx.fill();
  // Coat belt and buttons.
  ctx.fillStyle = '#2a4034';
  ctx.fillRect(x - 20, feetY - 44, 40, 7);
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath();
  ctx.arc(x, feetY - 40, 4, 0, Math.PI * 2);
  ctx.fill();
  // Hooded head.
  ctx.fillStyle = '#2a4034';
  ctx.beginPath();
  ctx.arc(x, feetY - 108 + bob, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x + m.facing * 5, feetY - 106 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  // The hand lantern, glowing warm.
  const lx = x + m.facing * 30;
  const ly = feetY - 52 + bob;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  glow.addColorStop(0, 'rgba(255,200,100,0.5)');
  glow.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 8, ly - 12, 16, 22);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(lx - 5, ly - 9, 10, 16);
}

function paintBeam(ctx, state, time) {
  // The lit lamp throws a slow beam across the room, out to the sea.
  const cx = 905;
  const cy = 185;
  const a = Math.sin(time / 2600) * 0.45;
  const grad = ctx.createLinearGradient(cx, cy, 60, 120);
  grad.addColorStop(0, 'rgba(255,205,110,0.4)');
  grad.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(60, 120 + a * 160);
  ctx.lineTo(60, 200 + a * 160);
  ctx.closePath();
  ctx.fill();
}

function paintHotspotRings(ctx, state, time) {
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'center';
  for (const h of HOTSPOTS) {
    const hovered = state.hoveredHotspot === h.id;
    const pulse = 1 + Math.sin(time / 500 + h.x) * 0.08;
    const r = (hovered ? h.r * 0.72 : h.r * 0.5) * pulse;
    ctx.strokeStyle = hovered ? '#ffd27a' : 'rgba(255,210,122,0.75)';
    ctx.lineWidth = hovered ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffd27a' : 'rgba(255,210,122,0.9)';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // The label sits under the ring, so a still image names the ring.
    ctx.fillStyle = 'rgba(8,17,32,0.85)';
    const labelW = ctx.measureText(h.label).width + 16;
    const ly = h.y + r + 22;
    roundRect(ctx, h.x - labelW / 2, ly - 12, labelW, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#ffe9bd';
    ctx.fillText(h.label, h.x, ly + 4);
  }
  ctx.textAlign = 'left';
}
