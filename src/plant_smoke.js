import * as THREE from 'three';
import { boiler } from './civic.json';
import plantSite from './plant_site.json';
import smokeData from './plant_smoke.json';

const LIMIT = 288;
const WIND_X = 0.8, WIND_Z = -0.6, WIND_SPEED = 4.8;
const TILE = 128, COLUMNS = 4, ROWS = 2;
const { clamp, lerp, smoothstep } = THREE.MathUtils;

const PLUMES = {
  steam: { color: 0xffffff, opacity: 0.85, life: 24, count: 22, lift: 7.0, rise: 0.98, spread: 1.69 },
  cast: { color: 0xfdfdf8, opacity: 0.77, life: 17, count: 18, lift: 5.05, rise: 0.58, spread: 1.42 },
  // Two smaller plumes share the previous single vent's particle budget.
  millVent: { color: 0xf9faf5, opacity: 0.57, life: 15, count: 11, lift: 2.3, rise: 0.26, spread: 0.76 },
  vent: { color: 0xf9faf5, opacity: 0.66, life: 21, count: 20, lift: 2.5, rise: 0.24, spread: 1.12 },
  basin: { color: 0xe4e9e5, opacity: 0.36, life: 9, count: 13, lift: 1.25, rise: 0.14, spread: 0.92 },
  flue: { color: 0xc9cbc7, opacity: 0.47, life: 26, count: 22, lift: 3.55, rise: 0.51, spread: 1.3 },
  smoke: { color: 0xa49b8d, opacity: 0.44, life: 29, count: 23, lift: 3.05, rise: 0.52, spread: 1.23 },
  converter: { color: 0xa18470, opacity: 0.53, life: 22, count: 20, lift: 3.0, rise: 0.48, spread: 1.21 },
  chemical: { color: 0xe5eff6, opacity: 0.68, life: 46, count: 34, lift: 4.35, rise: 0.63, spread: 1.67 },
  bleeder: { color: 0xc5bab0, opacity: 0.62, life: 11, count: 14, lift: 5, rise: 0.55, spread: 1.24 },
  boilerSteam: { color: 0xeff4f6, opacity: 0.43, life: 14, count: 13, lift: 1.12, rise: 0.21, spread: 0.67 },
};

function hash(x, y, seed) {
  let bits = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed;
  bits = Math.imul(bits ^ (bits >>> 13), 1274126177);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}

function noise(x, y, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const sx = smoothstep(x - ix, 0, 1), sy = smoothstep(y - iy, 0, 1);
  const top = lerp(hash(ix, iy, seed), hash(ix + 1, iy, seed), sx);
  const bottom = lerp(hash(ix, iy + 1, seed), hash(ix + 1, iy + 1, seed), sx);
  return lerp(top, bottom, sy);
}

function puffTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = TILE * COLUMNS;
  canvas.height = TILE * ROWS;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(canvas.width, canvas.height);
  for (let tile = 0; tile < COLUMNS * ROWS; tile++) {
    const seed = 71693 * (tile + 1);
    const lobes = [[0, 0, 0.79]];
    for (let lobe = 0; lobe < 5; lobe++) {
      const angle = (lobe + hash(lobe, 21, seed)) * Math.PI * 0.4;
      const distance = 0.26 + hash(lobe, 93, seed) * 0.2;
      lobes.push([Math.cos(angle) * distance, Math.sin(angle) * distance, 0.36 + hash(lobe, 64, seed) * 0.36]);
    }
    for (let py = 0; py < TILE; py++) {
      for (let px = 0; px < TILE; px++) {
        const x = (px + 0.5) / TILE * 2 - 1, y = (py + 0.5) / TILE * 2 - 1;
        const broad = noise(x * 3, y * 3, seed);
        const detail = noise(x * 8, y * 8, seed + 401);
        const grain = noise(x * 17, y * 17, seed + 293);
        let body = Infinity;
        for (const [dx, dy, radius] of lobes) body = Math.min(body, Math.hypot(x - dx, y - dy) / radius);
        const edge = 1 - smoothstep(Math.max(Math.abs(x), Math.abs(y)), 0.80, 0.96);
        const density = 1 - smoothstep(body + 0.37 * (broad - 0.5) + 0.24 * (detail - 0.5), 0.18, 1.12);
        const index = ((Math.floor(tile / COLUMNS) * TILE + py) * canvas.width + (tile % COLUMNS) * TILE + px) * 4;
        const light = 0.47 + 0.27 * broad + 0.17 * detail + 0.09 * grain;
        image.data[index] = image.data[index + 1] = image.data[index + 2] = 255 * light;
        image.data[index + 3] = 255 * edge * density * (0.59 + 0.28 * broad + 0.13 * detail);
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

function puffMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { puffMap: { value: null } }]),
    fog: true,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec3 puffCenter;
      attribute vec4 puffShape, puffTone;
      varying vec2 vPuffUv;
      varying vec4 vPuffTone;
      varying float vPuffLight;
      #include <fog_pars_vertex>
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(puffCenter, 1.0);
        vec2 corner = position.xy * puffShape.xy;
        float cosine = cos(puffShape.z), sine = sin(puffShape.z);
        mvPosition.xy += mat2(cosine, sine, -sine, cosine) * corner;
        gl_Position = projectionMatrix * mvPosition;
        vec2 tile = vec2(mod(puffShape.w, ${COLUMNS}.0), floor(puffShape.w / ${COLUMNS}.0));
        vPuffUv = (tile + mix(vec2(0.012), vec2(0.988), uv)) / vec2(${COLUMNS}.0, ${ROWS}.0);
        vPuffTone = puffTone;
        vPuffLight = clamp(0.5 + position.y * 0.85 - position.x * 0.15, 0.0, 1.0);
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform sampler2D puffMap;
      varying vec2 vPuffUv;
      varying vec4 vPuffTone;
      varying float vPuffLight;
      #include <fog_pars_fragment>
      void main() {
        vec4 puff = texture2D(puffMap, vPuffUv);
        float opacity = puff.a * vPuffTone.a;
        if (opacity < 0.004) discard;
        float light = mix(0.47, 1.38, puff.r * 0.69 + vPuffLight * 0.31);
        gl_FragColor = vec4(vPuffTone.rgb * light, opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

export function plantSmoke(plant, ground, scene, additionalSources = []) {
  if (!plant) return () => {};
  const chimneys = new Map((plant.chimneys ?? []).map(chimney => [chimney.id, chimney]));
  const { center: [x, z], height, diameters: [, top] } = boiler.brickStack;
  const boilerStack = { x, z, height, top };
  chimneys.set('rts_1_brick', boilerStack);
  const puffs = [];
  let remaining = LIMIT;
  for (const [key, source] of [...smokeData.sources, ...additionalSources].entries()) {
    const style = PLUMES[source.type];
    const strength = clamp(source.intensity ?? 1, 0, 1);
    const original = chimneys.get(source.chimney);
    const override = plantSite.northSurvey?.chimneys?.[source.chimney];
    const chimney = original && override ? { ...original, ...override } : original;
    const position = chimney ? [chimney.x, chimney.z, chimney.height] : source.position;
    if (!style || !strength || !Array.isArray(position) || position.length !== 3 || !position.every(Number.isFinite)) continue;
    const [x, z, height] = position;
    const width = source.width ?? (chimney ? (chimney.top ?? height / 32) * 1.4 : 4);
    const color = new THREE.Color(style.color);
    const plume = { x, y: ground.heightAt(x, z) + height, z, width, style, strength, color, pulse: source.pulse };
    let count = Math.ceil(style.count * (0.55 + 0.45 * strength));
    // Local chimneys outside the metallurgical works have their own small plumes.
    if (chimney !== boilerStack && key < smokeData.sources.length) {
      count = Math.min(remaining, count);
      remaining -= count;
    }
    const phase = hash(key, 17, 779) * style.life;
    for (let puff = 0; puff < count; puff++) {
      const slot = puff + 0.23 + 0.54 * hash(puff, key, 73);
      puffs.push({
        plume, phase: phase + slot / count * style.life,
        tile: Math.floor(hash(puff, key, 173) * COLUMNS * ROWS),
        swirl: hash(puff, key, 631) * Math.PI * 2,
        roll: (hash(puff, key, 401) - 0.5) * Math.PI * 2,
        scale: 0.8 + 0.4 * hash(puff, key, 547),
        variation: 0.78 + 0.44 * hash(puff, key, 821),
      });
    }
  }
  if (!puffs.length) return () => {};

  const quad = new THREE.PlaneGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry().copy(quad);
  quad.dispose();
  function attribute(name, size) {
    const buffer = new THREE.InstancedBufferAttribute(new Float32Array(puffs.length * size), size);
    buffer.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute(name, buffer);
    return buffer;
  }
  const centers = attribute('puffCenter', 3), shapes = attribute('puffShape', 4), tones = attribute('puffTone', 4);
  geometry.instanceCount = 0;
  const material = puffMaterial();
  material.uniforms.puffMap.value = puffTexture();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'plant-smoke';
  mesh.frustumCulled = false;
  scene.add(mesh);

  const direction = new THREE.Vector3();
  const visible = [];
  let start;
  return (time, camera) => {
    start ??= time;
    const elapsed = time - start;
    const eye = camera.position;
    camera.getWorldDirection(direction);
    visible.length = 0;
    for (const puff of puffs) {
      const { plume } = puff, { style } = plume;
      const age = (elapsed + puff.phase) % style.life;
      if (plume.pulse) {
        const [period, duration, offset] = plume.pulse;
        if (THREE.MathUtils.euclideanModulo(elapsed - age + offset, period) >= duration) continue;
      }
      const progress = age / style.life;
      const volume = (plume.width + style.spread * (age + Math.sqrt(age) * 1.45)) * puff.scale;
      const rise = 1 - Math.exp(-age / 5);
      const drift = WIND_SPEED * (age - 3.6 * rise);
      const eddy = volume * 0.24 * Math.sin(puff.swirl + age * 0.31) * rise;
      puff.x = plume.x + drift * WIND_X - eddy * WIND_Z;
      puff.z = plume.z + drift * WIND_Z + eddy * WIND_X;
      puff.y = plume.y + style.lift * 5 * rise + style.rise * age + volume * (puff.variation - 1) * rise;
      const dx = puff.x - eye.x, dy = puff.y - eye.y, dz = puff.z - eye.z;
      puff.depth = dx * direction.x + dy * direction.y + dz * direction.z;
      if (puff.depth <= camera.near) continue;
      const near = smoothstep(dx * dx + dy * dy + dz * dz, 16, 100);
      const release = smoothstep(age, 0, 0.65) * (1 - smoothstep(progress, 0.39, 1));
      const breathing = 0.87 + 0.13 * Math.sin((elapsed - age) * 0.53 + plume.x);
      puff.opacity = style.opacity * plume.strength * puff.variation * release * near * breathing;
      if (puff.opacity < 0.005) continue;
      puff.width = volume * (1 + progress * 0.3);
      puff.height = volume * (1.1 - progress * 0.21);
      puff.angle = puff.roll + age * 0.047 * puff.variation;
      visible.push(puff);
    }
    visible.sort((left, right) => right.depth - left.depth);
    for (const [index, puff] of visible.entries()) {
      const { r: red, g: green, b: blue } = puff.plume.color;
      centers.setXYZ(index, puff.x, puff.y, puff.z);
      shapes.setXYZW(index, puff.width, puff.height, puff.angle, puff.tile);
      tones.setXYZW(index, red, green, blue, puff.opacity);
    }
    geometry.instanceCount = visible.length;
    centers.needsUpdate = shapes.needsUpdate = tones.needsUpdate = true;
  };
}
