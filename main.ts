import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const caps = {
  text_max_bytes: 163840,
  screenshots: {
    max: 4,
    max_bytes: 262144,
  },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(source: string, output: string) {
  mkdirSync(output, { recursive: true });
  for (const directory of ['game', 'screenshots']) {
    const from = join(source, directory);
    const to = join(output, directory);
    if (from !== to) {
      rmSync(to, { recursive: true, force: true });
      cpSync(from, to, { recursive: true });
    }
  }
}

function main() {
  const source = dirname(fileURLToPath(import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
  const output = resolve(outputDir?.trim() ? outputDir : '/output');

  try {
    copyEntry(source, output);
    const dossier = buildDossier(output, caps);
    const dossierPath = join(output, 'dossier.json');
    rmSync(dossierPath, { force: true });
    writeFileSync(dossierPath, dossier);
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}

main();
