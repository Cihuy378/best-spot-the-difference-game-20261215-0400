// overlay.js — everything drawn *on top* of the two postcards: the rings
// around found differences (mirrored on both panels), the red X of a miss,
// the pulsing hint ring, the keyboard cursor, the magnifier loupe and the
// confetti that celebrates a finished postcard.

const RING = '#ff4757';
const RING_GLOW = 'rgba(255,71,87,0.35)';

export class Overlay {
  constructor(canvasA, canvasB, panelA, panelB) {
    this.canvases = [canvasA, canvasB];
    this.panels = [panelA, panelB];
    this.ctxs = this.canvases.map((c) => c.getContext('2d'));
    this.foundAt = new Map();     // diff id -> timestamp found (for the pop)
    this.missMarks = [];          // {x, y, panel, at}
    this.hintMark = null;         // {x, y, at}
    this.cursor = null;           // {x, y, panel} keyboard crosshair
    this.loupe = null;            // {x, y, panel} magnifier centre
    this.confetti = [];
    this.frozenAt = null;         // screenshot mode: pin the clock
  }

  now() {
    return this.frozenAt !== null ? this.frozenAt : performance.now();
  }

  noteFound(id) { this.foundAt.set(id, this.now()); }
  noteMiss(x, y, panel) { this.missMarks.push({ x, y, panel, at: this.now() }); }
  noteHint(diff) { this.hintMark = { x: diff.x, y: diff.y, at: this.now() }; }
  clearTransient() {
    this.missMarks = [];
    this.hintMark = null;
    this.confetti = [];
  }

  burstConfetti() {
    const colors = ['#ff6b5e', '#ffb340', '#1fa8a0', '#7fe3c0', '#c77dff', '#ffd166'];
    let seed = 424242;
    const next = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    this.confetti = [];
    for (let i = 0; i < 150; i++) {
      this.confetti.push({
        panel: i % 2,
        x: next() * 600,
        y: -20 - next() * 160,
        vx: (next() - 0.5) * 46,
        vy: 90 + next() * 130,
        w: 6 + next() * 7,
        h: 4 + next() * 6,
        rot: next() * Math.PI,
        vr: (next() - 0.5) * 7,
        color: colors[i % colors.length],
        at: this.now(),
      });
    }
  }

  draw(hunt, reducedMotion) {
    const t = this.now();
    this.ctxs.forEach((ctx, panel) => {
      ctx.clearRect(0, 0, 600, 352);
      this.drawFoundRings(ctx, hunt, t, reducedMotion);
      this.drawHint(ctx, t, reducedMotion);
      this.drawMisses(ctx, panel, t);
      if (this.cursor && this.cursor.panel === panel) this.drawCursor(ctx);
      if (this.loupe && this.loupe.panel === panel) this.drawLoupe(ctx, panel);
      this.drawConfetti(ctx, panel, t, reducedMotion);
    });
  }

  drawFoundRings(ctx, hunt, t, reducedMotion) {
    for (const diff of hunt.scene.diffs) {
      if (!hunt.found.has(diff.id)) continue;
      const age = reducedMotion ? 9999 : t - (this.foundAt.get(diff.id) || 0);
      const pop = age < 380 ? 1 + 0.45 * Math.sin((age / 380) * Math.PI) : 1;
      const r = Math.max(17, diff.r * 0.62) * pop;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = RING_GLOW;
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = RING;
      ctx.lineWidth = 3.4;
      ctx.stroke();
      // a small tick badge at the ring's shoulder
      const bx = diff.x + r * 0.72;
      const by = diff.y - r * 0.72;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#1fa8a0';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 4.5, by + 0.5);
      ctx.lineTo(bx - 1.2, by + 4);
      ctx.lineTo(bx + 5, by - 4);
      ctx.stroke();
      if (age < 650 && !reducedMotion) {
        // sparkles flying off a fresh find
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + age / 300;
          const dist = r + 6 + age / 22;
          const sx = diff.x + Math.cos(a) * dist;
          const sy = diff.y + Math.sin(a) * dist;
          ctx.fillStyle = `rgba(255,209,102,${Math.max(0, 1 - age / 650)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  drawHint(ctx, t, reducedMotion) {
    if (!this.hintMark) return;
    const age = t - this.hintMark.at;
    if (age > 2600 && this.frozenAt === null) { this.hintMark = null; return; }
    const pulse = reducedMotion ? 0 : Math.sin(t / 190) * 7;
    const r = 52 + pulse;
    ctx.beginPath();
    ctx.arc(this.hintMark.x, this.hintMark.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,179,64,0.30)';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(this.hintMark.x, this.hintMark.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffb340';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = reducedMotion ? 0 : -t / 28;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawMisses(ctx, panel, t) {
    this.missMarks = this.missMarks.filter((m) => t - m.at < 900 || this.frozenAt !== null);
    for (const m of this.missMarks) {
      if (m.panel !== panel) continue;
      const age = t - m.at;
      const alpha = this.frozenAt !== null ? 1 : Math.max(0, 1 - age / 900);
      const s = 13;
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + dx * s, m.y + dy * s);
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(230,57,70,${alpha})`;
      ctx.lineWidth = 4;
      for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + dx * s, m.y + dy * s);
        ctx.stroke();
      }
    }
  }

  drawCursor(ctx) {
    const { x, y } = this.cursor;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#3a2145';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2145';
    ctx.lineWidth = 2.4;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 21, y + dy * 21);
      ctx.lineTo(x + dx * 29, y + dy * 29);
      ctx.stroke();
    }
  }

  drawLoupe(ctx, panel) {
    const { x, y } = this.loupe;
    const R = 74;
    const zoom = 2.1;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#fff6e3';
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
    const srcW = (R * 2) / zoom;
    ctx.drawImage(this.panels[panel],
      x - srcW / 2, y - srcW / 2, srcW, srcW,
      x - R, y - R, R * 2, R * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#3a2145';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, R - 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffb340';
    ctx.lineWidth = 3;
    ctx.stroke();
    // handle
    ctx.strokeStyle = '#3a2145';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + R * 0.68, y + R * 0.68);
    ctx.lineTo(x + R * 0.68 + 34, y + R * 0.68 + 34);
    ctx.stroke();
    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawConfetti(ctx, panel, t, reducedMotion) {
    if (!this.confetti.length) return;
    let alive = false;
    for (const piece of this.confetti) {
      if (piece.panel !== panel) { alive = true; continue; }
      const age = reducedMotion ? 1.1 : (t - piece.at) / 1000;
      const y = piece.y + piece.vy * age;
      if (y > 380) continue;
      alive = true;
      const x = piece.x + piece.vx * age + Math.sin(age * 5 + piece.rot) * 12;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(piece.rot + piece.vr * age);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
      ctx.restore();
    }
    if (!alive && this.frozenAt === null) this.confetti = [];
  }
}
