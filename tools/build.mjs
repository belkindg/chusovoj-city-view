import { readFile, writeFile } from 'node:fs/promises';
import { woodland, localPlanting } from './woodland.mjs';
import { forestExtension } from './forest_extend.mjs';
import { extendCorner } from './nw_extend.mjs';
import { extendWest } from './west_extend.mjs';
import { extendTerrain } from './ne_extend.mjs';
import { quarrySurface } from './quarry_surface.mjs';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
// optional overrides (parallel work in a copy): CHUSOVOY_SRC=dir with app.js etc., CHUSOVOY_OUT=output html (relative to root)
const SRC = process.env.CHUSOVOY_SRC || 'src', OUT = process.env.CHUSOVOY_OUT || 'Чусовой.html';
const read = path => readFile(new URL(path, root), 'utf8');
const [page, css, rawData, threeLicense, js] = await Promise.all([
  read(`${SRC}/index.html`),
  read(`${SRC}/styles.css`),
  read('.build/city.json'),
  read('node_modules/three/LICENSE'),
  build({
    absWorkingDir: decodeURIComponent(root.pathname).replace(/^\/([A-Za-z]:)/, '$1'),
    entryPoints: [`${SRC}/app.js`],
    bundle: true,
    write: false,
    format: 'iife',
    minify: true,
    charset: 'utf8',
    target: ['chrome110', 'firefox115', 'safari16.4'],
    legalComments: 'inline',
  }),
]);

// Move static tree clearance, grading and spatial grouping out of the browser.
const pack = await build({
  absWorkingDir: decodeURIComponent(root.pathname).replace(/^\/([A-Za-z]:)/, '$1'),
  stdin: {contents: `export {prepareCity} from './${SRC}/world.js'`, resolveDir: fileURLToPath(root)},
  bundle: true, write: false, platform: 'node', format: 'esm', minify:true,
});
const moduleURL='data:text/javascript;base64,'+Buffer.from(pack.outputFiles[0].contents).toString('base64');
const city=JSON.parse(rawData);
extendTerrain(city, JSON.parse(await read(`${SRC}/ne_landscape.json`)));
try {
  const {prepareCity}=await import(moduleURL);
  const corner=extendCorner(city,JSON.parse(await read(`${SRC}/nw_land.json`)),JSON.parse(await read(`${SRC}/nw_site.json`)));
  const edges=forestExtension(JSON.parse(await read(`${SRC}/forest_land.json`)),JSON.parse(await read(`${SRC}/forest_places.json`)));
  const restoreQuarryColors=quarrySurface(city.terrain,JSON.parse(await read(`${SRC}/quarry_relief.json`)));
  prepareCity(city,{corner,edges});
  for(const grove of JSON.parse(await read(`${SRC}/forest_cells.json`)))city.treeCells.push(grove);
  woodland(city,JSON.parse(await read(`${SRC}/woodland_land.json`)),
    JSON.parse(await read(`${SRC}/woodland_cells.json`)),JSON.parse(await read(`${SRC}/woodland_places.json`)));
  restoreQuarryColors();
  const rim=JSON.parse(await read(`${SRC}/woodland_rim.json`));
  for(const row of rim.cells)city.treeCells.push(row);
  city.woodline=rim.edges;
  const surveyed=JSON.parse(await read(`${SRC}/west_planting.json`));
  localPlanting(city,[surveyed]);
  localPlanting(city,await Promise.all(['arkhipovka','stantsionnaya','cemeteries','komm_entries','komm_shops',
    'suspension','french','city_allotments','quarry','kosmo','west_ant','west_kryazh'].map(async name=>JSON.parse(await read(`${SRC}/${name}_trees.json`)))));
  await extendWest(city,async name=>JSON.parse(await read(`${SRC}/west_${name}.json`)));
} catch(error) {
  // Node would otherwise print the entire embedded model in every stack frame.
  console.error(String(error.stack || error).replace(/data:text\/javascript;base64,[\w+/=]+/g,'world.js'));
  process.exit(1);
}
const data=JSON.stringify(city);
const escapeScript = code => code.replace(/<\/script/gi, '<\\/script');
const html = page.replace('/* STYLES */', () => css)
  .replace('CITY_DATA', () => data.replace(/</g, '\\u003c'))
  .replace('/* BUNDLE */', () => `/* Three.js\n${threeLicense}\n*/\n${escapeScript(js.outputFiles[0].text)}`);
await writeFile(new URL(OUT, root), html, 'utf8');
console.log(`${OUT} · ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MiB`);
