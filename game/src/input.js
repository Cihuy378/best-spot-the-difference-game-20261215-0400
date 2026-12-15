// input.js — mouse, touch and keyboard, translated into panel coordinates.
// The game logic never sees pixels on screen, only points in the 600x352
// postcard space, so the layout can scale freely.

export function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 600,
    y: ((event.clientY - rect.top) / rect.height) * 352,
  };
}

export class Input {
  // handlers: { onMark(x, y, panel), onHover(x, y, panel, shiftKey),
  //             onLeave(panel), onKey(action) }
  constructor(canvases, handlers) {
    this.canvases = canvases;
    this.handlers = handlers;
    this.cursor = { x: 300, y: 176, panel: 1, active: false };
    this.bindPointer();
    this.bindKeyboard();
  }

  bindPointer() {
    this.canvases.forEach((canvas, panel) => {
      canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        const p = panelPoint(canvas, event);
        this.cursor = { ...p, panel, active: false };
        this.handlers.onMark(p.x, p.y, panel);
      });
      canvas.addEventListener('pointermove', (event) => {
        const p = panelPoint(canvas, event);
        this.handlers.onHover(p.x, p.y, panel, event.shiftKey);
      });
      canvas.addEventListener('pointerleave', () => this.handlers.onLeave(panel));
    });
  }

  bindKeyboard() {
    const step = (event) => (event.shiftKey ? 4 : 16);
    window.addEventListener('keydown', (event) => {
      const key = event.key;
      const move = (dx, dy) => {
        event.preventDefault();
        this.cursor.active = true;
        this.cursor.x = Math.min(596, Math.max(4, this.cursor.x + dx));
        this.cursor.y = Math.min(348, Math.max(4, this.cursor.y + dy));
        this.handlers.onCursor(this.cursor);
      };
      switch (key) {
        case 'ArrowLeft': move(-step(event), 0); break;
        case 'ArrowRight': move(step(event), 0); break;
        case 'ArrowUp': move(0, -step(event)); break;
        case 'ArrowDown': move(0, step(event)); break;
        case 'Tab':
          event.preventDefault();
          this.cursor.active = true;
          this.cursor.panel = this.cursor.panel === 0 ? 1 : 0;
          this.handlers.onCursor(this.cursor);
          break;
        case 'Enter':
        case ' ':
          if (this.cursor.active && !event.repeat) {
            event.preventDefault();
            this.handlers.onMark(this.cursor.x, this.cursor.y, this.cursor.panel);
          }
          break;
        case 'h': case 'H': this.handlers.onKey('hint'); break;
        case 'p': case 'P': this.handlers.onKey('pause'); break;
        case 'r': case 'R': this.handlers.onKey('restart'); break;
        case 'l': case 'L': this.handlers.onKey('levels'); break;
        case 'm': case 'M': this.handlers.onKey('mute'); break;
        case 'Escape': this.handlers.onKey('escape'); break;
        default: break;
      }
    });
  }
}
