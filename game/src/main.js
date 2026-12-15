// main.js — wires the postcards to the page: paints both panels, keeps the
// HUD honest, routes clicks into the hunt, and runs the frame loop that
// animates rings, hints, the loupe and confetti.

import { SCENES, sceneByIndex } from './scenes.js';
import { PAINTERS } from './painters.js';
import { Hunt, MAX_MISSES, loadProgress, recordWin } from './engine.js';
import { Overlay } from './overlay.js';
import { Input } from './input.js';
import { SoundKit } from './audio.js';

const $ = (id) => document.getElementById(id);
const panelA = $('panel-a');
const panelB = $('panel-b');
const overlay = new Overlay($('overlay-a'), $('overlay-b'), panelA, panelB);
const sound = new SoundKit();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let progress = loadProgress();
let sceneIndex = 0;
let hunt = new Hunt(sceneByIndex(0));
let loupeToggled = false;
let lastClockText = '';

function paintPanels() {
  const painter = PAINTERS[hunt.scene.id];
  const ctxA = panelA.getContext('2d');
  const ctxB = panelB.getContext('2d');
  ctxA.clearRect(0, 0, 600, 352);
  ctxB.clearRect(0, 0, 600, 352);
  painter(ctxA, new Set());
  painter(ctxB, new Set(hunt.scene.diffs.map((d) => d.id)));
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function setMessage(text, bad = false) {
  const el = $('message');
  el.textContent = text;
  el.classList.toggle('bad', bad);
}

function refreshHud() {
  $('scene-name').textContent =
    `Postcard ${sceneIndex + 1} of ${SCENES.length} · ${hunt.scene.title}`;
  $('counter-found').textContent = `${hunt.foundCount} / ${hunt.total} found`;
  $('counter-remain').textContent =
    hunt.remaining === 1 ? '1 remains' : `${hunt.remaining} remain`;
  const dots = $('dots');
  dots.innerHTML = '';
  hunt.scene.diffs.forEach((d) => {
    const dot = document.createElement('i');
    if (hunt.found.has(d.id)) dot.className = 'on';
    dots.appendChild(dot);
  });
  $('score').textContent = String(hunt.score);
  $('clock-label').textContent = hunt.mode === 'timed' ? 'Left' : 'Time';
  const hearts = $('hearts');
  hearts.innerHTML = '';
  for (let i = 0; i < MAX_MISSES; i++) {
    const span = document.createElement('span');
    span.textContent = '♥';
    if (i >= MAX_MISSES - hunt.misses) span.className = 'lost';
    hearts.appendChild(span);
  }
  $('hint-count').textContent = String(hunt.hintsLeft);
  $('btn-hint').disabled = hunt.hintsLeft <= 0 || hunt.over;
  $('btn-mode').textContent = hunt.mode === 'timed' ? 'Timed' : 'Zen';
  $('btn-pause').textContent = hunt.paused ? '▶' : '❚❚';
  lastClockText = '';
  refreshClock();
}

function refreshClock() {
  const text = formatClock(hunt.clockSeconds());
  if (text !== lastClockText) {
    $('clock').textContent = text;
    lastClockText = text;
  }
}

function startScene(index, keepMode = true) {
  sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  const mode = keepMode ? hunt.mode : 'zen';
  hunt = new Hunt(sceneByIndex(sceneIndex));
  hunt.mode = mode;
  overlay.foundAt.clear();
  overlay.clearTransient();
  overlay.cursor = null;
  overlay.loupe = null;
  $('banner').hidden = true;
  $('levels').hidden = true;
  document.querySelectorAll('.panel-wrap').forEach((el) => { el.style.filter = ''; });
  paintPanels();
  refreshHud();
  setMessage(`${hunt.scene.blurb} Find ${hunt.total} differences.`);
}

function shakePanel(panel) {
  if (reducedMotion) return;
  const wrap = document.querySelectorAll('.panel-wrap')[panel];
  wrap.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' },
     { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
    { duration: 260, easing: 'ease-out' },
  );
}

function showBanner() {
  const banner = $('banner');
  if (hunt.won) {
    const stars = hunt.stars();
    $('banner-title').textContent = 'Postcard complete!';
    $('banner-body').textContent =
      `All ${hunt.total} differences found in ${formatClock(hunt.elapsed)} · ` +
      `${hunt.misses} miss${hunt.misses === 1 ? '' : 'es'} · score ${hunt.score}` +
      (sceneIndex + 1 < SCENES.length ? ' · next postcard unlocked!' : ' · that was the last postcard!');
    $('banner-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    $('btn-next').textContent =
      sceneIndex + 1 < SCENES.length ? 'Next postcard →' : 'Back to postcard 1 →';
    recordWin(progress, sceneIndex, stars, hunt.score, SCENES.length);
  } else {
    $('banner-title').textContent = 'Out of time!';
    $('banner-body').textContent =
      `You found ${hunt.foundCount} of ${hunt.total}. ${hunt.remaining} ` +
      `difference${hunt.remaining === 1 ? '' : 's'} stayed hidden. Score ${hunt.score}.`;
    $('banner-stars').textContent = '☆☆☆';
    $('btn-next').textContent = 'Try the next postcard →';
  }
  banner.hidden = false;
  refreshHud();
}

function mark(x, y, panel) {
  const result = hunt.mark(x, y);
  if (result.kind === 'found') {
    overlay.noteFound(result.diff.id);
    sound.found(hunt.streak);
    if (result.finished) {
      setMessage(`Found: ${result.diff.label}! +${result.points} and +${result.timeBonus} time bonus.`);
      overlay.burstConfetti();
      sound.fanfare();
      window.setTimeout(showBanner, reducedMotion ? 60 : 900);
    } else {
      setMessage(`Found: ${result.diff.label}! +${result.points}` +
        (hunt.streak >= 3 ? ` · streak x${hunt.streak}` : '') +
        ` · ${hunt.remaining} to go.`);
    }
  } else if (result.kind === 'already') {
    setMessage(`Already found: ${result.diff.label}.`);
    sound.click();
  } else if (result.kind === 'miss') {
    overlay.noteMiss(x, y, panel);
    shakePanel(panel);
    sound.miss();
    if (hunt.over && !hunt.won) {
      setMessage('Too many misses — the hunt is over.', true);
      window.setTimeout(showBanner, 500);
    } else {
      setMessage(hunt.mode === 'timed'
        ? 'Not there. −25 points and −5 seconds.'
        : 'Not there. −25 points. Keep looking…', true);
    }
  }
  refreshHud();
  return result;
}

function useHint() {
  const diff = hunt.useHint();
  if (!diff) {
    setMessage(hunt.hintsLeft <= 0 ? 'No hints left on this postcard.' : 'Nothing left to hint at.', true);
    return;
  }
  overlay.noteHint(diff);
  sound.hint();
  setMessage(`Hint: something changed inside the golden ring. ${hunt.hintsLeft} hint${hunt.hintsLeft === 1 ? '' : 's'} left.`);
  refreshHud();
}

function togglePause() {
  if (hunt.over) return;
  hunt.paused = !hunt.paused;
  document.querySelectorAll('.panel-wrap').forEach((el) => {
    el.style.filter = hunt.paused ? 'blur(7px) brightness(0.65)' : '';
  });
  setMessage(hunt.paused ? 'Paused. Press P or ▶ to keep hunting.' : 'Back to the hunt!');
  refreshHud();
}

function buildLevelGrid() {
  const grid = $('level-grid');
  grid.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const locked = i >= progress.unlocked;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'level-tile' + (locked ? ' locked' : '') + (i === sceneIndex ? ' current' : '');
    tile.style.background = scene.tile;
    const thumb = document.createElement('canvas');
    thumb.width = 300;
    thumb.height = 176;
    thumb.style.width = '100%';
    thumb.style.height = '82px';
    thumb.style.objectFit = 'cover';
    thumb.style.borderRadius = '7px';
    thumb.style.display = 'block';
    thumb.style.marginBottom = '6px';
    const tctx = thumb.getContext('2d');
    tctx.scale(0.5, 0.5);
    PAINTERS[scene.id](tctx, new Set());
    tile.appendChild(thumb);
    const title = document.createElement('h3');
    title.textContent = `${i + 1}. ${scene.title}`;
    tile.appendChild(title);
    const meta = document.createElement('p');
    const stars = progress.stars[i] || 0;
    meta.innerHTML = locked
      ? `🔒 Finish postcard ${i} to unlock · ${scene.diffs.length} differences`
      : `<span class="tile-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>` +
        ` · ${scene.diffs.length} differences` +
        (progress.best[i] ? ` · best ${progress.best[i]}` : '');
    tile.appendChild(meta);
    tile.addEventListener('click', () => {
      if (locked) {
        setMessage(`Postcard ${i + 1} is locked — finish postcard ${i} first.`, true);
        return;
      }
      sound.click();
      startScene(i);
    });
    grid.appendChild(tile);
  });
}

