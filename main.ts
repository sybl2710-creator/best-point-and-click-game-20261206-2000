// main.ts - Entry point for The Lantern Keeper of Pasar Senja
import { buildDossier } from './vendor/makefun-game.ts';
import { mkdirSync, cpSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

try {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(__dirname, 'game'), join(outputDir, 'game'), { recursive: true });
  cpSync(join(__dirname, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000
  });

  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('Dossier successfully written to', join(outputDir, 'dossier.json'));
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
