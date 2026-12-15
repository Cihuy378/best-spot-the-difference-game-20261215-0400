// painters.js — every postcard is drawn from scratch with canvas paths.
// A painter receives (ctx, changed) where `changed` is the set of difference
// ids that are "on" for this panel. Postcard A gets an empty set; postcard B
// gets the scene's full set, so the two pictures differ exactly where the
// scene definition in scenes.js says they do — nowhere else.

export const PANEL_W = 600;
export const PANEL_H = 352;

/* ---------------- small drawing helpers ---------------- */

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function disc(ctx, x, y, r, color) {
  blob(ctx, x, y, r, r, color);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function strokeLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function cloud(ctx, x, y, s, color) {
  blob(ctx, x, y, 34 * s, 15 * s, color);
  blob(ctx, x - 26 * s, y + 5 * s, 24 * s, 11 * s, color);
  blob(ctx, x + 28 * s, y + 5 * s, 26 * s, 12 * s, color);
  blob(ctx, x + 2 * s, y - 10 * s, 22 * s, 13 * s, color);
}

function starField(ctx, seed, count, maxY, color) {
  const next = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = next() * PANEL_W;
    const y = next() * maxY;
    const r = 0.8 + next() * 1.7;
    disc(ctx, x, y, r, color);
    if (next() > 0.82) {
      strokeLine(ctx, x - 5, y, x + 5, y, color, 1);
      strokeLine(ctx, x, y - 5, x, y + 5, color, 1);
    }
  }
}

function crescentMoon(ctx, x, y, r, color, skyColor) {
  disc(ctx, x, y, r, color);
  disc(ctx, x + r * 0.45, y - r * 0.28, r * 0.86, skyColor);
}

function birdGlyph(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function pineTree(ctx, x, baseY, s, leaf, trunk, snowy) {
  box(ctx, x - 4 * s, baseY - 16 * s, 8 * s, 16 * s, trunk);
  const tiers = [[46, 0], [36, 34], [25, 64]];
  for (const [halfW, lift] of tiers) {
    tri(ctx, x - halfW * s, baseY - 12 * s - lift * s,
      x + halfW * s, baseY - 12 * s - lift * s,
      x, baseY - 58 * s - lift * s, leaf);
    if (snowy) {
      tri(ctx, x - halfW * 0.55 * s, baseY - 34 * s - lift * s,
        x + halfW * 0.55 * s, baseY - 34 * s - lift * s,
        x, baseY - 58 * s - lift * s, 'rgba(255,255,255,0.85)');
    }
  }
}

function roundTree(ctx, x, baseY, s, leaf, leafDark, trunk, fruitColor) {
  ctx.strokeStyle = trunk;
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + 4 * s, baseY - 40 * s, x - 2 * s, baseY - 68 * s);
  ctx.stroke();
  strokeLine(ctx, x, baseY - 52 * s, x - 30 * s, baseY - 82 * s, trunk, 5 * s);
  strokeLine(ctx, x, baseY - 56 * s, x + 32 * s, baseY - 86 * s, trunk, 5 * s);
  const puffs = [[0, -104, 44], [-38, -84, 32], [38, -86, 34], [-16, -122, 30], [20, -120, 28]];
  for (const [dx, dy, r] of puffs) disc(ctx, x + dx * s, baseY + dy * s, r * s, leafDark);
  for (const [dx, dy, r] of puffs) disc(ctx, x + (dx - 5) * s, baseY + (dy - 7) * s, r * 0.82 * s, leaf);
  if (fruitColor) {
    const spots = [[-30, -96], [8, -128], [34, -92], [-6, -84], [22, -112], [-42, -76]];
    for (const [dx, dy] of spots) disc(ctx, x + dx * s, baseY + dy * s, 5 * s, fruitColor);
  }
}

function bush(ctx, x, y, s, leaf, flowerColor) {
  blob(ctx, x, y, 30 * s, 16 * s, leaf);
  blob(ctx, x - 20 * s, y + 4 * s, 20 * s, 12 * s, leaf);
  blob(ctx, x + 21 * s, y + 4 * s, 21 * s, 13 * s, leaf);
  if (flowerColor) {
    const spots = [[-18, -6], [0, -12], [17, -5], [-7, 2], [10, 3]];
    for (const [dx, dy] of spots) disc(ctx, x + dx * s, y + dy * s, 3.4 * s, flowerColor);
  }
}

function flowerRow(ctx, x, y, count, gap, colors, seed) {
  const next = rng(seed);
  for (let i = 0; i < count; i++) {
    const fx = x + i * gap + next() * 6;
    strokeLine(ctx, fx, y, fx, y - 10, '#2e7d46', 2);
    disc(ctx, fx, y - 13, 4.6, colors[i % colors.length]);
    disc(ctx, fx, y - 13, 1.8, '#fff3c4');
  }
}

function grassTufts(ctx, seed, yMin, yMax, color, count) {
  const next = rng(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = next() * PANEL_W;
    const y = yMin + next() * (yMax - yMin);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 4, y - 9);
    ctx.moveTo(x + 6, y);
    ctx.lineTo(x + 10, y - 7);
    ctx.stroke();
  }
}

function windowPane(ctx, x, y, w, h, glass, frame, lit) {
  box(ctx, x - 3, y - 3, w + 6, h + 6, frame);
  box(ctx, x, y, w, h, lit ? '#ffd98a' : glass);
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, frame, 3);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, frame, 3);
  if (!lit) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x + 3, y + h - 4);
    ctx.lineTo(x + w * 0.45, y + 3);
    ctx.lineTo(x + w * 0.7, y + 3);
    ctx.lineTo(x + w * 0.3, y + h - 4);
    ctx.closePath();
    ctx.fill();
  }
}

function house(ctx, x, baseY, w, h, wall, roof, opts = {}) {
  const top = baseY - h;
  box(ctx, x, top, w, h, wall);
  // side shading so the row of houses reads as solid blocks
  box(ctx, x + w - 12, top, 12, h, 'rgba(60,30,60,0.14)');
  tri(ctx, x - 10, top + 4, x + w + 10, top + 4, x + w / 2, top - h * 0.42, roof);
  box(ctx, x - 10, top + 2, w + 20, 6, 'rgba(0,0,0,0.16)');
  if (opts.chimney) {
    box(ctx, x + w * 0.72, top - h * 0.34, 16, 34, '#9a5b52');
    box(ctx, x + w * 0.72 - 3, top - h * 0.34 - 5, 22, 7, '#7c443c');
  }
  if (opts.door !== false) {
    const dw = 30;
    const dx = x + (opts.doorAt ?? 0.5) * w - dw / 2;
    ctx.fillStyle = opts.doorColor || '#6b4226';
    rr(ctx, dx, baseY - 56, dw, 56, 12);
    ctx.fill();
    disc(ctx, dx + dw - 8, baseY - 28, 3, '#ffd98a');
  }
  const wins = opts.windows || [];
  for (const [wx, wy, lit] of wins) {
    windowPane(ctx, x + wx, top + wy, 26, 32, opts.glass || '#bfe6f2', '#fff6e3', lit);
  }
  if (opts.snowRoof) {
    tri(ctx, x - 10, top + 4, x + w + 10, top + 4, x + w / 2, top - h * 0.42, 'rgba(255,255,255,0.0)');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 8, top + 2);
    ctx.lineTo(x + w / 2, top - h * 0.42 + 2);
    ctx.lineTo(x + w + 8, top + 2);
    ctx.stroke();
  }
}

