// Builds the review Showroom from core/, tools/, data/ and img/ into dist/showroom/ (index.html, inner.html, img/).
// showroom/inner.template.html holds the page; every @@path@@ is replaced by that file, unchanged.
// A *.template.js include is expanded too (the Showroom config is built from the data/ files).
//
// usage: node scripts/build-showroom.mjs [--check path/to/original/inner.html]
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist', 'showroom');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

function expand(text, depth = 0) {
  if (depth > 3) throw new Error('includes nested too deep');
  return text.replace(/@@([^@]+)@@/g, (_, p) => {
    const t = read(p);
    return p.endsWith('.template.js') ? expand(t, depth + 1) : t;
  });
}

const inner = expand(read('showroom/inner.template.html'));
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'inner.html'), inner, 'utf8');
writeFileSync(join(OUT, 'index.html'), read('showroom/index.html'), 'utf8');
cpSync(join(ROOT, 'img'), join(OUT, 'img'), { recursive: true });
console.log('built dist/showroom: inner.html', inner.length, 'chars');

const i = process.argv.indexOf('--check');
if (i > -1) {
  const original = readFileSync(process.argv[i + 1], 'utf8');
  if (original !== inner) {
    console.error('DIFFERENT from', process.argv[i + 1]);
    process.exit(1);
  }
  console.log('identical to', process.argv[i + 1]);
}
