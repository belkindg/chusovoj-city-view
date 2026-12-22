// Build-time hooks only. Reuse the map's own model generators without changing the HTML.
import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
const out=process.argv[2]||'.build/dec19-desktop';
await mkdir(out,{recursive:true});
const inject={
  'app.js':s=> 'import {dump} from "../desktop/dump.js";\n'+s.replace(
    '  let lastTime = performance.now();',
    '  await dump({world,data,player,directory,addresses,buildings,drawMap,gardenViews,gardenPose}); window.complete=true; return;\n  let lastTime=performance.now();'
  ).replace("  console.error(error);","  window.exportError=String(error.stack||error);console.error(error);"),
  'world.js':s=> s.replace('const renderer = cityRenderer(canvas);','const renderer = {shadowMap:{},setDrawingBufferSize(){},render(){}};')
    .replace('scene.add(terrainMesh(data.terrain, crossings.terrain,season));','')
    .replace('    plantLabelOverrides:',`    exportScene: {scene,ground:crossings.terrain,districtGround,plotColours,decode,skyDome,water,
      plants:PLANT_COLORS,trunks:TRUNKS,plantParts,workshops,collision,labels,bridges,levelCrossings:crossings.city,
      movePark:t=>{
        for(const period of ['1980','1990']) {
          updateMunicipal.selectPark(period);updateMunicipal.move(t,916,3450);
        }
      },
      async prepareCourtyard(){
        const courtyard=await district.prepare();
        // A native map already has a distance filter. Keep only the full
        // two-section model, never the simple envelope across its openings.
        scene.remove(district.far);
        courtyard.visible=true;
        return courtyard.name;
      },
      initialize(){
        takman.update(-2032,-6865,9); updateMunicipal.move(6,916,3450);
        updateBridges(823,470,10); updateGreenhouses(-3325,-1200);
        updateTransmission(100,-1200);
        garden.build();garden.root.visible=true;
        if(garden.farTrees)garden.farTrees.visible=false;
      },
    },
    plantLabelOverrides:`)
    .replace('  const collision = boxGrid();','  const collision = boxGrid();collision.rings=[]; const put=collision.insert;collision.insert=r=>{collision.rings.push(r);put(r)};')
    .replace('  return (x, z, altitude) => {',`  window.jobs.push(function* fences(){ for (const tile of tiles.values()) yield fenceTile(tile.records,ground,material); });
  return (x, z, altitude) => {`),
  'ermak.js':s=>s.replace('swings.push(t=>mesh.rotation.x=', 'mesh.userData.cycle=tau/speed;swings.push(t=>mesh.rotation.x='),
  'plant_smoke.js':s=>s.replace('  const quad = new THREE.PlaneGeometry(1, 1);',
      '  window.citySteam={puffs,WIND_X,WIND_Z,WIND_SPEED};const quad = new THREE.PlaneGeometry(1, 1);'),
  'architecture.js':s=>s.replace('  return {add,update,stage};',`  window.jobs.push(function* houses(){
    for(const cell of cells.values()) {
      const next=start(cell,false);while(!next()){}
      scene.remove(cell.close);cell.close.visible=true;
      yield cell.close; cell.close=null;
    }
  });
  return {add,update,stage};`),
  'old_district.js':s=>s.replace('  return {add,finish,update};',`  window.jobs.push(function* yards(){
    for(const cell of near.values()){
      const b=new Triangles(),letters=new Triangles();
      for(const draw of cell.draw)draw(b,letters);
      const group=new THREE.Group();
      flush(group,{b,letters},'Дворы');cell.draw=[];yield group;
    }
  });
  return {add,finish,update};`),
  'plant_halls.js':s=>s.replace('  const cells = new Map(), size = 144, range = 350;',`  const cells = new Map(), size = 144, range = 350;
  window.jobs.push(function* halls(){
    for(const cell of cells.values()) {
      if(cell.mesh || !cell.draw.length)continue;
      const batch=new Triangles();
      for(const draw of cell.draw)draw(batch);
      cell.draw=[]; if(!batch.position.length)continue;
      const mesh=batch.mesh(material);mesh.name=name;mesh.castShadow=castShadow;
      if(scene.name.includes('благоустройства'))mesh.userData.phase=4;
      // Deferred cells are yielded outside of the scene graph. Inherit the
      // same epoch as their owner, just as visit() does for mounted meshes.
      for(let owner=scene;owner;owner=owner.parent){
        if(owner.userData.era && owner.userData.phase){
          mesh.userData.phase=owner.userData.phase;
          break;
        }
      }
      yield mesh;
    }
  });`),
  'greenhouses.js':s=>s.replace('const visible = (x - cell.x) ** 2 + (z - cell.z) ** 2 <= range ** 2;', 'const visible=true;'),
  'power_lines.js':s=>s.replace('  for(const c of cells.values())build(c,null);',
    '  for(const c of cells.values())build(c,null); window.extraPower=()=>{for(const c of cells.values())if(!c.mesh)build(c,new Triangles());};'),
  'plant_site.js':s=>s.replace('      const detail = [...cells.values()].filter(section => section.jobs.length);',
    `      const detail = [...cells.values()].filter(section => section.jobs.length);
      (window.siteDetail??=[]).push(()=>{
        for(const section of detail)if(!section.mesh){
          const batch=new Triangles();
          for(const job of section.jobs)append(batch,job,DETAIL_LIMIT-count(batch));
          section.mesh=attach(batch,'detail',section.key);
        }
      });`),
  'plant_inside.js':s=>s.replace('    select(id) { studio=',`    *exportRooms(){ for(const h of areas)yield {mesh:workshop(h,Triangles),id:h.id,studio:separate.has(h.id),x:h.x,z:h.z,base:h.base}; },
    select(id) { studio=`),
  'east_landmarks.js':s=>s.replace('g.add(skinBatch.mesh(mat));','g.userData.phase=({semya:8,lenta:16,"2025":32})[key]||0;g.add(skinBatch.mesh(mat));'),
  'takman.js':s=>s.replace('    show=(x,z)=>{','    parts.summer.userData.phase=128;parts.winter.userData.phase=64;parts.roof.userData.snow=1;parts.paving.userData.snow=2;show=(x,z)=>{'),
};
const changes=new Set();
const pack=await build({entryPoints:['src/app.js'],write:false,bundle:true,format:'iife',target:'chrome110',charset:'utf8',
  plugins:[{name:'extract',setup(b){
    b.onLoad({filter:/\.js$/},async args=>{
      const filename=path.basename(args.path);
      if(!(filename in inject)||path.dirname(args.path)!==path.resolve('src'))return;
      const src=await readFile(args.path,'utf8');
      const code=inject[filename](src);
      if(code===src)throw Error('Exporter hook is stale for '+filename);
      changes.add(filename);
      return {contents:code,loader:'js'};
    });
  }}]});
for(const k of Object.keys(inject))if(!changes.has(k))throw Error('Inactive '+k);
const html=await readFile(process.env.CHUSOVOY_OUT || 'Чусовой.html','utf8');
const app=html.lastIndexOf('<script>');
if(app<html.indexOf('id="city-data"'))throw Error('Missing packed city');
await writeFile(path.join(out,'scene.html'),html.slice(0,app)+'<script>window.jobs=[];'+pack.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></body></html>');
