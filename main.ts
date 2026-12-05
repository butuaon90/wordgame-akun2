// Ghost Trail hand-in: copy the game and its screenshots into the output
// directory, then write the dossier the house library builds from them.
// Runs on Node 22 with the standard library only, no install, no network.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function handIn() {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const name of ['game', 'screenshots']) {
    const target = join(OUTPUT_DIR, name);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(REPO_ROOT, name), target, { recursive: true, dereference: true });
  }
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  rmSync(dossierPath, { force: true });
  const dossier = buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(dossierPath, dossier);
  console.log(`Ghost Trail handed in: ${dossier.length} dossier bytes in ${OUTPUT_DIR}`);
}

handIn();
