import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { minifySync } from 'vite';

const files = [
  'card.css', 'portrait.jpg',
  'apple-touch-icon-120.png', 'apple-touch-icon-152.png', 'apple-touch-icon-167.png',
  'apple-touch-icon.png', 'icon-512.png', 'icon-192.png', 'manifest.webmanifest'
];
const scripts = ['qrcode.js', 'card.js'];
const bundle = 'card.min.js';

function minifyScript(file, source) {
  const { code, errors } = minifySync(file, source, {
    module: false,
    compress: { target: 'es2020' },
    codegen: { legalComments: 'inline' }
  });
  if (errors.length) throw new Error(`Could not minify ${file}: ${errors.map(error => error.message).join('\n')}`);
  return code;
}

const html = readFileSync('index.html', 'utf8');
const scriptTags = scripts.map(file => `<script defer src="${file}"></script>`).join('\n');
if (!html.includes(scriptTags)) throw new Error('Could not find the page scripts in index.html');

const assets = new Map(files.map(file => [file, readFileSync(file)]));
assets.set('index.html', html.replace(scriptTags, `<script defer src="${bundle}"></script>`));
const source = scripts.map(file => readFileSync(file, 'utf8')).join('\n;\n');
assets.set(bundle, minifyScript(bundle, source));

const worker = readFileSync('sw.js', 'utf8');
const hash = createHash('sha256').update(worker);
for (const [file, data] of assets) hash.update(file).update(data);

// Refresh the offline cache whenever a deployed asset changes.
const version = hash.digest('hex').slice(0, 16);
const deployedWorker = minifyScript('sw.js', worker
  .replace(/^const cacheName = .*$/m, `const cacheName = prefix + '${version}';`)
  .replace(/^const files = .*$/m, `const files = ${JSON.stringify([...assets.keys()])};`));

mkdirSync('docs', { recursive: true });
for (const [file, data] of assets) writeFileSync('docs/' + file, data);
writeFileSync('docs/sw.js', deployedWorker);
writeFileSync('docs/.nojekyll', '');
for (const file of scripts) rmSync('docs/' + file, { force: true });
