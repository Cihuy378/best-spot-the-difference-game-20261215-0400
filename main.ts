// Postcard Pairs — hand-in program (Node 22+, standard library only).
//
// The game itself is plain static files under game/ (index.html, one
// stylesheet, and the ES modules in game/src/). This program's only job is
// delivery: copy game/ and screenshots/ next to the dossier the judge
// reads, building that dossier with the vendored make.fun library so the
// bytes match what the gate rebuilds.
//
// Run locally with:  MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader, /output is already there (a mount) — so this program
// creates directories and copies into them, and never deletes the root.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the sealed scorer enforces; passing them here means a local run
// refuses exactly what the gate would refuse (too many screenshots, an
// oversized game tree, and so on) instead of failing silently later.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Postcard Pairs handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) -> ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
