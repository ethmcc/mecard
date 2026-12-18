import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const files = [
  'index.html', 'card.css', 'card.js', 'qrcode.js', 'portrait.jpg',
  'apple-touch-icon-120.png', 'apple-touch-icon-152.png', 'apple-touch-icon-167.png',
  'apple-touch-icon.png', 'icon-512.png', 'icon-192.png', 'manifest.webmanifest'
];
const worker = readFileSync('sw.js', 'utf8');
const hash = createHash('sha256').update(worker);
mkdirSync('dist', { recursive: true });
for (const file of files) {
  const data = readFileSync(file);
  hash.update(file).update(data);
  writeFileSync('dist/' + file, data);
}

// Refresh the offline cache whenever a deployed asset changes.
const version = hash.digest('hex').slice(0, 16);
writeFileSync('dist/sw.js', worker
  .replace(/^const cacheName = .*$/m, `const cacheName = prefix + '${version}';`)
  .replace(/^const files = .*$/m, `const files = ${JSON.stringify(files)};`));
writeFileSync('dist/.nojekyll', '');
