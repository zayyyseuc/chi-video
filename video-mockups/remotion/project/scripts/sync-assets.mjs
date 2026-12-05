import { copyFileSync, cpSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const publicDir = resolve(import.meta.dirname, '../public');
const remotionDir = resolve(import.meta.dirname, '../..');
const fontDir = resolve(remotionDir, '../src');

for (const collection of ['lin', 'venue']) {
  cpSync(join(remotionDir, 'characters', collection), join(publicDir, `chi-${collection}`), {
    recursive: true,
  });
}

const publicFonts = join(publicDir, 'fonts');
mkdirSync(publicFonts, { recursive: true });
for (const file of ['Geist-Variable.woff2', 'GeistMono-Variable.woff2', 'OFL-Geist.txt']) {
  copyFileSync(join(fontDir, file), join(publicFonts, file));
}

const publicFootage = join(publicDir, 'footage');
mkdirSync(publicFootage, { recursive: true });
const clips = [
  'ask', 'dDisplay', 'dKeyboard', 'dLang', 'dMyLin', 'dMyNone', 'mapM2',
  'myPlan', 'playful', 'program', 'route', 'route-alternates', 'welcome',
];
for (const clip of clips) {
  const file = `${clip}.mp4`;
  copyFileSync(join(remotionDir, 'footage', file), join(publicFootage, file));
}
