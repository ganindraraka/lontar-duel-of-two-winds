// LONTAR's hand-in program (Node 22, standard library only).
//
// The game itself is this repository's game/ folder: plain static files that a desktop browser
// opens offline, with no library and no network request. This program copies game/ and
// screenshots/ next to the folder the grader names (/output, or MAKEFUN_OUTPUT_DIR outside it)
// and writes /output/dossier.json with the kit's vendored make.fun library, which is the summary
// the judge reads: a contact sheet of the screenshots plus an outline of the game's source.
//
// Run it locally with a scratch output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, copied from reference/gate.json in the kit: the text cap shapes the dossier's
// bytes, and the rest are the limits the scorer itself refuses an entry over, so a local run stops
// where the grader would.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });

// game/ is the deliverable; screenshots/ is beside it. Both are copied whole, keeping the paths.
cpSync(join(repo, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(repo, 'screenshots'))) {
  cpSync(join(repo, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// dossier.json must be byte for byte what buildDossier writes from those two folders.
try {
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  if (process.env.MAKEFUN_QUIET !== '1') {
    process.stdout.write(`main.ts: wrote ${join(out, 'dossier.json')} (${Buffer.byteLength(dossier)} bytes)\n`);
  }
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  // buildDossier refuses an entry the scorer would refuse, and says what it met first.
  process.stderr.write(`main.ts: no dossier.json written, buildDossier refused this entry:\n  ${error.message}\n`);
  process.exitCode = 1;
}
