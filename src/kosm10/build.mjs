import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const here=n=>new URL(n,import.meta.url), data=n=>here('../../.build/kosm10/'+n);
const pics=JSON.parse(await readFile(data('photos.json'),'utf-8'));
for(const p of pics) p.src='data:image/jpeg;base64,'+(await readFile(data(p.file))).toString('base64');
const bundle=await build({entryPoints:[fileURLToPath(here('app.js'))],bundle:true,minify:true,write:false,format:'iife',charset:'utf8',target:'chrome110'});
const license=await readFile(here('../../node_modules/three/LICENSE'),'utf-8');
const html=(await readFile(here('index.html'),'utf-8'))
.replace('/*photos*/',()=>JSON.stringify(pics).replaceAll('<','\\u003c'))
.replace('/*code*/',()=>'/* Three.js\n'+license+'\n*/\n'+bundle.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script'));
await writeFile(data('view.html'),html);console.log(Math.round(Buffer.byteLength(html)/1024),'KiB');