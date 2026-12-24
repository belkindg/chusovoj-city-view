import { inflateSync } from 'node:zlib';

// Patch grades first, so the 3D mesh, footpaths and collision queries see
// the same heights. Reapply local material after the regional survey and
// sample the identical vertices into the coarser map used at a distance.
export function quarrySurface(terrain, updates) {
  const tiles = updates.map(({id, size, step, min, edits}) => {
    const tile = terrain.patches.find(p => p.id === id);
    if (!tile || String(size) !== String(tile.size) || tile.step !== step ||
        String(min) !== String(tile.min)) throw Error('Mismatched quarry grid ' + id);
    const data = inflateSync(Buffer.from(edits,'base64'));
    const height = Buffer.from(tile.height,'base64');
    if (data.length%9 || height.length !== 2*size[0]*size[1]) throw Error('Invalid grid ' + id);
    for (let p=0; p<data.length; p+=9) {
      const k = data.readUInt32LE(p)*2, delta = data.readInt16LE(p+4);
      if (delta) height.writeInt16LE(height.readInt16LE(k)+delta,k);
    }
    tile.height = height.toString('base64');
    return {tile,data};
  });

  return () => {
    const base = Buffer.from(terrain.color,'base64');
    for (const {tile,data} of tiles) {
      const rgb = Buffer.from(tile.color,'base64'), nx = tile.size[0];
      const ratio = terrain.step/tile.step;
      const [i0,j0] = tile.min.map((v,a) => Math.round((v-terrain.min[a])/terrain.step));
      for (let p=0; p<data.length; p+=9) {
        const k = data.readUInt32LE(p), i = k%nx, j = Math.floor(k/nx);
        data.copy(rgb,3*k,p+6,p+9);
        if (!(i%ratio || j%ratio)) {
          const n = (j0 + j/ratio)*terrain.size[0] + i0 + i/ratio;
          data.copy(base,3*n,p+6,p+9);
        }
      }
      tile.color = rgb.toString('base64');
    }
    terrain.color = base.toString('base64');
  };
}