function openLevels() {
  buildLevelGrid();
  $('levels').hidden = false;
}

const input = new Input([$('overlay-a'), $('overlay-b')], {
  onMark: (x, y, panel) => mark(x, y, panel),
  onHover: (x, y, panel, shiftKey) => {
    overlay.loupe = (loupeToggled || shiftKey) ? { x, y, panel } : null;
  },
  onLeave: () => { overlay.loupe = null; },
  onCursor: (cursor) => { overlay.cursor = { ...cursor }; },
  onKey: (action) => {
    if (action === 'hint') useHint();
    else if (action === 'pause') togglePause();
    else if (action === 'restart') { sound.click(); startScene(sceneIndex); }
    else if (action === 'levels') openLevels();
    else if (action === 'mute') toggleMute();
    else if (action === 'escape') { $('levels').hidden = true; }
  },
});

function toggleMute() {
  sound.muted = !sound.muted;
  $('btn-mute').textContent = sound.muted ? '∅' : '♪';
  $('btn-mute').setAttribute('aria-pressed', String(sound.muted));
  setMessage(sound.muted ? 'Sound off.' : 'Sound on.');
}

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => { sound.click(); startScene(sceneIndex); });
$('btn-levels').addEventListener('click', openLevels);
$('btn-close-levels').addEventListener('click', () => { $('levels').hidden = true; });
$('btn-mute').addEventListener('click', toggleMute);
$('btn-loupe').addEventListener('click', () => {
  loupeToggled = !loupeToggled;
  $('btn-loupe').setAttribute('aria-pressed', String(loupeToggled));
  if (!loupeToggled) overlay.loupe = null;
  setMessage(loupeToggled ? 'Loupe on — move over a postcard to magnify it.' : 'Loupe off.');
});
$('btn-mode').addEventListener('click', () => {
  const next = hunt.mode === 'timed' ? 'zen' : 'timed';
  startScene(sceneIndex);
  hunt.mode = next;
  refreshHud();
  setMessage(next === 'timed'
    ? 'Timed mode: 4:00 on the clock, misses cost 5 seconds.'
    : 'Zen mode: no clock pressure, just the hunt.');
});
$('btn-next').addEventListener('click', () => { sound.click(); startScene(sceneIndex + 1); });
$('btn-again').addEventListener('click', () => { sound.click(); startScene(sceneIndex); });
$('btn-banner-levels').addEventListener('click', () => { $('banner').hidden = true; openLevels(); });

