// Copies the footage, Lin, venue and font files this demo uses into public/ and src/data/.
import fs from 'node:fs'; import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '..'), R = path.resolve(ROOT, '..');
const cp = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
for (const c of ['playful', 'dDisplay']) { cp(`${R}/footage/${c}.mp4`, `${ROOT}/public/footage/${c}.mp4`); cp(`${R}/footage/${c}.json`, `${ROOT}/src/data/${c}.json`); }
for (const f of fs.readdirSync(`${R}/characters/lin/svg`)) cp(`${R}/characters/lin/svg/${f}`, `${ROOT}/public/lin/${f}`);
for (const f of fs.readdirSync(`${R}/characters/venue/svg`)) cp(`${R}/characters/venue/svg/${f}`, `${ROOT}/public/venue/${f}`);
cp(`${R}/../src/Geist-Variable.woff2`, `${ROOT}/public/fonts/Geist-Variable.woff2`);
console.log('assets synced');
