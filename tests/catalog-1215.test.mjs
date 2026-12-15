import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';
import { prepareCatalog, readCatalog, importCatalog } from '../scripts/import-impormotor-20261215.mjs';

test('prices round half up once per variant and unavailable stock stays zero', async () => {
  const data = await readCatalog();
  const prices = [35, 101, 200];
  const products = data.products.slice(0, 3).map((p, i) => ({
    ...p, priceCents: prices[i], orderable: i !== 1, quantity: [10, 5, -1][i],
  }));
  const rows = prepareCatalog({ ...data, products });
  assert.deepEqual(rows.map(p => [p.price, p.stock]), [[0.39, 5], [1.11, 0], [2.2, 0]]);
  assert.throws(() => prepareCatalog({ ...data, products: [...products, products[0]] }));
  assert.throws(() => prepareCatalog({ ...data, products: [{ ...products[0], images: [] }] }));
});

test('the full import skips existing drafts, rolls back failures and does not repeat', async () => {
  const db = createClient({ url: pathToFileURL(join(mkdtempSync(join(tmpdir(), 'catalog-test-')), 'test.db')).href });
  try {
    for (const migration of readdirSync('prisma/migrations').sort()) {
      const file = 'prisma/migrations/' + migration + '/migration.sql';
      if (existsSync(file)) await db.executeMultiple(readFileSync(file, 'utf8'));
    }
    const manifest = await readCatalog();
    const [existing] = manifest.products;
    await db.execute({ sql: `INSERT INTO Product (id,slug,name,description,shortDesc,price,stock,active,category,stripeLink,updatedAt)
      VALUES ('draft','draft',?,'Example','Example',71,4,0,'recambio','',CURRENT_TIMESTAMP)`, args: [existing.name.toLowerCase()] });
    await db.execute("CREATE TRIGGER fail_image BEFORE INSERT ON ProductImage BEGIN SELECT RAISE(ABORT, 'image error'); END");
    await assert.rejects(importCatalog(db, () => ({ ...manifest, products: manifest.products.slice(0, 3) })), /image error/);
    assert.equal((await db.execute('SELECT COUNT(*) AS n FROM Product')).rows[0].n, 1);
    await db.execute('DROP TRIGGER fail_image');
    const result = await importCatalog(db);
    assert.equal(result.skipped, 1);
    assert.equal(result.inserted, manifest.products.length - 1);
    assert.equal((await importCatalog(db)).status, 'already applied');
    const unchanged = (await db.execute("SELECT active,stock,price FROM Product WHERE id='draft'")).rows[0];
    assert.deepEqual([unchanged.active, unchanged.stock, unchanged.price], [0,4,71]);
    const stats = (await db.execute(`SELECT count(*) AS n, sum(p.stock=0) AS sold FROM Product p
      JOIN ProductImage i ON i.productId=p.id AND i."order"=0
      JOIN Category c ON c.slug=p.category LEFT JOIN Subcategory s ON s.categoryId=c.id AND s.slug=p.subcategory
      WHERE p.active=1 AND (p.subcategory IS NULL OR s.id IS NOT NULL)`)).rows[0];
    assert.equal(stats.n, result.inserted);
    assert.equal(stats.sold, result.soldOut);
    assert.ok(stats.sold > 0 && stats.sold < result.inserted);
  } finally { db.close(); }
});
