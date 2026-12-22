// Download the prepared city data that npm run build needs. It is too large for Git,
// so it is attached to a release. Rebuild it from the sources with tools/prepare.py.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';

const url = 'https://github.com/belkindg/chusovoj-city-view/releases/download/v1.0.0/city-data.json.gz';
const sha256 = 'b846cadab49e479ca6aa308579420e61680e6bb2bf3df9ab91f08e3ec21bf1bb';
const folder = new URL('../.build/', import.meta.url), target = new URL('city.json', folder);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

const present = await readFile(target).catch(() => null);
if (present) {
  console.log(digest(present) === sha256 ? 'Данные города уже на месте' : 'Найден свой .build/city.json, оставляю его');
} else {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось скачать данные: ${response.status} ${url}`);
  const data = gunzipSync(Buffer.from(await response.arrayBuffer()));
  if (digest(data) !== sha256) throw new Error('Данные скачались с ошибкой, попробуйте ещё раз');
  await mkdir(folder, { recursive: true });
  const part = new URL('city.json.part', folder);
  await writeFile(part, data);
  await rename(part, target);
  console.log(`Данные города скачаны, ${(data.length / 1e6).toFixed(0)} МБ`);
}
