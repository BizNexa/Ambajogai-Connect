import { readFile, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';

const read = name => readFile(new URL(name, import.meta.url), 'utf8');
const imageNames = ['hero', 'offers', 'market', 'properties', 'events', 'jobs', 'news'];

function encodeImage(buffer) {
  return 'data:image/jpeg;base64,' + buffer.toString('base64');
}

const [template, css, app, ...photos] = await Promise.all([
  read('index.html'),
  read('styles.css'),
  read('app.js'),
  ...imageNames.map(name => readFile(new URL('assets/gold-' + name + '.jpg', import.meta.url)))
]);

const images = Object.fromEntries(imageNames.map((name, index) => [name, encodeImage(photos[index])]));
const { hero, ...listingImages } = images;
const standaloneScript = app.replace(
  "const imageForCategory = id => 'assets/gold-' + id + '.jpg';",
  'const listingImageSources = ' + JSON.stringify(listingImages) + ';\n' +
  'const imageForCategory = id => listingImageSources[id];'
);
if (standaloneScript === app) throw new Error('Listing photos were not embedded');
new Script(standaloneScript);

const html = template
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + css + '\n</style>')
  .replace('<script type="module" src="app.js"></script>', '')
  .replace('assets/gold-hero.jpg', hero)
  .replace('</body>', () => '<script>\n' + standaloneScript + '\n</script>\n</body>');
if (/(src|href)="(?:assets\/|styles\.css|app\.js)/.test(html)) {
  throw new Error('Preview has an external project file reference');
}

const output = new URL('../Ambajogai-Connect-Black-and-Gold.html', import.meta.url);
await writeFile(output, html);
console.log(fileURLToPath(output));
