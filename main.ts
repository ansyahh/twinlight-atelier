// Twinlight Atelier — hand-in program.
//
// Copies the playable game and its screenshots from this repository into the
// output directory, then asks the kit's dossier builder to describe them.
// The grader runs this twice and expects identical bytes both times, so the
// copy walks directories in sorted order and writes nothing time-dependent.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

interface CopyReport {
  files: number;
  bytes: number;
}

function copyTree(fromDir: string, toDir: string, report: CopyReport): void {
  mkdirSync(toDir, { recursive: true });
  const names = readdirSync(fromDir).sort();
  for (const name of names) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    if (statSync(from).isDirectory()) {
      copyTree(from, to, report);
    } else {
      copyFileSync(from, to);
      report.files += 1;
      report.bytes += statSync(from).size;
    }
  }
}

function requireDir(path: string, what: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`Twinlight Atelier hand-in: missing ${what} at ${path}`);
  }
}

function handIn(): void {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  requireDir(gameDir, 'the game directory');
  requireDir(shotsDir, 'the screenshots directory');
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('Twinlight Atelier hand-in: game/index.html is missing');
  }

  mkdirSync(outputDir, { recursive: true });
  const report: CopyReport = { files: 0, bytes: 0 };
  copyTree(gameDir, join(outputDir, 'game'), report);
  copyTree(shotsDir, join(outputDir, 'screenshots'), report);

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(
    `Twinlight Atelier: handed in ${report.files} files (${report.bytes} bytes), ` +
      `dossier ${dossier.length} bytes -> ${outputDir}`,
  );
}

handIn();