/* ---------- frame loop ---------- */

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  const wasOver = hunt.over;
  hunt.tick(dt);
  if (!wasOver && hunt.over && !hunt.won) {
    setMessage('Time is up!', true);
    showBanner();
  }
  refreshClock();
  overlay.draw(hunt, reducedMotion);
  requestAnimationFrame(frame);
}

/* ---------- deterministic screenshot states (?shot=…) ---------- */

function applyShotParams() {
  const params = new URLSearchParams(location.search);
  if (!params.has('shot')) return false;
  const scene = Number(params.get('scene') || '1') - 1;
  startScene(scene, false);
  if (params.get('mode') === 'timed') hunt.mode = 'timed';
  const foundCount = Number(params.get('found') || '0');
  hunt.scene.diffs.slice(0, foundCount).forEach((d) => hunt.found.add(d.id));
  hunt.score = Number(params.get('score') || '0');
  hunt.elapsed = Number(params.get('time') || '0');
  hunt.misses = Number(params.get('misses') || '0');
  hunt.hintsLeft = Number(params.get('hints') ?? '3');
  hunt.streak = foundCount;
  progress = { unlocked: SCENES.length, stars: { 0: 3, 1: 2, 2: 3, 3: 1 }, best: {} };

  overlay.frozenAt = 100000;
  for (const id of hunt.found) overlay.foundAt.set(id, overlay.frozenAt - 4000);
  const view = params.get('view');
  if (params.get('hint') === '1') {
    const open = hunt.scene.diffs.find((d) => !hunt.found.has(d.id));
    if (open) overlay.hintMark = { x: open.x, y: open.y, at: overlay.frozenAt - 300 };
  }
  if (params.get('loupe') === '1') {
    const target = hunt.scene.diffs[foundCount] || hunt.scene.diffs[0];
    overlay.loupe = { x: target.x + 60, y: target.y + 30, panel: 1 };
    loupeToggled = true;
    $('btn-loupe').setAttribute('aria-pressed', 'true');
  }
  if (params.get('cursor') === '1') {
    overlay.cursor = { x: 300, y: 176, panel: 1 };
  }
  if (view === 'levels') {
    openLevels();
  } else if (view === 'complete') {
    hunt.scene.diffs.forEach((d) => hunt.found.add(d.id));
    for (const id of hunt.found) overlay.foundAt.set(id, overlay.frozenAt - 4000);
    hunt.over = true;
    hunt.won = true;
    overlay.burstConfetti();
    overlay.confetti.forEach((piece) => { piece.at = overlay.frozenAt - 1150; });
    showBanner();
  }
  refreshHud();
  if (params.get('message')) setMessage(params.get('message'));
  overlay.draw(hunt, false);
  return true;
}

startScene(0, false);
applyShotParams();
requestAnimationFrame(frame);

// A small handle for automated smoke tests (and curious players in devtools).
window.__postcardPairs = {
  get hunt() { return hunt; },
  get sceneIndex() { return sceneIndex; },
  mark,
  startScene,
  useHint,
  state() {
    return {
      scene: hunt.scene.id,
      found: hunt.foundCount,
      remaining: hunt.remaining,
      total: hunt.total,
      score: hunt.score,
      misses: hunt.misses,
      over: hunt.over,
      won: hunt.won,
    };
  },
};
