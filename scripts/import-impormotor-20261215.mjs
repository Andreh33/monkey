import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';
import assert from 'node:assert/strict';

const marker = '20261215_im_catalog';
const host = 'https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/import-20261215/';
const normalize = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const columns = ['id','name','slug','sku','description','shortDesc','category','subcategory','brand','price',
  'stock','shippingCost','motorPower','maxSpeed','range','battery','weight','maxLoad'];

export async function readCatalog() {
  const data = await readFile(new URL('./data/catalog-20261215.json.gz', import.meta.url));
  return JSON.parse(gunzipSync(data).toString('utf8'));
}

export function prepareCatalog({ products, categories, subcategories }) {
  assert(products.length > 0);
  const keys = new Set(), names = new Set(), skus = new Set(), slugs = new Set();
  return products.map(p => {
    assert(/^\d+-\d+$/.test(p.key) && !keys.has(p.key));
    assert(/^IM-[A-Z0-9-]+$/.test(p.sku) && !skus.has(p.sku) && p.sku.endsWith('-' + p.key));
    assert(/^[a-z0-9-]+$/.test(p.slug) && !slugs.has(p.slug) && p.slug.endsWith('-im-' + p.key));
    assert(normalize(p.name) && !names.has(normalize(p.name)), 'Repeated product name');
    keys.add(p.key); names.add(normalize(p.name)); skus.add(p.sku); slugs.add(p.slug);
    assert(p.name.length <= 240 && p.description.length > 30 && p.shortDesc.length > 1 && p.shortDesc.length <= 160);
    assert(!/impor[\s.-]*motor|motos[\s.-]*(apollo|mh)|www\.|https?:\/\/|[<>@€]/i.test([p.name,p.brand,p.description,p.shortDesc].join(' ')));
    assert(/^[a-z0-9-]+$/.test(p.category) && categories[p.category] && p.category !== 'vehiculos');
    assert(p.subcategory === null || (/^[a-z0-9-]+$/.test(p.subcategory) && subcategories[p.subcategory]));
    assert(Number.isSafeInteger(p.priceCents) && p.priceCents > 0 && p.priceCents < 100000000);
    assert(Number.isInteger(p.quantity) && typeof p.orderable === 'boolean');
    assert(Number.isInteger(p.shippingCost) && p.shippingCost >= 5 && p.shippingCost <= 75);
    assert(p.images.length && p.images.every(sha => /^[0-9a-f]{64}$/.test(sha)) && p.images.length === new Set(p.images).size);
    const [product, variant] = p.key.split('-');
    const price = Math.floor((p.priceCents * 110 + 50) / 100) / 100;
    const stock = p.orderable ? Math.max(0, Math.min(5, p.quantity)) : 0;
    return { ...p, id: 'imp20261215_im' + product + '_v' + variant, price, stock };
  });
}

export async function importCatalog(db, load = readCatalog) {
  await db.execute('CREATE TABLE IF NOT EXISTS "_app_migrations" (name TEXT PRIMARY KEY, applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  const applied = await db.execute({ sql: 'SELECT 1 FROM "_app_migrations" WHERE name=?', args: [marker] });
  if (applied.rows.length) return { status: 'already applied' };
  const indexSql = await readFile(new URL('../prisma/migrations/20261215000000_active_product_cursor/migration.sql', import.meta.url), 'utf8');
  await db.execute(indexSql);
  const manifest = await load();
  const candidates = prepareCatalog(manifest);
  // Include hidden items in the duplicate check. Never overwrite an existing SKU or product.
  const existing = (await db.execute('SELECT id, name, sku, slug FROM Product')).rows;
  const ids = new Set(existing.map(p => p.id)), names = new Set(existing.map(p => normalize(p.name)));
  const skus = new Set(existing.map(p => p.sku)), slugs = new Set(existing.map(p => p.slug));
  const rows = candidates.filter(p => !ids.has(p.id) && !names.has(normalize(p.name)) && !skus.has(p.sku) && !slugs.has(p.slug));
  const groups = new Map(), subgroups = new Map();
  for (const { category: cat, subcategory: sub } of rows) {
    groups.set(cat, { sql: 'INSERT INTO Category (id,slug,name,"order",updatedAt) VALUES (?,?,?,100,CURRENT_TIMESTAMP) ON CONFLICT(slug) DO NOTHING',
      args: ['im-cat-' + cat, cat, manifest.categories[cat]] });
    if (sub) subgroups.set(cat + '/' + sub, {
      sql: 'INSERT INTO Subcategory (id,categoryId,slug,name,"order",updatedAt) SELECT ?,id,?,?,100,CURRENT_TIMESTAMP FROM Category WHERE slug=? ON CONFLICT(categoryId,slug) DO NOTHING',
      args: ['im-sub-' + cat + '-' + sub, sub, manifest.subcategories[sub], cat],
    });
  }
  // Staging keeps uploads small and invisible. A retry replaces only this migration's staging data.
  await db.execute('CREATE TABLE IF NOT EXISTS "_im_stage_20261215" (id TEXT PRIMARY KEY, doc TEXT NOT NULL)');
  await db.execute('DELETE FROM "_im_stage_20261215"');
  for (let i = 0; i < rows.length; i += 250) {
    const page = rows.slice(i, i + 250);
    const result = await db.execute({
      sql: "INSERT INTO _im_stage_20261215 (id,doc) SELECT json_extract(value,'$.id'), value FROM json_each(?)",
      args: [JSON.stringify(page)],
    });
    assert.equal(result.rowsAffected, page.length);
  }
  const expectedImages = rows.reduce((total, p) => total + p.images.length, 0);
  const staged = (await db.execute("SELECT COUNT(*) AS n, COALESCE(SUM(json_array_length(doc,'$.images')),0) AS pics FROM _im_stage_20261215")).rows[0];
  assert.equal(Number(staged.n), rows.length);
  assert.equal(Number(staged.pics), expectedImages);
  // Publish products, all gallery entries, and the marker in the same transaction.
  const results = await db.batch([
    ...groups.values(), ...subgroups.values(),
    `INSERT INTO Product (${columns.map(c => '"' + c + '"').join(',')},currency,stripeLink,shippingCountries,active,featured,updatedAt)
       SELECT ${columns.map(c => "json_extract(doc,'$." + c + "')").join(',')},'EUR','','["ES","FR","IT","PT"]',1,0,CURRENT_TIMESTAMP
       FROM _im_stage_20261215`,
    { sql: `INSERT INTO ProductImage (id,productId,url,alt,"order")
       SELECT s.id || '-img-' || j.key, s.id, ? || j.value || '.webp', json_extract(s.doc,'$.name'), j.key
       FROM _im_stage_20261215 AS s, json_each(s.doc,'$.images') AS j`, args: [host] },
    { sql: 'INSERT INTO "_app_migrations" (name) VALUES (?)', args: [marker] },
    'DROP TABLE "_im_stage_20261215"',
  ], 'write');
  assert.equal(results.at(-4).rowsAffected, rows.length);
  assert.equal(results.at(-3).rowsAffected, expectedImages);
  return { status: 'applied', inserted: rows.length, skipped: candidates.length - rows.length, images: expectedImages,
    soldOut: rows.filter(p => !p.stock).length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.env.VERCEL_ENV === 'production') {
    assert(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN, 'Production database is required');
    const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
    try { console.log('[catalog-1215]', JSON.stringify(await importCatalog(db))); }
    catch (e) { console.error('[catalog-1215]', e.code, e.message.slice(0, 180)); process.exitCode = 1; }
    finally { db.close(); }
  }
}
