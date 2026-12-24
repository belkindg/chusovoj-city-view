import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { roadFinishes } from './newtown_streets_surface.js';
import { newtownStreets } from './newtown_streets.js';

const colors = {
  lane:0x908e88, cobble:0xb1a99e, slab:0xb3b0a7, chippings:0xc8baa2,
  earth:0xb5a080, tracks:0xa18e74, shoulder:0xbaa98d,
  asphalt: 0x636767, yard: 0x7a7a73, gravel: 0xa69e8a, trail: 0xb9ab90,
  walk: 0xa5a399, pavers: 0xc0b9a9, curb: 0xc9c5b9, paint: 0xece5cd, yellow: 0xeaca67,
};

import { oldStreetHeight } from './old_courtyards.js';
import { atCut, fitTop } from './old_banks.js';

export function pavingMeshes(tiles, ground, scene, { Triangles, decode, texture, grain }) {
  if (!tiles?.length) return;
  const grit = texture((ctx, size) => grain(ctx, size, 236, 34, 170));
  const blocks = texture((ctx, size) => {
    const rows = 10;
    const columns = 6;
    const w = size / columns;
    const h = size / rows;
    ctx.fillStyle = '#a09c94';
    ctx.fillRect(0, 0, size, size);
    for (let j = 0; j < rows; j++) {
      for (let i = -1; i < columns; i++) {
        const offset = (j % 2) * 0.5;
        const shade = 219 + ((7 * i + 13 * j + 64) % 22);
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade - 2})`;
        ctx.fillRect((i + offset) * w + 0.49, j * h + 0.51, w - 0.95, h - 0.96);
      }
    }
  });
  const town = newtownStreets(scene, ground.heightAt, Triangles, texture);
  // The stone carriageway is flush with the road, with small irregular
  // blocks instead of the raised rectangular tiles used on pavements.
  const stone=texture((ctx,n)=>{
    let seed=4251;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const w=n/13,h=n/17;
    ctx.fillStyle='#8d8679';ctx.fillRect(0,0,n,n);
    for(let r=0;r<17;r++){
      const offset=(r%2)*w*.46;
      for(let i=0;i<13;i++){
        const x=w*i+offset,y=r*h,cut=3+random()*5,shade=172+Math.floor(random()*62);
        for(const xx of x+w>n?[x,x-n]:[x]){
          ctx.beginPath();
          ctx.moveTo(xx+cut,y+1);ctx.lineTo(xx+w-3,y+2);ctx.lineTo(xx+w-1,y+h*.56);
          ctx.lineTo(xx+w-5,y+h-2);ctx.lineTo(xx+3,y+h-1);ctx.lineTo(xx+1,y+cut);ctx.closePath();
          ctx.fillStyle='rgb('+shade+','+(shade-1)+','+(shade-4)+')';ctx.fill();
          ctx.strokeStyle='#514d4540';ctx.lineWidth=1.4;ctx.stroke();
          ctx.fillStyle='#fff8e852';ctx.fillRect(xx+cut,y+2,w-cut-6,1.4);
        }
      }
    }
    const img=ctx.getImageData(0,0,n,n),p=img.data;
    for(let i=0;i<p.length;i+=4){
      const dust=(random()-.5)*43;
      p[i]+=dust;p[i+1]+=dust;p[i+2]+=dust;
    }
    ctx.putImageData(img,0,0);
  },512);
  const road=roadFinishes(texture);
  const local={
    lane:[road.street,10.9],chippings:[road.loose,4.7],earth:[road.loose,5.4],
    tracks:[road.loose,5.4],shoulder:[road.loose,4.7],slab:[road.street,8.6],
    cobble:[new THREE.MeshLambertMaterial({map:stone,vertexColors:true,side:THREE.DoubleSide}),2.64]
  };
  const materials = new Map(), cells = new Map(), details=[];
  for (const [kind, lift, encoded] of tiles) {
    if (!materials.has(kind)) {
      if(local[kind])materials.set(kind,local[kind][0]);
      else {
      const map = kind === 'pavers' ? blocks : ['paint', 'yellow', 'curb'].includes(kind) ? null : grit;
      materials.set(kind, new THREE.MeshLambertMaterial({ vertexColors: true, map, side: THREE.DoubleSide }));
      }
    }
    const tint = new THREE.Color(colors[kind]);
    const planar = encoded instanceof Float32Array ? encoded : new Float32Array(decode(encoded).buffer);
    if(!planar.length) continue;
    const fine=kind==='paint'||kind==='yellow'||kind==='curb';
    const district=town.select(kind,planar,lift);
    const verge=kind==='curb'||kind==='walk'||kind==='pavers';
    const level=district?.level ?? (verge
      ? (x,z)=>ground.heightAt(x,z)+oldStreetHeight(x,z,lift)
      : (x,z)=>ground.heightAt(x,z)+lift);
    const key=Math.floor(planar[0]/420)+':'+Math.floor(planar[1]/420)+':'+(district?.material.id ?? local[kind]?.[0].id ?? (fine?'detail':kind==='pavers'?'blocks':'surface'));
    if(!cells.has(key)) cells.set(key,{parts:[],mat:district?.material ?? materials.get(kind),fine});
    cells.get(key).parts.push({kind,lift,planar,district,tint,level,fine,split:encoded instanceof Float32Array});
  }
  function fill(surface,{kind,lift,planar,district,tint,level,fine,split}){
    const raised = ['pavers', 'walk', 'trail', 'curb'].includes(kind);
    const outline = raised ? new Map() : null;
    const tileSize = local[kind]?.[1] ?? (kind === 'pavers' ? 2.0 : 2.6);
    // The local aprons change grade inside the original road triangles.
    // Bisect long edges in those blocks so the pavement follows the new ground.
    function addTriangle(triangle,limitSq){
      if(limitSq){
        let edge=-1,longest=limitSq;
        for(let j=0;j<3;j++){
          const a=triangle[j],b=triangle[(j+1)%3];
          const d=(a[0]-b[0])**2+(a[2]-b[2])**2;
          if(d>longest){longest=d;edge=j;}
        }
        if(edge!==-1){
          const a=triangle[edge],b=triangle[(edge+1)%3],c=triangle[(edge+2)%3];
          const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5;
          const mid=[x,level(x,z),z];
          addTriangle([a,mid,c],limitSq);
          addTriangle([mid,b,c],limitSq);
          return;
        }
      }
      if(district) district.top(surface,triangle);
      else surface.face(...triangle, tint, triangle.map(([x, , z]) => [x / tileSize, z / tileSize]));
      if (outline) {
        for (let j = 0; j < 3; j++) {
          const a = triangle[j], b = triangle[(j + 1) % 3];
          const keys = [a, b].map(([x, , z]) => `${Math.round(x * 1000)},${Math.round(z * 1000)}`);
          const key = keys.sort().join(':');
          if (outline.has(key)) outline.delete(key);
          else outline.set(key, [a, b]);
        }
      }
    }
    const spot=(x,z)=>[x,level(x,z),z];
    const draw=(a,b,c)=>addTriangle([a,b,c],0);
    for (let i = 0; i < planar.length; i += 6) {
      const triangle = [i, i + 2, i + 4].map(j => {
        const x = planar[j], z = planar[j + 1];
        return [x, level(x,z), z];
      });
      const [a, b, c] = triangle;
      const cross = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
      if (Math.abs(cross) < 0.000001) continue;
      if (cross > 0) [triangle[1], triangle[2]] = [triangle[2], triangle[1]];
      const [x,,z]=a;
      const refine=split || ground.onTerrace?.(x,z) || x>340&&x<992&&z>2195&&z<3310 ||
        x>78&&x<185&&z>2798&&z<2937 || x>1800&&x<2120&&z>95&&z<355;
      // Very short transitions on the access lane between the canopy
      // and the river. A single long face cuts through the bank here.
      const lane=x> -1300&&x< -1271&&z> -2194&&z< -2072;
      if(atCut(x,z)||atCut(b[0],b[2])||atCut(c[0],c[2])){
        fitTop(...triangle,1.75**2,spot,draw,fine?.008:.014);
      }else addTriangle(triangle, lane ? 0.36**2 : refine ? 1.75**2 : 0);
    }
    if (outline) {
      const edgeTint = tint.clone().multiplyScalar(kind === 'curb' ? 0.86 : 0.75);
      for (const [a, b] of outline.values()) {
        if(district) district.edge(surface,a,b);
        else surface.quad(a, b, [b[0], b[1] - lift - 0.032, b[2]], [a[0], a[1] - lift - 0.032, a[2]], edgeTint);
      }
    }
  }
  // Tessellate a single cell at a time. The transient JS coordinate, colour
  // and UV arrays dwarf the original packed tiles and the final GPU buffers.
  // Collect all carriageway heights before generating the street edges.
  const meshes=[];
  for(const {parts,mat,fine} of cells.values()) {
    const surface=new Triangles();
    for(const part of parts)fill(surface,part);
    parts.length=0;
    if(!surface.position.length)continue;
    const mesh=surface.mesh(mat);
    meshes.push(mesh);
    if(fine) {
      mesh.geometry.computeBoundingSphere();
      details.push(mesh);
    }
  }
  cells.clear();
  town.finish();
  for(const mesh of meshes)scene.add(mesh);
  return (x,z)=>{
    for(const mesh of details) {
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible=(center.x-x)**2+(center.z-z)**2<(radius+1000)**2;
    }
  };
}

function lampPrototype(kind) {
  const ornaments = [];
  const ornate = kind === 'lantern';
  const steel = ornate ? 0x343833 : 0x656b64;
  const glass = ornate ? 0xe3dbc0 : 0xece4d1;
  function add(geometry, tone, x, y, z = 0) {
    const source = geometry.index ? geometry.toNonIndexed() : geometry;
    if (source !== geometry) geometry.dispose();
    const tint = new THREE.Color(tone);
    source.translate(x, y, z);
    const attr = new Float32Array(source.attributes.position.count * 3);
    for (let i = 0; i < attr.length; i += 3) tint.toArray(attr, i);
    source.setAttribute('color', new THREE.BufferAttribute(attr, 3));
    ornaments.push(source);
  }
  function post(top, bottom, length, center, tone = steel, x = 0) {
    add(new THREE.CylinderGeometry(top, bottom, length, 8), tone, x, center);
  }
  function arm(points, radius) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)));
    add(new THREE.TubeGeometry(curve, 10, radius, 5), steel, 0, 0);
  }
  if (ornate) {
    post(0.13, 0.22, 0.29, 0.13);
    post(0.071, 0.116, 0.78, 0.65);
    post(0.047, 0.073, 3.48, 2.76);
    post(0.073, 0.084, 0.11, 4.50);
    add(new THREE.SphereGeometry(0.105, 8, 5), steel, 0, 4.68);
    for (const side of [-1, 1]) {
      arm([[0, 4.14], [0.32 * side, 4.47], [0.72 * side, 4.50], [1.04 * side, 4.36], [1.12 * side, 4.12]], 0.035);
      post(0.19, 0.12, 0.14, 4.045, steel, 1.12 * side);
      post(0.126, 0.143, 0.23, 3.86, glass, 1.12 * side);
      post(0.15, 0.09, 0.075, 3.70, steel, 1.12 * side);
    }
  } else {
    post(0.103, 0.16, 0.34, 0.15, 0x8b8d83);
    post(0.064, 0.119, 5.64, 2.87);
    arm([[0, 5.54], [0.42, 5.92], [0.92, 6.12], [1.35, 6.10]], 0.048);
    add(new THREE.BoxGeometry(0.49, 0.105, 0.22), steel, 1.46, 6.092);
    add(new THREE.BoxGeometry(0.39, 0.029, 0.16), glass, 1.47, 6.036);
  }
  const geometry = mergeGeometries(ornaments);
  for (const ornament of ornaments) ornament.dispose();
  return geometry;
}

export function streetLamps(records, ground, scene) {
  if (!records?.length) return;
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const sections=[];
  for (const kind of ['lantern', 'pole']) {
    const geometry = lampPrototype(kind);
    const selected = records.filter(record => record[3] === kind);
    if (!selected.length) continue;
    const zones = new Map();
    for (const record of selected) {
      const tile = `${Math.floor(record[0] / 185)},${Math.floor(record[1] / 185)}`;
      if (!zones.has(tile)) zones.set(tile, []);
      zones.get(tile).push(record);
    }
    for (const lamps of zones.values()) {
      const mesh = new THREE.InstancedMesh(geometry, material, lamps.length);
      for (const [index, [x, z, angle]] of lamps.entries()) {
        const matrix = new THREE.Matrix4().makeRotationY(angle);
        matrix.setPosition(x, ground.heightAt(x, z) + 0.075, z);
        mesh.setMatrixAt(index, matrix);
      }
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      sections.push(mesh);
      scene.add(mesh);
    }
  }
  return (x,z)=>{
    for(const mesh of sections) {
      const {center,radius}=mesh.boundingSphere;
      mesh.visible=(center.x-x)**2+(center.z-z)**2<(radius+950)**2;
    }
  };
}

