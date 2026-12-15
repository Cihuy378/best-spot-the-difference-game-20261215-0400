// engine.js — the hunt itself: found sets, score, streaks, misses, hints,
// the clock, and which postcards the player has unlocked. No drawing here;
// main.js asks this module what happened and paints the answer.

export const TIMED_SECONDS = 240;
export const MAX_MISSES = 5;
export const HINTS_PER_SCENE = 3;

export class Hunt {
  constructor(scene) {
    this.scene = scene;
    this.found = new Set();
    this.misses = 0;
    this.hintsLeft = HINTS_PER_SCENE;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.elapsed = 0;
    this.mode = 'zen';           // 'zen' counts up, 'timed' counts down
    this.paused = false;
    this.over = false;
    this.won = false;
  }

  get total() { return this.scene.diffs.length; }
  get foundCount() { return this.found.size; }
  get remaining() { return this.total - this.found.size; }
  get complete() { return this.remaining === 0; }

  clockSeconds() {
    if (this.mode === 'timed') return Math.max(0, TIMED_SECONDS - this.elapsed);
    return this.elapsed;
  }

  tick(seconds) {
    if (this.paused || this.over) return;
    this.elapsed += seconds;
    if (this.mode === 'timed' && this.elapsed >= TIMED_SECONDS && !this.complete) {
      this.over = true;
      this.won = false;
    }
  }

  // Try to mark a point (panel coordinates). Returns a result object:
  // { kind: 'found'|'already'|'miss'|'ignored', diff?, points? }
  mark(x, y) {
    if (this.paused || this.over) return { kind: 'ignored' };
    let nearest = null;
    let nearestDist = Infinity;
    for (const d of this.scene.diffs) {
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= d.r && dist < nearestDist) {
        nearest = d;
        nearestDist = dist;
      }
    }
    if (!nearest) {
      this.misses += 1;
      this.streak = 0;
      this.score = Math.max(0, this.score - 25);
      if (this.mode === 'timed') this.elapsed += 5;   // wrong clicks cost time
      if (this.misses >= MAX_MISSES && this.mode === 'timed') {
        this.over = true;
        this.won = false;
      }
      return { kind: 'miss', x, y };
    }
    if (this.found.has(nearest.id)) return { kind: 'already', diff: nearest };
    this.found.add(nearest.id);
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const precision = Math.round(60 * (1 - nearestDist / nearest.r));
    const streakBonus = Math.min(90, (this.streak - 1) * 15);
    const points = 100 + precision + streakBonus;
    this.score += points;
    if (this.complete) {
      this.over = true;
      this.won = true;
      const timeBonus = this.mode === 'timed'
        ? Math.round(this.clockSeconds()) * 2
        : Math.max(0, 300 - Math.round(this.elapsed));
      this.score += timeBonus;
      return { kind: 'found', diff: nearest, points, timeBonus, finished: true };
    }
    return { kind: 'found', diff: nearest, points };
  }

  // Spend a hint: returns an unfound difference to pulse, or null.
  useHint() {
    if (this.paused || this.over || this.hintsLeft <= 0) return null;
    const open = this.scene.diffs.filter((d) => !this.found.has(d.id));
    if (!open.length) return null;
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - 40);
    this.streak = 0;
    return open[Math.floor(Math.random() * open.length)];
  }

  stars() {
    if (!this.won) return 0;
    let stars = 1;
    if (this.misses <= 3) stars += 1;
    if (this.misses <= 1 && this.hintsLeft >= 2) stars += 1;
    return stars;
  }
}

/* ---------- progress that survives a reload ---------- */

const SAVE_KEY = 'postcard-pairs-progress-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.unlocked === 'number') return parsed;
    }
  } catch (err) { /* private mode etc. — progress just won't persist */ }
  return { unlocked: 1, stars: {}, best: {} };
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch (err) { /* see loadProgress */ }
}

export function recordWin(progress, sceneIndex, stars, score, sceneCount) {
  const prevStars = progress.stars[sceneIndex] || 0;
  progress.stars[sceneIndex] = Math.max(prevStars, stars);
  progress.best[sceneIndex] = Math.max(progress.best[sceneIndex] || 0, score);
  progress.unlocked = Math.min(sceneCount, Math.max(progress.unlocked, sceneIndex + 2));
  saveProgress(progress);
}
