// One-off, offline generator. Pass a directory of public, already imported
// WebP originals. The catalog and SHA-256 checks exclude unrelated files.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';

const source = process.argv[2];
if (!source) throw new Error('Provide the local directory of imported WebP files.');
const data = JSON.parse(gunzipSync(await readFile('scripts/data/catalog-20261215.json.gz')));
const required = new Set(data.products.flatMap(p => p.images.slice(1)));
const files = new Map();
for (const name of await readdir(source, { withFileTypes: true })) {
  if (!name.isFile() || !name.name.endsWith('.webp')) continue;
  const file = join(source, name.name);
  const hash = createHash('sha256').update(await readFile(file)).digest('hex');
  if (required.has(hash)) files.set(hash, file);
}
if (files.size !== required.size) throw new Error('Incomplete collection. No images generated.');
const target = 'public/miniaturas/96-v1';
await mkdir(target, { recursive: true });
const hashes = [...required].sort();
let bytes = 0;
for (const hash of hashes) {
  const input = await readFile(files.get(hash));
  if (createHash('sha256').update(input).digest('hex') !== hash) throw new Error('Source changed.');
  // Match the existing Next 14 WebP setting, including orientation and aspect.
  const image = await sharp(input).rotate().resize(96, undefined, { withoutEnlargement: true })
    .webp({ quality: 75 }).toBuffer();
  await writeFile(join(target, hash + '.webp'), image);
  bytes += image.length;
}
await writeFile('src/lib/gallery-preview-hashes.json', JSON.stringify(hashes, null, 2) + '\n');
console.log({ generated: hashes.length, bytes });
