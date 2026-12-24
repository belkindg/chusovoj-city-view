// node tools/andryukovo.mjs <directory of the three original family photographs>
import fs from 'node:fs/promises';
import path from 'node:path';
import {build} from 'esbuild';
const folder=path.resolve(process.argv[2]);
const inputs={SW:'IMG_20170903_123243.jpg',SE:'IMG_20170903_123401.jpg',OLD:'Голубцов ВЯ.jpg'};
let html=await fs.readFile('tools/andryukovo_view.html','utf8');
for(const [key,name]of Object.entries(inputs))html=html.replace('PHOTO_'+key,'data:image/jpeg;base64,'+(await fs.readFile(path.join(folder,name))).toString('base64'));
const b=await build({entryPoints:['tools/andryukovo_view.js'],bundle:true,legalComments:'inline',format:'iife',target:'chrome110',minify:true,write:false,charset:'utf8'});
html=html.replace('/* JS */',()=>b.outputFiles[0].text.replaceAll('</script','<\\/script'));
await fs.writeFile(path.join(folder,'Андрюково — макет дома.html'),html,'utf8');
console.log('Offline model:',html.length);