function signBoard(ctx, x, y, w, text, bg, fg, fontPx = 17) {
  ctx.fillStyle = bg;
  rr(ctx, x, y, w, 30, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = `900 ${fontPx}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 16);
}

function stripedAwning(ctx, x, y, w, colorA, colorB) {
  const stripeW = w / 8;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? colorB : colorA;
    ctx.beginPath();
    ctx.moveTo(x + i * stripeW, y);
    ctx.lineTo(x + (i + 1) * stripeW, y);
    ctx.lineTo(x + (i + 1) * stripeW + 6, y + 22);
    ctx.lineTo(x + i * stripeW + 6, y + 22);
    ctx.closePath();
    ctx.fill();
    blob(ctx, x + i * stripeW + stripeW / 2 + 6, y + 23, stripeW / 2, 5, i % 2 ? colorB : colorA);
  }
}

function sittingCat(ctx, x, y, s, fur, belly) {
  // tail curling around the side
  ctx.strokeStyle = fur;
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + 16 * s, y - 4 * s, 15 * s, -0.4, Math.PI * 0.75);
  ctx.stroke();
  blob(ctx, x, y - 14 * s, 17 * s, 20 * s, fur);          // body
  blob(ctx, x, y - 8 * s, 10 * s, 13 * s, belly);         // chest
  disc(ctx, x, y - 40 * s, 14 * s, fur);                   // head
  tri(ctx, x - 13 * s, y - 48 * s, x - 4 * s, y - 50 * s, x - 11 * s, y - 62 * s, fur);
  tri(ctx, x + 13 * s, y - 48 * s, x + 4 * s, y - 50 * s, x + 11 * s, y - 62 * s, fur);
  tri(ctx, x - 10.5 * s, y - 50 * s, x - 6 * s, y - 51 * s, x - 9.5 * s, y - 58 * s, '#ffb3ab');
  tri(ctx, x + 10.5 * s, y - 50 * s, x + 6 * s, y - 51 * s, x + 9.5 * s, y - 58 * s, '#ffb3ab');
  disc(ctx, x - 5 * s, y - 41 * s, 1.9 * s, '#241228');
  disc(ctx, x + 5 * s, y - 41 * s, 1.9 * s, '#241228');
  tri(ctx, x - 2.4 * s, y - 36 * s, x + 2.4 * s, y - 36 * s, x, y - 33 * s, '#ff8fa3');
  blob(ctx, x - 11 * s, y - 1 * s, 8 * s, 4 * s, fur);     // paws
  blob(ctx, x + 11 * s, y - 1 * s, 8 * s, 4 * s, fur);
}

function bunting(ctx, x1, y1, x2, y2, sag, colors, flags) {
  ctx.strokeStyle = 'rgba(43,24,48,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    tri(ctx, px - 9, py, px + 9, py, px, py + 20, colors[i % colors.length]);
  }
}

function stringLights(ctx, x1, y1, x2, y2, sag, bulbs, palette) {
  ctx.strokeStyle = 'rgba(10,10,26,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < bulbs; i++) {
    const t = (i + 0.5) / bulbs;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const c = palette[i % palette.length];
    disc(ctx, px, py + 7, 9, c + '44');
    disc(ctx, px, py + 7, 4.6, c);
    box(ctx, px - 2, py, 4, 4, '#1c1c2e');
  }
}

function crate(ctx, x, y, w, h, wood, edge) {
  box(ctx, x, y, w, h, wood);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  strokeLine(ctx, x + 2, y + 2, x + w - 2, y + h - 2, edge, 2.5);
  strokeLine(ctx, x + w - 2, y + 2, x + 2, y + h - 2, edge, 2.5);
}

function barrel(ctx, x, y, w, h, wood, band) {
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(x + 4, y);
  ctx.quadraticCurveTo(x - 4, y + h / 2, x + 4, y + h);
  ctx.lineTo(x + w - 4, y + h);
  ctx.quadraticCurveTo(x + w + 4, y + h / 2, x + w - 4, y);
  ctx.closePath();
  ctx.fill();
  blob(ctx, x + w / 2, y + 2, w / 2 - 4, 5, band);
  box(ctx, x - 1, y + h * 0.32, w + 2, 5, band);
  box(ctx, x - 1, y + h * 0.72, w + 2, 5, band);
}

function pottedPlant(ctx, x, y, s, pot, leaf, bloom) {
  // y is the shelf the pot stands on
  tri(ctx, x - 13 * s, y - 22 * s, x + 13 * s, y - 22 * s, x + 9 * s, y, pot);
  tri(ctx, x - 13 * s, y - 22 * s, x + 13 * s, y - 22 * s, x - 9 * s, y, pot);
  box(ctx, x - 15 * s, y - 28 * s, 30 * s, 8 * s, pot);
  const leaves = [[-14, -40, 13], [0, -52, 16], [14, -40, 13], [-6, -62, 12], [8, -60, 11]];
  for (const [dx, dy, r] of leaves) blob(ctx, x + dx * s, y + dy * s, r * s, r * 0.72 * s, leaf);
  if (bloom) {
    for (const [dx, dy] of [[-12, -48], [4, -66], [15, -44]]) {
      disc(ctx, x + dx * s, y + dy * s, 5 * s, bloom);
      disc(ctx, x + dx * s, y + dy * s, 2 * s, '#fff3c4');
    }
  }
}

function hangingPlant(ctx, x, topY, drop, pot, leaf) {
  strokeLine(ctx, x, topY, x, topY + drop, 'rgba(43,24,48,0.6)', 2);
  const y = topY + drop;
  blob(ctx, x, y + 16, 20, 13, leaf);
  blob(ctx, x - 16, y + 24, 13, 9, leaf);
  blob(ctx, x + 16, y + 24, 13, 9, leaf);
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const dx of [-18, -8, 4, 15]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y + 20);
    ctx.quadraticCurveTo(x + dx + 4, y + 40, x + dx - 2, y + 54);
    ctx.stroke();
    disc(ctx, x + dx - 2, y + 56, 4, leaf);
  }
  tri(ctx, x - 15, y, x + 15, y, x + 10, y + 20, pot);
  tri(ctx, x - 15, y, x + 15, y, x - 10, y + 20, pot);
  box(ctx, x - 17, y - 5, 34, 7, pot);
}

function butterfly(ctx, x, y, s, wing, spot) {
  blob(ctx, x - 11 * s, y - 6 * s, 12 * s, 8 * s, wing);
  blob(ctx, x + 11 * s, y - 6 * s, 12 * s, 8 * s, wing);
  blob(ctx, x - 9 * s, y + 6 * s, 9 * s, 6.5 * s, wing);
  blob(ctx, x + 9 * s, y + 6 * s, 9 * s, 6.5 * s, wing);
  disc(ctx, x - 12 * s, y - 7 * s, 3 * s, spot);
  disc(ctx, x + 12 * s, y - 7 * s, 3 * s, spot);
  blob(ctx, x, y, 3.4 * s, 11 * s, '#33222e');
  strokeLine(ctx, x, y - 10 * s, x - 7 * s, y - 19 * s, '#33222e', 1.8 * s);
  strokeLine(ctx, x, y - 10 * s, x + 7 * s, y - 19 * s, '#33222e', 1.8 * s);
  disc(ctx, x - 8 * s, y - 20 * s, 2.2 * s, '#33222e');
  disc(ctx, x + 8 * s, y - 20 * s, 2.2 * s, '#33222e');
}

/* ---------------- scene 1: Bramble Lane Morning ---------------- */

function bicycle(ctx, x, baseY, frame) {
  const wheelR = 21;
  for (const dx of [-34, 34]) {
    ctx.strokeStyle = '#33222e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + dx, baseY - wheelR, wheelR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(51,34,46,0.45)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      strokeLine(ctx, x + dx - Math.cos(a) * wheelR, baseY - wheelR - Math.sin(a) * wheelR,
        x + dx + Math.cos(a) * wheelR, baseY - wheelR + Math.sin(a) * wheelR, 'rgba(51,34,46,0.4)', 1.6);
    }
    disc(ctx, x + dx, baseY - wheelR, 4, '#8a6d4f');
  }
  strokeLine(ctx, x - 34, baseY - wheelR, x - 6, baseY - 52, frame, 5);
  strokeLine(ctx, x - 6, baseY - 52, x + 26, baseY - 50, frame, 5);
  strokeLine(ctx, x + 26, baseY - 50, x + 34, baseY - wheelR, frame, 5);
  strokeLine(ctx, x - 6, baseY - 52, x + 2, baseY - wheelR - 2, frame, 5);
  strokeLine(ctx, x + 2, baseY - wheelR - 2, x + 26, baseY - 50, frame, 5);
  strokeLine(ctx, x - 6, baseY - 52, x - 10, baseY - 62, '#33222e', 4);
  box(ctx, x - 22, baseY - 66, 24, 6, '#6b4226');            // saddle
  strokeLine(ctx, x + 26, baseY - 50, x + 30, baseY - 64, '#33222e', 4);
  strokeLine(ctx, x + 20, baseY - 66, x + 40, baseY - 62, '#33222e', 4); // handlebar
  // basket with baguettes
  tri(ctx, x + 30, baseY - 58, x + 54, baseY - 58, x + 48, baseY - 38, '#b07a45');
  tri(ctx, x + 30, baseY - 58, x + 54, baseY - 58, x + 36, baseY - 38, '#b07a45');
  strokeLine(ctx, x + 38, baseY - 56, x + 34, baseY - 78, '#e8b06a', 7);
  strokeLine(ctx, x + 46, baseY - 56, x + 48, baseY - 80, '#e8b06a', 7);
}

export function paintBrambleLane(ctx, changed) {
  skyGradient(ctx, [[0, '#7ec8e8'], [0.55, '#cdeffd'], [1, '#fff0d6']]);
  // sun with a grin (and, on postcard B, sunglasses)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    strokeLine(ctx, 72 + Math.cos(a) * 38, 60 + Math.sin(a) * 38,
      72 + Math.cos(a) * 50, 60 + Math.sin(a) * 50, '#ffb340', 5);
  }
  disc(ctx, 72, 60, 33, '#ffd166');
  disc(ctx, 72, 60, 27, '#ffe29a');
  blob(ctx, 52, 70, 7, 4.5, '#ffb3ab');
  blob(ctx, 92, 70, 7, 4.5, '#ffb3ab');
  if (changed.has('sun-shades')) {
    box(ctx, 44, 48, 24, 15, '#241228');
    box(ctx, 76, 48, 24, 15, '#241228');
    strokeLine(ctx, 68, 54, 76, 54, '#241228', 4);
    strokeLine(ctx, 48, 62, 58, 50, 'rgba(255,255,255,0.55)', 3);
    strokeLine(ctx, 80, 62, 90, 50, 'rgba(255,255,255,0.55)', 3);
  } else {
    disc(ctx, 60, 55, 3.4, '#7c4a12');
    disc(ctx, 84, 55, 3.4, '#7c4a12');
  }
  ctx.strokeStyle = '#7c4a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(72, 64, 11, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  cloud(ctx, 212, 46, 0.9, 'rgba(255,255,255,0.95)');
  cloud(ctx, 448, 38, 0.75, 'rgba(255,255,255,0.9)');
  cloud(ctx, 552, 84, 0.62, 'rgba(255,255,255,0.85)');
  birdGlyph(ctx, 298, 72, 1, '#3a5a7c');
  birdGlyph(ctx, 340, 90, 0.8, '#3a5a7c');
  birdGlyph(ctx, 264, 94, 0.7, '#3a5a7c');
  if (changed.has('extra-bird')) birdGlyph(ctx, 388, 58, 1.05, '#c94f6d');

  // far hills behind the rooftops
  blob(ctx, 90, 210, 190, 74, '#a8d8a8');
  blob(ctx, 520, 200, 210, 84, '#93cc9b');

  // chimney smoke curls from the bakery
  for (const [x, y, r] of [[300, 84, 9], [312, 68, 12], [328, 50, 15]]) {
    disc(ctx, x, y, r, 'rgba(255,255,255,0.85)');
  }

  house(ctx, 16, 292, 118, 126, '#f7c8d8', '#b8546e', {
    windows: [[16, 24, false], [70, 24, true]],
    doorAt: 0.28, doorColor: '#7c3f58',
  });
  // hanging flower basket beside the pink door
  strokeLine(ctx, 82, 214, 82, 228, '#8a6d4f', 2.5);
  blob(ctx, 82, 238, 17, 11, '#3d9950');
  disc(ctx, 72, 234, 4, '#ff6b5e');
  disc(ctx, 84, 230, 4, '#ffd166');
  disc(ctx, 92, 238, 4, '#ff8fa3');
  house(ctx, 150, 292, 192, 148, '#ffe3ae', '#c96f3b', {
    chimney: true, doorAt: 0.86, doorColor: '#8a4b2a',
    windows: [[18, 22, false], [140, 22, false]],
  });
  house(ctx, 358, 292, 128, 138, '#bcd9f7', '#3a6fd8', {
    windows: [[16, 26, false], [74, 26, changed.has('window-lit')], [16, 86, true]],
    doorAt: 0.72, doorColor: '#2c4a7c',
  });

  signBoard(ctx, 186, 170, 122, changed.has('sign-text') ? 'CAKES' : 'BAKERY', '#7c3f21', '#ffe9bd', 21);
  stripedAwning(ctx, 172, 212, 148, '#ff6b5e', '#fff6e3');
  // bakery shop window full of bread
  box(ctx, 182, 240, 112, 44, '#5d3a24');
  box(ctx, 187, 245, 102, 34, '#ffe9bd');
  for (let i = 0; i < 4; i++) {
    blob(ctx, 204 + i * 25, 268, 11, 7, '#e8a34f');
    strokeLine(ctx, 198 + i * 25, 264, 210 + i * 25, 264, '#b96f28', 2);
  }
  for (let i = 0; i < 3; i++) disc(ctx, 212 + i * 28, 254, 6, '#ff9d5c');

  // window flower boxes on the pink house
  box(ctx, 28, 196, 38, 10, '#8a4b2a');
  flowerRow(ctx, 33, 197, 4, 9, ['#ff6b5e', '#ffb340', '#ff8fa3'], 41);
  box(ctx, 82, 196, 38, 10, '#8a4b2a');
  flowerRow(ctx, 87, 197, 4, 9, ['#c77dff', '#ff8fa3', '#ffd166'], 43);

  bunting(ctx, 24, 142, 150, 128, 26, ['#ff6b5e', '#ffb340', '#1fa8a0', '#c77dff'], 7);
  bunting(ctx, 344, 128, 492, 140, 24, ['#1fa8a0', '#ffd166', '#ff8fa3', '#3a6fd8'], 8);

  // cobbled street
  box(ctx, 0, 292, PANEL_W, 60, '#cbb59a');
  box(ctx, 0, 292, PANEL_W, 7, '#a98f6f');
  const cobble = rng(97);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 15; i++) {
      blob(ctx, 22 + i * 40 + (row % 2) * 18 + cobble() * 6, 310 + row * 16, 17, 6.5,
        row % 2 ? '#bda582' : '#d6c2a4');
    }
  }

  roundTree(ctx, 540, 306, 0.92, '#4caf6d', '#2e7d46', '#6b4226',
    changed.has('tree-apples') ? '#e63946' : null);
  bush(ctx, 500, 300, 0.9, '#3d9950', '#ffd166');
  bush(ctx, 140, 302, 0.8, '#3d9950', '#ff8fa3');

  bicycle(ctx, 448, 338, changed.has('bike-color') ? '#e63946' : '#1fa8a0');

  // low garden wall the cat supervises from
  box(ctx, 6, 306, 138, 30, '#d98c6a');
  box(ctx, 2, 300, 146, 10, '#b96a4a');
  for (let i = 0; i < 5; i++) strokeLine(ctx, 16 + i * 28, 310, 16 + i * 28, 334, 'rgba(90,40,30,0.35)', 3);
  flowerRow(ctx, 158, 340, 5, 13, ['#ff6b5e', '#c77dff', '#ffd166'], 53);
  if (!changed.has('cat-missing')) sittingCat(ctx, 108, 302, 0.95, '#f28c38', '#ffe3c2');
  else {
    // a forgotten saucer of milk where the cat used to sit
    blob(ctx, 108, 300, 16, 5, '#3a6fd8');
    blob(ctx, 108, 298, 12, 3.6, '#ffffff');
  }
}

/* ---------------- scene 2: The Glasshouse at Noon ---------------- */

function monsteraLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.55, -len * 0.42, len, 0);
  ctx.quadraticCurveTo(len * 0.55, len * 0.42, 0, 0);
  ctx.fill();
  strokeLine(ctx, 4, 0, len - 6, 0, 'rgba(255,255,255,0.35)', 2.5);
  ctx.restore();
}

function shelfUnit(ctx, x, w, shelfYs) {
  box(ctx, x, 84, 8, 226, '#7c5a3a');
  box(ctx, x + w - 8, 84, 8, 226, '#7c5a3a');
  for (const y of shelfYs) {
    box(ctx, x - 4, y, w + 8, 9, '#9a7448');
    box(ctx, x - 4, y + 9, w + 8, 4, 'rgba(60,35,20,0.35)');
  }
}

function wateringCan(ctx, x, baseY, body) {
  ctx.fillStyle = body;
  rr(ctx, x - 24, baseY - 34, 48, 34, 7);
  ctx.fill();
  blob(ctx, x, baseY - 34, 24, 6, body);
  disc(ctx, x, baseY - 37, 8, '#2c4a4a');
  strokeLine(ctx, x - 22, baseY - 26, x - 46, baseY - 44, body, 9);   // spout
  blob(ctx, x - 50, baseY - 47, 9, 6, body);                          // rose head
  ctx.strokeStyle = body;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x + 26, baseY - 22, 15, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.stroke();
  box(ctx, x - 24, baseY - 14, 48, 5, 'rgba(255,255,255,0.35)');
}

export function paintGlasshouse(ctx, changed) {
  skyGradient(ctx, [[0, '#dff5e2'], [0.6, '#f4fbe8'], [1, '#fdf3d8']]);
  // arched glass roof + pane grid
  ctx.strokeStyle = 'rgba(90,140,120,0.55)';
  ctx.lineWidth = 4;
  for (const inset of [6, 60, 118]) {
    ctx.beginPath();
    ctx.arc(300, 330, 330 - inset, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(90,140,120,0.35)';
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i * Math.PI) / 8;
    strokeLine(ctx, 300 + Math.cos(a) * 60, 330 + Math.sin(a) * 60,
      300 + Math.cos(a) * 330, 330 + Math.sin(a) * 330, 'rgba(90,140,120,0.35)', 2.5);
  }
  // noon sunbeams slanting through the glass
  ctx.fillStyle = 'rgba(255,230,150,0.30)';
  for (const [x, w] of [[90, 64], [250, 46], [420, 70]]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w - 110, 352);
    ctx.lineTo(x - 110, 352);
    ctx.closePath();
    ctx.fill();
  }

  signBoard(ctx, 232, 18, 136, changed.has('sign-text') ? 'CACTI' : 'FERNS', '#2e6b4f', '#eaffea', 20);
  strokeLine(ctx, 252, 0, 252, 18, '#5d4250', 2.5);
  strokeLine(ctx, 348, 0, 348, 18, '#5d4250', 2.5);

  // wall clock between the shelves
  disc(ctx, 300, 96, 26, '#fff6e3');
  ctx.strokeStyle = '#7c5a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(300, 96, 26, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    disc(ctx, 300 + Math.cos(a) * 20, 96 + Math.sin(a) * 20, 1.8, '#7c5a3a');
  }
  if (changed.has('clock-time')) {
    strokeLine(ctx, 300, 96, 300, 80, '#33222e', 4);
    strokeLine(ctx, 300, 96, 314, 104, '#33222e', 4);
  } else {
    strokeLine(ctx, 300, 96, 288, 84, '#33222e', 4);
    strokeLine(ctx, 300, 96, 312, 84, '#33222e', 4);
  }
  disc(ctx, 300, 96, 3.4, '#e63946');

  hangingPlant(ctx, 118, 0, 34, '#c96f3b', '#3d9950');
  if (changed.has('hanging-extra')) hangingPlant(ctx, 486, 0, 40, '#c94f6d', '#4caf6d');

  shelfUnit(ctx, 22, 158, [152, 210, 268]);
  shelfUnit(ctx, 420, 158, [152, 210, 268]);

  pottedPlant(ctx, 62, 152, 0.78, '#c96f3b', '#3d9950', '#ff8fa3');
  pottedPlant(ctx, 128, 152, 0.7, '#3a6fd8', '#2e7d46', null);
  pottedPlant(ctx, 66, 210, 0.85, '#8a5aa8', '#4caf6d',
    changed.has('bloom-color') ? '#ffb340' : '#ff6b9d');
  pottedPlant(ctx, 132, 210, 0.72, '#c94f6d', '#3d9950', '#ffd166');
  pottedPlant(ctx, 58, 268, 0.8, '#1fa8a0', '#2e7d46', null);
  pottedPlant(ctx, 126, 268, 0.86, '#c96f3b', '#4caf6d', '#c77dff');

  pottedPlant(ctx, 462, 152, 0.74, '#1fa8a0', '#4caf6d', '#ffd166');
  pottedPlant(ctx, 532, 152, 0.82, '#c96f3b', '#2e7d46', null);
  pottedPlant(ctx, 466, 210, 0.8, '#c94f6d', '#3d9950', '#ff8fa3');
  pottedPlant(ctx, 534, 210, 0.7, '#3a6fd8', '#4caf6d', null);
  if (!changed.has('pot-missing')) {
    pottedPlant(ctx, 462, 268, 0.88, '#e8a34f', '#2e7d46', '#ff6b5e');
  } else {
    blob(ctx, 462, 266, 20, 5, '#c9b8a3');   // empty saucer
    blob(ctx, 462, 264, 14, 3.5, '#e8dcc8');
  }
  pottedPlant(ctx, 536, 268, 0.78, '#8a5aa8', '#3d9950', '#7fe3c0');

  // tiled floor
  box(ctx, 0, 310, PANEL_W, 42, '#e8d9b8');
  for (let i = 0; i < 12; i++) {
    box(ctx, i * 50 + (i % 2) * 0, 310, 25, 21, i % 2 ? '#dcc69c' : '#f0e2c2');
    box(ctx, i * 50 + 25, 331, 25, 21, i % 2 ? '#f0e2c2' : '#dcc69c');
  }
  box(ctx, 0, 308, PANEL_W, 4, '#b89a6a');

  // the great monstera in its tub, centre stage
  const leaves = [
    [300, 268, 96, -2.75, '#2e7d46'], [300, 268, 104, -2.25, '#3d9950'],
    [300, 268, 110, -1.57, '#2e7d46'], [300, 268, 104, -0.9, '#3d9950'],
    [300, 268, 92, -0.4, '#2e7d46'], [300, 276, 78, -2.5, '#4caf6d'],
    [300, 276, 80, -0.65, '#4caf6d'], [300, 262, 84, -1.85, '#4caf6d'],
    [300, 262, 86, -1.28, '#357a48'],
  ];
  for (const [x, y, len, a, c] of leaves) monsteraLeaf(ctx, x, y, len, a, c);
  tri(ctx, 262, 272, 338, 272, 326, 322, '#b8546e');
  tri(ctx, 262, 272, 338, 272, 274, 322, '#b8546e');
  box(ctx, 256, 262, 88, 14, '#9c4258');
  blob(ctx, 300, 264, 40, 6, '#5d3a24');

  // lily tub with its resident frog
  barrel(ctx, 372, 286, 62, 48, '#8a5a34', '#5d3a24');
  blob(ctx, 403, 288, 30, 8, '#7ec8e8');
  blob(ctx, 388, 290, 13, 5, '#3d9950');
  blob(ctx, 420, 291, 11, 4.5, '#4caf6d');
  disc(ctx, 420, 286, 5, '#ff8fa3');
  if (!changed.has('frog-missing')) {
    blob(ctx, 392, 282, 11, 8, '#57b24a');
    disc(ctx, 386, 274, 4.6, '#57b24a');
    disc(ctx, 398, 274, 4.6, '#57b24a');
    disc(ctx, 386, 273, 2.2, '#ffffff');
    disc(ctx, 398, 273, 2.2, '#ffffff');
    disc(ctx, 386, 273, 1.1, '#241228');
    disc(ctx, 398, 273, 1.1, '#241228');
    blob(ctx, 392, 286, 7, 4.5, '#d8f3c8');
  }

  wateringCan(ctx, changed.has('can-moved') ? 222 : 186, 340, '#1fa8a0');
  butterfly(ctx, 392, 128, 1.05,
    changed.has('butterfly-color') ? '#8a5aa8' : '#ff8c42',
    changed.has('butterfly-color') ? '#ffd166' : '#7c3f21');
  butterfly(ctx, 196, 96, 0.7, '#ff8fa3', '#c94f6d');

  // seed trays and a trowel by the left shelf
  box(ctx, 30, 322, 74, 16, '#5d3a24');
  for (let i = 0; i < 5; i++) {
    strokeLine(ctx, 40 + i * 15, 322, 40 + i * 15, 310, '#3d9950', 2.5);
    blob(ctx, 36 + i * 15, 308, 5, 3.4, '#4caf6d');
    blob(ctx, 44 + i * 15, 308, 5, 3.4, '#4caf6d');
  }
  crate(ctx, 496, 306, 46, 36, '#b07a45', '#7c5a3a');
  disc(ctx, 510, 302, 9, '#e63946');
  disc(ctx, 528, 300, 9, '#ffb340');
  disc(ctx, 519, 292, 9, '#ff8fa3');
}

/* ---------------- scene 3: Harbor Dusk ---------------- */

function sailboat(ctx, x, waterY, s, sail, sailShade, flag) {
  // reflection first, under the hull
  blob(ctx, x, waterY + 16 * s, 52 * s, 6 * s, 'rgba(255,180,120,0.35)');
  blob(ctx, x - 10 * s, waterY + 26 * s, 36 * s, 4.5 * s, 'rgba(255,180,120,0.22)');
  // hull
  ctx.fillStyle = '#7c3f21';
  ctx.beginPath();
  ctx.moveTo(x - 58 * s, waterY - 12 * s);
  ctx.lineTo(x + 58 * s, waterY - 12 * s);
  ctx.lineTo(x + 40 * s, waterY + 12 * s);
  ctx.lineTo(x - 40 * s, waterY + 12 * s);
  ctx.closePath();
  ctx.fill();
  box(ctx, x - 58 * s, waterY - 18 * s, 116 * s, 8 * s, '#a8642f');
  box(ctx, x - 30 * s, waterY - 30 * s, 44 * s, 14 * s, '#f3e3c2');   // cabin
  windowPane(ctx, x - 22 * s, waterY - 27 * s, 11 * s, 9 * s, '#ffd98a', '#7c3f21', true);
  // mast + sails
  strokeLine(ctx, x + 6 * s, waterY - 14 * s, x + 6 * s, waterY - 118 * s, '#5d3a24', 4.5 * s);
  tri(ctx, x + 10 * s, waterY - 114 * s, x + 10 * s, waterY - 22 * s, x + 56 * s, waterY - 22 * s, sail);
  tri(ctx, x + 10 * s, waterY - 114 * s, x + 10 * s, waterY - 60 * s, x + 34 * s, waterY - 22 * s, sailShade);
  tri(ctx, x + 2 * s, waterY - 108 * s, x + 2 * s, waterY - 22 * s, x - 42 * s, waterY - 22 * s, sailShade);
  strokeLine(ctx, x + 6 * s, waterY - 118 * s, x + 58 * s, waterY - 14 * s, 'rgba(43,24,48,0.6)', 1.8 * s);
  strokeLine(ctx, x + 6 * s, waterY - 118 * s, x - 56 * s, waterY - 14 * s, 'rgba(43,24,48,0.6)', 1.8 * s);
  if (flag) {
    tri(ctx, x + 6 * s, waterY - 118 * s, x + 6 * s, waterY - 104 * s, x + 30 * s, waterY - 111 * s, flag);
  }
}

export function paintHarborDusk(ctx, changed) {
  skyGradient(ctx, [[0, '#2c2a5e'], [0.42, '#7a4a7e'], [0.72, '#e2705e'], [1, '#ffb36b']]);
  starField(ctx, 1234, 46, 120, 'rgba(255,246,227,0.9)');
  if (changed.has('moon-full')) {
    disc(ctx, 528, 54, 24, '#fff3c4');
    disc(ctx, 520, 48, 5, '#ecd9a0');
    disc(ctx, 536, 62, 4, '#ecd9a0');
    disc(ctx, 530, 44, 3, '#ecd9a0');
  } else {
    crescentMoon(ctx, 528, 54, 24, '#fff3c4', '#37306b');
  }
  // low sun melting into the sea
  disc(ctx, 300, 206, 34, 'rgba(255,170,90,0.55)');
  disc(ctx, 300, 206, 25, '#ffb36b');
  cloud(ctx, 150, 62, 0.8, 'rgba(90,60,110,0.75)');
  cloud(ctx, 420, 96, 0.65, 'rgba(120,70,110,0.7)');
  cloud(ctx, 96, 130, 0.55, 'rgba(150,80,105,0.65)');
  birdGlyph(ctx, 210, 84, 1, '#241228');
  birdGlyph(ctx, 252, 104, 0.8, '#241228');
  birdGlyph(ctx, 452, 140, 0.9, '#241228');

  // distant headland + tiny far boats
  blob(ctx, 560, 212, 150, 26, '#4a3560');
  blob(ctx, 30, 216, 130, 22, '#543d68');
  tri(ctx, 128, 196, 128, 214, 144, 214, 'rgba(255,246,227,0.8)');
  tri(ctx, 492, 190, 492, 208, 506, 208, 'rgba(255,246,227,0.7)');

  // sea
  const sea = ctx.createLinearGradient(0, 208, 0, 308);
  sea.addColorStop(0, '#e88a5e');
  sea.addColorStop(0.35, '#7a5a8e');
  sea.addColorStop(1, '#2c3a6e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 208, PANEL_W, 100);
  const glints = rng(777);
  for (let i = 0; i < 70; i++) {
    const gx = glints() * PANEL_W;
    const gy = 214 + glints() * 88;
    const nearSun = Math.max(0, 1 - Math.abs(gx - 300) / 260);
    box(ctx, gx, gy, 8 + glints() * 22, 2.4,
      glints() < nearSun ? 'rgba(255,200,130,0.75)' : 'rgba(200,210,255,0.4)');
  }

  // lighthouse on its rocks
  blob(ctx, 70, 262, 62, 20, '#3a2c4e');
  blob(ctx, 44, 252, 34, 15, '#4a3860');
  blob(ctx, 98, 254, 30, 13, '#33264a');
  const stripe = changed.has('lighthouse-stripes') ? '#1fa8a0' : '#e63946';
  const bands = ['#fff6e3', stripe, '#fff6e3', stripe, '#fff6e3'];
  for (let i = 0; i < 5; i++) {
    const y0 = 118 + i * 26;
    const wTop = 30 + i * 3.4;
    const wBot = 30 + (i + 1) * 3.4;
    ctx.fillStyle = bands[i];
    ctx.beginPath();
    ctx.moveTo(70 - wTop / 2, y0);
    ctx.lineTo(70 + wTop / 2, y0);
    ctx.lineTo(70 + wBot / 2, y0 + 26);
    ctx.lineTo(70 - wBot / 2, y0 + 26);
    ctx.closePath();
    ctx.fill();
  }
  windowPane(ctx, 63, 160, 14, 18, '#ffd98a', '#33264a', true);
  box(ctx, 48, 106, 44, 12, '#33264a');
  box(ctx, 56, 84, 28, 24, '#ffd98a');
  box(ctx, 56, 84, 28, 24, 'rgba(255,180,80,0.35)');
  strokeLine(ctx, 63, 84, 63, 108, '#33264a', 3);
  strokeLine(ctx, 77, 84, 77, 108, '#33264a', 3);
  tri(ctx, 50, 84, 90, 84, 70, 62, '#33264a');
  disc(ctx, 70, 96, 7, '#fff3c4');
  // beam sweeping the water
  ctx.fillStyle = 'rgba(255,230,150,0.20)';
  ctx.beginPath();
  ctx.moveTo(84, 90);
  ctx.lineTo(330, 150);
  ctx.lineTo(330, 196);
  ctx.lineTo(84, 104);
  ctx.closePath();
  ctx.fill();

  sailboat(ctx, 308, 252, 1.02,
    changed.has('sail-color') ? '#ff8fa3' : '#fff6e3',
    changed.has('sail-color') ? '#e56b8c' : '#f0dcba', '#e63946');
  sailboat(ctx, 478, 264, 0.72, '#cdeffd', '#a8d8ea',
    changed.has('flag-missing') ? null : '#1fa8a0');

  if (!changed.has('buoy-missing')) {
    blob(ctx, 182, 282, 20, 5, 'rgba(255,255,255,0.35)');
    tri(ctx, 168, 282, 196, 282, 188, 258, '#e63946');
    tri(ctx, 168, 282, 196, 282, 176, 258, '#fff6e3');
    box(ctx, 178, 248, 8, 12, '#7c3f21');
    disc(ctx, 182, 244, 5, '#ffd166');
  } else {
    blob(ctx, 182, 282, 20, 5, 'rgba(255,255,255,0.35)');
  }

  // pier in the foreground
  box(ctx, 0, 302, PANEL_W, 50, '#8a5a34');
  for (let i = 0; i < 12; i++) {
    box(ctx, i * 50, 302, 47, 50, i % 2 ? '#96663c' : '#7f522e');
    disc(ctx, i * 50 + 10, 312, 2.2, '#5d3a24');
    disc(ctx, i * 50 + 38, 342, 2.2, '#5d3a24');
  }
  box(ctx, 0, 300, PANEL_W, 6, '#a87444');
  for (const px of [36, 196, 356, 516]) box(ctx, px, 296, 12, 30, '#5d3a24');

  crate(ctx, 118, 306, 44, 38, '#b07a45', '#7c5a3a');
  crate(ctx, 128, 272, 38, 36, '#c08a52', '#7c5a3a');
  barrel(ctx, 176, 302, 36, 44, '#96663c', '#4a3860');
  // coiled rope + a bucket of fish
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 5;
  for (const r of [16, 11, 6]) {
    ctx.beginPath();
    ctx.ellipse(252, 332, r + 6, r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  tri(ctx, 292, 318, 326, 318, 320, 346, '#3a6fd8');
  tri(ctx, 292, 318, 326, 318, 298, 346, '#3a6fd8');
  tri(ctx, 300, 320, 310, 320, 305, 304, '#a8d8ea');
  tri(ctx, 312, 320, 322, 320, 318, 306, '#7ec8e8');

  // pier sign on two posts
  box(ctx, 362, 306, 7, -34, '#5d3a24');
  box(ctx, 418, 306, 7, -34, '#5d3a24');
  signBoard(ctx, 348, 252, 92, changed.has('sign-number') ? 'PIER 6' : 'PIER 9', '#2c4a6e', '#ffe9bd', 19);

  if (changed.has('extra-barrel')) barrel(ctx, 500, 302, 36, 44, '#7a4a8e', '#33264a');
  else {
    // a gull standing guard where the extra barrel would go
    blob(ctx, 518, 322, 17, 11, '#ffffff');
    disc(ctx, 532, 312, 8, '#ffffff');
    tri(ctx, 539, 310, 539, 315, 550, 313, '#ffb340');
    disc(ctx, 534, 310, 1.8, '#241228');
    blob(ctx, 512, 320, 11, 6, '#cfd8e6');
    strokeLine(ctx, 516, 332, 516, 342, '#ffb340', 2.5);
    strokeLine(ctx, 522, 332, 522, 342, '#ffb340', 2.5);
  }

  // pier lamp
  box(ctx, 562, 258, 7, 88, '#33264a');
  box(ctx, 552, 250, 27, 8, '#33264a');
  if (changed.has('lamp-lit')) {
    disc(ctx, 565, 270, 26, 'rgba(255,220,140,0.35)');
    box(ctx, 556, 258, 19, 24, '#ffd98a');
  } else {
    box(ctx, 556, 258, 19, 24, '#5a6a8a');
  }
  strokeLine(ctx, 565, 258, 565, 282, '#33264a', 3);
}

/* ---------------- scene 4: Night Market Corner ---------------- */

function marketStall(ctx, x, awningA, awningB, sign, signBg) {
  const w = 168;
  box(ctx, x + 6, 148, w - 12, 144, 'rgba(16,26,44,0.88)');       // shadowed interior
  box(ctx, x + 6, 148, w - 12, 144, 'rgba(255,190,110,0.10)');
  box(ctx, x, 140, 9, 152, '#5d3a24');
  box(ctx, x + w - 9, 140, 9, 152, '#5d3a24');
  // back shelf with jars
  box(ctx, x + 14, 196, w - 28, 6, '#7c5a3a');
  const jarColors = ['#e63946', '#ffb340', '#1fa8a0', '#c77dff', '#ff8fa3', '#7fe3c0'];
  for (let i = 0; i < 6; i++) {
    const jx = x + 22 + i * 23;
    ctx.fillStyle = jarColors[i];
    rr(ctx, jx, 176, 15, 20, 4);
    ctx.fill();
    box(ctx, jx + 2, 171, 11, 6, '#33222e');
  }
  signBoard(ctx, x + 24, 96, w - 48, sign, signBg, '#ffe9bd', 19);
  stripedAwning(ctx, x - 6, 128, w + 12, awningA, awningB);
  // counter
  box(ctx, x + 2, 252, w - 4, 40, '#8a5a34');
  box(ctx, x - 2, 246, w + 4, 10, '#a87444');
  for (let i = 0; i < 4; i++) strokeLine(ctx, x + 24 + i * 40, 258, x + 24 + i * 40, 290, 'rgba(60,35,20,0.4)', 3);
}

function vendor(ctx, x, hat, shirt) {
  blob(ctx, x, 252, 26, 30, shirt);              // shoulders behind the counter
  disc(ctx, x, 214, 17, '#f2c49b');              // head
  blob(ctx, x, 202, 21, 8, hat);                 // hat brim
  blob(ctx, x, 196, 13, 9, hat);                 // hat crown
  disc(ctx, x - 6, 215, 2, '#241228');
  disc(ctx, x + 6, 215, 2, '#241228');
  ctx.strokeStyle = '#a8642f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, 220, 6, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  blob(ctx, x - 12, 221, 4.5, 3, '#ffb3ab');
  blob(ctx, x + 12, 221, 4.5, 3, '#ffb3ab');
}

function fruitPile(ctx, x, y, colors) {
  const rows = [[0, 0, 5], [-14, -11, 4], [2, -12, 4], [-6, -22, 3]];
  let k = 0;
  for (const [ox, oy, n] of rows) {
    for (let i = 0; i < n; i++) {
      disc(ctx, x + ox + i * 15, y + oy, 8.5, colors[k++ % colors.length]);
      disc(ctx, x + ox + i * 15 - 3, y + oy - 3, 2.6, 'rgba(255,255,255,0.5)');
    }
  }
}

export function paintNightMarket(ctx, changed) {
  skyGradient(ctx, [[0, '#0e2438'], [0.55, '#173a4d'], [1, '#2c4a4a']]);
  starField(ctx, 4242, 60, 110, 'rgba(255,246,227,0.9)');
  crescentMoon(ctx, 56, 48, 21, '#fff3c4', '#122c42');
  blob(ctx, 120, 300, 260, 60, 'rgba(10,24,36,0.55)');
  blob(ctx, 500, 296, 240, 64, 'rgba(10,24,36,0.5)');

  stringLights(ctx, -6, 30, 210, 22, 44, 9, ['#ffd166', '#ff8fa3', '#7fe3c0', '#ffb340']);
  if (!changed.has('lights-missing')) {
    stringLights(ctx, 196, 20, 404, 20, 48, 9, ['#ff8fa3', '#ffd166', '#7ec8e8', '#ffb340']);
  }
  stringLights(ctx, 390, 22, 606, 30, 44, 9, ['#7fe3c0', '#ffb340', '#ff8fa3', '#ffd166']);

  marketStall(ctx, 26, '#e63946', '#fff6e3', 'NOODLES', '#7c2d3e');
  marketStall(ctx, 216, '#ffb340', '#fff6e3',
    changed.has('sign-text') ? 'SWEETS' : 'FRUIT', '#8a5a12');
  marketStall(ctx, 406,
    changed.has('awning-color') ? '#8a5aa8' : '#1fa8a0', '#fff6e3', 'TEA', '#14524e');

  vendor(ctx, 74, '#e63946', '#c94f6d');
  vendor(ctx, 294, '#ffb340', '#3a6fd8');
  vendor(ctx, 452, '#1fa8a0', '#7a4a8e');

  // noodle stall: steaming bowls
  for (const bx of [52, 104, 148]) {
    blob(ctx, bx, 242, 19, 8, '#fff6e3');
    blob(ctx, bx, 239, 16, 6, '#f2c49b');
    strokeLine(ctx, bx + 8, 236, bx + 24, 220, '#8a5a34', 3);
    strokeLine(ctx, bx + 12, 238, bx + 28, 224, '#8a5a34', 3);
  }
  if (!changed.has('steam-missing')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (const bx of [52, 104, 148]) {
      ctx.beginPath();
      ctx.moveTo(bx - 5, 228);
      ctx.quadraticCurveTo(bx - 11, 216, bx - 4, 206);
      ctx.quadraticCurveTo(bx + 3, 197, bx - 2, 188);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 7, 228);
      ctx.quadraticCurveTo(bx + 1, 216, bx + 8, 206);
      ctx.stroke();
    }
  }
  // little price board on the noodle counter
  box(ctx, 158, 258, 30, 30, '#241228');
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(changed.has('price-number') ? '9' : '5', 173, 274);

  // fruit stall piles
  fruitPile(ctx, 238, 240, changed.has('fruit-color')
    ? ['#7bc950', '#57b24a', '#a8d86a'] : ['#e63946', '#c92a3a', '#ff6b5e']);
  fruitPile(ctx, 316, 240, ['#ffb340', '#ff9d2e', '#ffd166']);
  blob(ctx, 268, 246, 34, 7, '#7c5a3a');
  blob(ctx, 346, 246, 34, 7, '#7c5a3a');

  // tea stall: pot, cups, hanging fans
  blob(ctx, 522, 234, 20, 15, '#3a6fd8');
  disc(ctx, 522, 218, 6, '#2c4a7c');
  strokeLine(ctx, 504, 230, 488, 220, '#3a6fd8', 7);
  ctx.strokeStyle = '#2c4a7c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(544, 232, 11, -Math.PI * 0.5, Math.PI * 0.6);
  ctx.stroke();
  for (const cx of [470, 496, 556]) {
    blob(ctx, cx, 244, 10, 5, '#fff6e3');
    blob(ctx, cx, 242, 8, 3.6, '#c98a4b');
  }
  const fanColors = ['#ff8fa3', changed.has('fan-color') ? '#ffd166' : '#7fe3c0', '#c77dff'];
  [452, 490, 528].forEach((fx, i) => {
    strokeLine(ctx, fx, 154, fx, 162, 'rgba(255,246,227,0.6)', 2);
    ctx.fillStyle = fanColors[i];
    ctx.beginPath();
    ctx.moveTo(fx, 184);
    ctx.arc(fx, 184, 23, Math.PI * 1.08, Math.PI * 1.92);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,24,48,0.45)';
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (1.14 + k * 0.18);
      strokeLine(ctx, fx, 184, fx + Math.cos(a) * 23, 184 + Math.sin(a) * 23, 'rgba(43,24,48,0.4)', 1.8);
    }
    disc(ctx, fx, 184, 3.4, '#7c5a3a');
  });

  // warm pavement + stools + crates
  box(ctx, 0, 292, PANEL_W, 60, '#4a3a52');
  box(ctx, 0, 292, PANEL_W, 6, '#6b5578');
  const pavers = rng(31);
  for (let i = 0; i < 26; i++) {
    blob(ctx, pavers() * PANEL_W, 306 + pavers() * 40, 26, 5, 'rgba(255,220,180,0.10)');
  }
  for (const sx of [96, 262, 420]) {
    box(ctx, sx, 312, 34, 8, '#c94f6d');
    box(ctx, sx + 4, 320, 6, 18, '#7c2d3e');
    box(ctx, sx + 24, 320, 6, 18, '#7c2d3e');
  }
  crate(ctx, 548, 312, 42, 36, '#b07a45', '#7c5a3a');
  if (changed.has('extra-crate')) crate(ctx, 554, 278, 36, 34, '#c08a52', '#7c5a3a');
  else {
    disc(ctx, 566, 306, 9, '#ffb340');
    disc(ctx, 582, 308, 8, '#ff8fa3');
  }
  if (!changed.has('cat-missing')) sittingCat(ctx, 52, 340, 0.85, '#3a3a4e', '#cfd8e6');
  else blob(ctx, 52, 338, 18, 5, 'rgba(255,220,180,0.18)');
}

/* ---------------- scene 5: Observatory Hill ---------------- */

function astronomer(ctx, x, baseY, scarf) {
  blob(ctx, x, baseY - 34, 17, 34, '#3a4a7c');                 // long coat
  box(ctx, x - 17, baseY - 8, 34, 8, '#2c3a63');
  disc(ctx, x, baseY - 76, 13, '#f2c49b');                     // head
  blob(ctx, x, baseY - 86, 14, 7, '#5d3a24');                  // hair
  disc(ctx, x - 4.5, baseY - 76, 1.7, '#241228');
  disc(ctx, x + 4.5, baseY - 76, 1.7, '#241228');
  blob(ctx, x, baseY - 64, 15, 6.5, scarf);                    // scarf wrap
  box(ctx, x + 8, baseY - 64, 9, 26, scarf);                   // scarf tail
  strokeLine(ctx, x + 14, baseY - 48, x + 30, baseY - 38, '#3a4a7c', 9); // arm
  box(ctx, x + 28, baseY - 46, 13, 12, '#e63946');             // mug
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 34, baseY - 50);
  ctx.quadraticCurveTo(x + 30, baseY - 58, x + 35, baseY - 64);
  ctx.stroke();
  box(ctx, x - 13, baseY - 4, 10, 5, '#241228');
  box(ctx, x + 4, baseY - 4, 10, 5, '#241228');
}

export function paintObservatory(ctx, changed) {
  skyGradient(ctx, [[0, '#0d1233'], [0.55, '#1d2a5e'], [1, '#3a4a7c']]);
  // milky way band
  ctx.save();
  ctx.translate(300, 90);
  ctx.rotate(-0.32);
  const band = ctx.createLinearGradient(0, -46, 0, 46);
  band.addColorStop(0, 'rgba(200,210,255,0)');
  band.addColorStop(0.5, 'rgba(200,210,255,0.20)');
  band.addColorStop(1, 'rgba(200,210,255,0)');
  ctx.fillStyle = band;
  ctx.fillRect(-380, -46, 760, 92);
  ctx.restore();
  starField(ctx, 9001, 130, 230, 'rgba(255,246,227,0.95)');
  starField(ctx, 5150, 60, 150, 'rgba(168,216,234,0.8)');

  // ringed planet, top left
  disc(ctx, 134, 56, 20, '#e8a34f');
  blob(ctx, 134, 50, 19, 6, '#f2c49b');
  blob(ctx, 134, 64, 18, 5, '#c97e35');
  if (!changed.has('planet-ring')) {
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(134, 58, 37, 11, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,217,138,0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(134, 58, 45, 14, -0.22, 0, Math.PI * 2);
    ctx.stroke();
  }

  // a named constellation: the Kettle
  const kettle = [[248, 84], [272, 62], [300, 70], [318, 50], [344, 58], [360, 82], [330, 92]];
  ctx.strokeStyle = 'rgba(255,230,150,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  kettle.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  kettle.forEach(([x, y], i) => {
    if (i === 3 && changed.has('star-missing')) return;
    disc(ctx, x, y, 4.4, 'rgba(255,230,150,0.35)');
    disc(ctx, x, y, 2.6, '#ffe9a8');
  });

  if (!changed.has('comet-missing')) {
    const tail = ctx.createLinearGradient(468, 64, 548, 22);
    tail.addColorStop(0, 'rgba(168,240,255,0.85)');
    tail.addColorStop(1, 'rgba(168,240,255,0)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(462, 56);
    ctx.lineTo(552, 16);
    ctx.lineTo(540, 34);
    ctx.lineTo(474, 72);
    ctx.closePath();
    ctx.fill();
    disc(ctx, 468, 64, 10, 'rgba(168,240,255,0.4)');
    disc(ctx, 468, 64, 5.5, '#eaffff');
  }
  crescentMoon(ctx, 552, 118, 17, '#fff3c4', '#1a2757');

  // hill
  blob(ctx, 300, 420, 430, 130, '#1e3a34');
  blob(ctx, 90, 400, 240, 96, '#26503f');
  blob(ctx, 540, 404, 230, 100, '#22493a');
  grassTufts(ctx, 606, 306, 348, '#3d7a52', 46);

  pineTree(ctx, 36, 330, 1.15, '#173d33', '#3a2c22', false);
  pineTree(ctx, 92, 338, 0.9, '#1d4a3a', '#3a2c22', false);
  pineTree(ctx, 560, 334, 1.05, '#173d33', '#3a2c22', false);
  pineTree(ctx, 596, 326, 0.8, '#1d4a3a', '#3a2c22', false);

  // owl on a bare branch, left
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 138);
  ctx.quadraticCurveTo(50, 150, 104, 142);
  ctx.stroke();
  strokeLine(ctx, 62, 146, 84, 128, '#4a3428', 4);
  if (!changed.has('owl-missing')) {
    blob(ctx, 76, 122, 17, 21, '#8a5a34');
    blob(ctx, 76, 130, 11, 14, '#e8d0ae');
    disc(ctx, 76, 104, 14, '#a87444');
    tri(ctx, 64, 96, 70, 94, 65, 84, '#8a5a34');
    tri(ctx, 88, 96, 82, 94, 87, 84, '#8a5a34');
    disc(ctx, 70, 104, 5.6, '#fff6e3');
    disc(ctx, 82, 104, 5.6, '#fff6e3');
    disc(ctx, 70, 104, 2.8, '#241228');
    disc(ctx, 82, 104, 2.8, '#241228');
    tri(ctx, 73, 110, 79, 110, 76, 115, '#ffb340');
    blob(ctx, 60, 124, 7, 15, '#75502e');
    blob(ctx, 92, 124, 7, 15, '#75502e');
  }

  // the observatory: stone base, copper dome, open slit
  box(ctx, 196, 238, 168, 84, '#cfc4b8');
  box(ctx, 196, 238, 168, 84, 'rgba(60,50,90,0.12)');
  for (let i = 0; i < 6; i++) box(ctx, 196, 252 + i * 13, 168, 2.5, 'rgba(90,75,70,0.35)');
  box(ctx, 188, 230, 184, 12, '#8a7a6a');
  ctx.fillStyle = '#3f8f7a';
  ctx.beginPath();
  ctx.arc(280, 232, 86, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,60,50,0.5)';
  ctx.lineWidth = 3;
  for (const a of [Math.PI * 1.2, Math.PI * 1.4, Math.PI * 1.6, Math.PI * 1.8]) {
    ctx.beginPath();
    ctx.moveTo(280, 232);
    ctx.lineTo(280 + Math.cos(a) * 86, 232 + Math.sin(a) * 86);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(280, 232, 58, Math.PI, Math.PI * 2);
  ctx.stroke();
  // slit + the great telescope inside
  ctx.fillStyle = '#12203a';
  ctx.beginPath();
  ctx.moveTo(266, 232);
  ctx.lineTo(294, 232);
  ctx.lineTo(288, 148);
  ctx.lineTo(272, 148);
  ctx.closePath();
  ctx.fill();
  strokeLine(ctx, 280, 226, 306, 168, '#d9b380', 13);
  strokeLine(ctx, 306, 168, 314, 152, '#b08a4f', 15);
  disc(ctx, 280, 228, 9, '#8a6d4f');
  // weather vane
  strokeLine(ctx, 280, 148, 280, 122, '#ffd98a', 3.5);
  const vaneDir = changed.has('vane-flip') ? -1 : 1;
  strokeLine(ctx, 280 - 20 * vaneDir, 128, 280 + 20 * vaneDir, 128, '#ffd98a', 3.5);
  tri(ctx, 280 + 20 * vaneDir, 121, 280 + 20 * vaneDir, 135, 280 + 34 * vaneDir, 128, '#ffd98a');
  tri(ctx, 280 - 20 * vaneDir, 120, 280 - 20 * vaneDir, 136, 280 - 30 * vaneDir, 128, '#ffb340');
  disc(ctx, 280, 118, 4, '#ffd98a');

  windowPane(ctx, 214, 256, 24, 30, '#2c3a63', '#8a7a6a', changed.has('window-lit'));
  windowPane(ctx, 322, 256, 24, 30, '#2c3a63', '#8a7a6a', true);
  ctx.fillStyle = '#5d3a24';
  rr(ctx, 264, 274, 32, 48, 7);
  ctx.fill();
  box(ctx, 264, 274, 32, 6, '#7c4a2a');
  disc(ctx, 280, 290, 6, '#ffd98a');
  strokeLine(ctx, 274, 290, 286, 290, '#8a6d4f', 2.2);
  strokeLine(ctx, 280, 284, 280, 296, '#8a6d4f', 2.2);
  disc(ctx, 291, 302, 2.8, '#ffd98a');
  signBoard(ctx, 206, 244 - 40, 148, changed.has('sign-text') ? 'PLANETARIUM' : 'OBSERVATORY',
    '#2c3a63', '#ffe9a8', 15);

  // winding path + fence
  ctx.fillStyle = '#cbb59a';
  ctx.beginPath();
  ctx.moveTo(268, 322);
  ctx.lineTo(292, 322);
  ctx.quadraticCurveTo(300, 338, 330, 352);
  ctx.lineTo(250, 352);
  ctx.quadraticCurveTo(262, 336, 268, 322);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4a30';
  ctx.lineWidth = 4;
  for (const [fx, fy] of [[120, 322], [156, 328], [404, 328], [440, 322]]) {
    box(ctx, fx, fy - 26, 7, 30, '#6b4a30');
    disc(ctx, fx + 3.5, fy - 28, 4.5, '#8a5a34');
  }
  strokeLine(ctx, 112, 308, 196, 318, '#6b4a30', 4);
  strokeLine(ctx, 368, 318, 452, 308, '#6b4a30', 4);

  // portable telescope on a tripod
  const flip = changed.has('telescope-flip') ? -1 : 1;
  strokeLine(ctx, 452, 286, 428, 330, '#5d3a24', 6);
  strokeLine(ctx, 452, 286, 476, 330, '#5d3a24', 6);
  strokeLine(ctx, 452, 286, 452, 332, '#4a2e1c', 6);
  disc(ctx, 452, 284, 8, '#8a6d4f');
  strokeLine(ctx, 452 - 34 * flip, 306, 452 + 44 * flip, 246, '#b08a4f', 17);
  strokeLine(ctx, 452 + 44 * flip, 246, 452 + 56 * flip, 236, '#8a6d4f', 20);
  disc(ctx, 452 + 58 * flip, 234, 8, '#7ec8e8');
  strokeLine(ctx, 452 - 34 * flip, 306, 452 - 46 * flip, 316, '#5d3a24', 8);

  astronomer(ctx, 516, 340, changed.has('scarf-color') ? '#1fa8a0' : '#e63946');

  if (changed.has('fireflies-extra')) {
    const ff = rng(2024);
    for (let i = 0; i < 16; i++) {
      const fx = 486 + ff() * 104;
      const fy = 292 + ff() * 48;
      disc(ctx, fx, fy, 5.5, 'rgba(255,240,150,0.30)');
      disc(ctx, fx, fy, 2.2, '#fff0a0');
    }
  } else {
    const ff = rng(2024);
    for (let i = 0; i < 4; i++) {
      const fx = 120 + ff() * 70;
      const fy = 300 + ff() * 36;
      disc(ctx, fx, fy, 5, 'rgba(255,240,150,0.28)');
      disc(ctx, fx, fy, 2, '#fff0a0');
    }
  }
}

/* ---------------- scene 6: Snowy Village Square ---------------- */

function snowman(ctx, x, baseY, scarf, fancyHat) {
  blob(ctx, x, baseY + 2, 40, 8, 'rgba(140,170,220,0.35)');
  disc(ctx, x, baseY - 26, 27, '#ffffff');
  disc(ctx, x, baseY - 64, 20, '#ffffff');
  disc(ctx, x, baseY - 96, 15, '#ffffff');
  blob(ctx, x - 26, baseY - 58, 8, 16, '#eef4ff');
  // stick arms
  strokeLine(ctx, x - 16, baseY - 70, x - 46, baseY - 92, '#6b4226', 4.5);
  strokeLine(ctx, x - 40, baseY - 86, x - 50, baseY - 100, '#6b4226', 3);
  strokeLine(ctx, x + 16, baseY - 70, x + 44, baseY - 84, '#6b4226', 4.5);
  strokeLine(ctx, x + 38, baseY - 80, x + 48, baseY - 94, '#6b4226', 3);
  // face
  disc(ctx, x - 5, baseY - 100, 2.2, '#241228');
  disc(ctx, x + 5, baseY - 100, 2.2, '#241228');
  tri(ctx, x, baseY - 96, x, baseY - 91, x + 20, baseY - 94, '#ff8c42');
  blob(ctx, x - 10, baseY - 92, 4.5, 3, '#ffc4cc');
  disc(ctx, x, baseY - 66, 3, '#241228');
  disc(ctx, x, baseY - 54, 3, '#241228');
  disc(ctx, x, baseY - 30, 3.2, '#241228');
  // scarf
  blob(ctx, x, baseY - 84, 16, 6.5, scarf);
  box(ctx, x + 9, baseY - 84, 10, 28, scarf);
  box(ctx, x + 9, baseY - 62, 10, 5, 'rgba(255,255,255,0.55)');
  if (fancyHat) {
    box(ctx, x - 17, baseY - 112, 34, 6, '#241228');
    box(ctx, x - 12, baseY - 138, 24, 27, '#33222e');
    box(ctx, x - 12, baseY - 118, 24, 7, '#e63946');
  } else {
    // knitted bobble hat instead
    ctx.fillStyle = '#1fa8a0';
    ctx.beginPath();
    ctx.arc(x, baseY - 104, 16, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    box(ctx, x - 17, baseY - 108, 34, 7, '#17857e');
    disc(ctx, x, baseY - 122, 6, '#fff6e3');
  }
}

export function paintSnowySquare(ctx, changed) {
  skyGradient(ctx, [[0, '#a8c8e8'], [0.6, '#d6e8f7'], [1, '#fdf6ec']]);
  disc(ctx, 70, 56, 24, 'rgba(255,240,200,0.9)');
  cloud(ctx, 200, 48, 0.85, 'rgba(255,255,255,0.95)');
  cloud(ctx, 470, 40, 0.75, 'rgba(255,255,255,0.9)');
  cloud(ctx, 560, 92, 0.55, 'rgba(255,255,255,0.85)');
  blob(ctx, 60, 240, 190, 66, '#e8f1fb');
  blob(ctx, 560, 236, 200, 72, '#e2edf9');

  // clock tower behind the square
  box(ctx, 264, 128, 72, 164, '#c9a189');
  box(ctx, 264, 128, 72, 164, 'rgba(90,60,80,0.10)');
  for (let i = 0; i < 9; i++) box(ctx, 264, 146 + i * 17, 72, 2.5, 'rgba(110,75,60,0.35)');
  box(ctx, 256, 118, 88, 14, '#8a5a44');
  tri(ctx, 258, 118, 342, 118, 300, 44, '#3a6fd8');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(262, 116);
  ctx.lineTo(300, 48);
  ctx.lineTo(338, 116);
  ctx.stroke();
  strokeLine(ctx, 300, 44, 300, 26, '#8a6d4f', 3.5);
  disc(ctx, 300, 22, 5, '#ffd166');
  disc(ctx, 300, 168, 30, '#fff6e3');
  ctx.strokeStyle = '#8a5a44';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(300, 168, 30, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    disc(ctx, 300 + Math.cos(a) * 23, 168 + Math.sin(a) * 23, 2.2, '#8a5a44');
  }
  if (changed.has('clock-time')) {
    strokeLine(ctx, 300, 168, 284, 182, '#33222e', 5);
    strokeLine(ctx, 300, 168, 312, 150, '#33222e', 4);
  } else {
    strokeLine(ctx, 300, 168, 300, 148, '#33222e', 5);
    strokeLine(ctx, 300, 168, 316, 176, '#33222e', 4);
  }
  disc(ctx, 300, 168, 3.6, '#e63946');
  windowPane(ctx, 288, 222, 24, 32, '#ffd98a', '#8a5a44', true);
  ctx.fillStyle = '#5d3a24';
  rr(ctx, 282, 262, 36, 30, 14);
  ctx.fill();

  house(ctx, 14, 292, 152, 118, '#f7d9c4', '#a8543e', {
    snowRoof: true, chimney: true, doorAt: 0.5, doorColor: '#7c3f21',
    windows: [[16, 26, true], [108, 26, false]],
  });
  house(ctx, 434, 292, 152, 118, '#d3e4f7', '#3a5a8e', {
    snowRoof: true, doorAt: 0.5, doorColor: '#2c4a7c',
    windows: [[16, 26, false], [108, 26, changed.has('window-lit')]],
  });
  // chimney smoke, left house
  for (const [x, y, r] of [[132, 108, 8], [144, 92, 11], [160, 74, 14]]) {
    disc(ctx, x, y, r, 'rgba(255,255,255,0.9)');
  }
  // icicles under both eaves
  ctx.fillStyle = 'rgba(210,235,255,0.95)';
  for (const baseX of [14, 434]) {
    for (let i = 0; i < 7; i++) {
      const ix = baseX + 12 + i * 21;
      tri(ctx, ix, 178, ix + 7, 178, ix + 3.5, 178 + 10 + (i % 3) * 5, 'rgba(210,235,255,0.95)');
    }
  }
  if (!changed.has('wreath-missing')) {
    ctx.strokeStyle = '#2e7d46';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(90, 252, 13, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      disc(ctx, 90 + Math.cos(a) * 13, 252 + Math.sin(a) * 13, 3, '#e63946');
    }
    tri(ctx, 84, 266, 90, 260, 86, 274, '#e63946');
    tri(ctx, 96, 266, 90, 260, 94, 274, '#e63946');
  }

  // banner strung across the square
  strokeLine(ctx, 166, 196, 236, 206, 'rgba(90,60,60,0.6)', 2.5);
  strokeLine(ctx, 420, 206, 434, 196, 'rgba(90,60,60,0.6)', 2.5);
  signBoard(ctx, 236, 192, 184, changed.has('sign-text') ? 'WINTER FARE' : 'WINTER FAIR',
    '#7c2d3e', '#ffe9bd', 20);

  // snow ground
  box(ctx, 0, 292, PANEL_W, 60, '#f4f9ff');
  blob(ctx, 90, 300, 130, 14, '#ffffff');
  blob(ctx, 520, 302, 140, 15, '#ffffff');
  blob(ctx, 300, 352, 260, 22, '#eaf3fd');
  const sparkle = rng(88);
  for (let i = 0; i < 40; i++) {
    disc(ctx, sparkle() * PANEL_W, 298 + sparkle() * 48, 1.6, 'rgba(168,200,232,0.8)');
  }

  // the decorated pine
  pineTree(ctx, 196, 326, 1.28, '#2e6b4f', '#5d3a24', true);
  const ornaments = [[176, 300], [214, 296], [196, 272], [168, 262], [222, 258],
    [188, 236], [208, 228], [196, 208], [182, 316], [212, 318]];
  const ornColors = ['#e63946', '#ffd166', '#3a6fd8', '#ff8fa3', '#c77dff'];
  ornaments.forEach(([x, y], i) => {
    disc(ctx, x, y, 5.4, ornColors[i % ornColors.length]);
    disc(ctx, x - 2, y - 2, 1.8, 'rgba(255,255,255,0.7)');
  });
  if (!changed.has('star-missing')) {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 6.5 : 15;
      const px = 196 + Math.cos(a) * r;
      const py = 158 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // frozen pond with a very confident duck
  blob(ctx, 322, 334, 108, 17, '#bfe0f2');
  blob(ctx, 322, 332, 96, 13, '#d6eefb');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.4;
  for (const [x, y, len] of [[262, 330, 44], [330, 340, 58], [288, 326, 30]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 4, x + len, y);
    ctx.stroke();
  }
  if (!changed.has('duck-missing')) {
    blob(ctx, 356, 338, 24, 5, 'rgba(120,160,210,0.45)');
    blob(ctx, 356, 324, 21, 13.5, '#ffffff');
    disc(ctx, 374, 312, 10.5, '#ffffff');
    tri(ctx, 383, 309, 383, 315, 398, 313, '#ffb340');
    disc(ctx, 377, 309, 2.3, '#241228');
    blob(ctx, 348, 322, 12.5, 7.5, '#c9ddef');
    tri(ctx, 337, 320, 324, 310, 339, 330, '#c9ddef');
    box(ctx, 350, 336, 14, 4.5, '#ff8c42');
    blob(ctx, 368, 318, 5, 3.6, '#ffc4cc');
  }

  // sled loaded with presents
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(40, 342);
  ctx.lineTo(140, 342);
  ctx.quadraticCurveTo(156, 342, 154, 328);
  ctx.stroke();
  box(ctx, 48, 322, 92, 8, '#c94f6d');
  box(ctx, 56, 330, 7, 12, '#8a5a34');
  box(ctx, 122, 330, 7, 12, '#8a5a34');
  if (!changed.has('presents-missing')) {
    box(ctx, 56, 292, 34, 30, '#3a6fd8');
    box(ctx, 70, 292, 6, 30, '#ffd166');
    box(ctx, 56, 304, 34, 6, '#ffd166');
    box(ctx, 94, 300, 30, 22, '#e63946');
    box(ctx, 106, 300, 6, 22, '#fff6e3');
    box(ctx, 94, 309, 30, 5, '#fff6e3');
    disc(ctx, 73, 288, 6, '#ffd166');
    disc(ctx, 109, 296, 5, '#fff6e3');
  }

  snowman(ctx, 486, 344, changed.has('scarf-color') ? '#1fa8a0' : '#e63946',
    !changed.has('snowman-hat'));

  // fence + robin on the right
  for (let i = 0; i < 4; i++) {
    box(ctx, 536 + i * 18, 272, 8, 44, '#a87444');
    tri(ctx, 536 + i * 18, 272, 544 + i * 18, 272, 540 + i * 18, 262, '#a87444');
    blob(ctx, 540 + i * 18, 264, 7, 4, '#ffffff');
  }
  box(ctx, 532, 284, 68, 6, '#8a5a34');
  box(ctx, 532, 302, 68, 6, '#8a5a34');
  if (!changed.has('robin-missing')) {
    blob(ctx, 562, 252, 13, 10, '#8a6d5a');
    blob(ctx, 566, 254, 8, 7.5, '#e63946');
    disc(ctx, 572, 244, 7.5, '#8a6d5a');
    blob(ctx, 574, 247, 5, 5, '#e63946');
    tri(ctx, 579, 242, 579, 247, 589, 245, '#ffb340');
    disc(ctx, 574, 242, 1.8, '#241228');
    tri(ctx, 550, 250, 536, 242, 548, 260, '#6b4a30');
    strokeLine(ctx, 560, 262, 560, 270, '#5d3a24', 2.4);
    strokeLine(ctx, 567, 262, 567, 270, '#5d3a24', 2.4);
  }

  // falling snow, identical on both postcards
  const flakes = rng(1357);
  for (let i = 0; i < 90; i++) {
    disc(ctx, flakes() * PANEL_W, flakes() * 300, 1.4 + flakes() * 2.2, 'rgba(255,255,255,0.9)');
  }
}

/* ---------------- registry ---------------- */

export const PAINTERS = {
  'bramble-lane': paintBrambleLane,
  'glasshouse': paintGlasshouse,
  'harbor-dusk': paintHarborDusk,
  'night-market': paintNightMarket,
  'observatory': paintObservatory,
  'snowy-square': paintSnowySquare,
};
