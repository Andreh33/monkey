import assert from 'node:assert/strict';
import test from 'node:test';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PrismaClient } from '@prisma/client';
import ts from 'typescript';
import { createCheckoutService } from '../src/lib/checkout-service';
import { isElectricMobilityProduct } from '../src/lib/electric-mobility';

const require = createRequire(import.meta.url);
Object.assign(globalThis, { AsyncLocalStorage });
const nextCache = require('next/cache');
const { staticGenerationAsyncStorage } = require('next/dist/client/components/static-generation-async-storage.external');

test('public reads reuse Next data cache; admin edits invalidate prices and checkout always reads live data', async () => {
  const dir = mkdtempSync(path.join(realpathSync(tmpdir()), 'monkey-cache-test-'));
  const url = 'file:' + path.join(dir, 'catalog.db').replaceAll('\\', '/');
  writeFileSync(path.join(dir, 'catalog.db'), '');
  copyFileSync('prisma/schema.prisma', path.join(dir, 'schema.prisma'));
  execFileSync(process.execPath, [require.resolve('prisma/build/index.js'), 'db', 'push', '--schema', path.join(dir, 'schema.prisma'), '--skip-generate'], { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe' });
  const db = new PrismaClient({ datasources: { db: { url } }, log: [{ emit: 'event', level: 'query' }] });
  let queries = 0;
  db.$on('query', () => queries++);
  // Exercise the real Next 14 unstable_cache/revalidateTag with an isolated storage backend.
  const entries = new Map<string, any>();
  const backend = {
    fetchCacheKey: async (key: string) => createHash('sha256').update(key).digest('hex'),
    get: async (key: string) => entries.has(key) ? { value: entries.get(key).value, isStale: false } : null,
    set: async (key: string, value: any, context: any) => { entries.set(key, { value, tags: context.tags }); },
    revalidateTag: async (tags: string[]) => { for (const [key, entry] of entries) if (entry.tags.some((tag: string) => tags.includes(tag))) entries.delete(key); },
  };
  const previous = (globalThis as any).__incrementalCache;
  (globalThis as any).__incrementalCache = backend;
  const modules = new Map<string, any>();
  function load(file: string): any {
    const resolved = path.resolve(file);
    if (modules.has(resolved)) return modules.get(resolved);
    const module = { exports: {} as any };
    modules.set(resolved, module.exports);
    const code = ts.transpileModule(readFileSync(resolved, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    new Function('require', 'module', 'exports', code)((name: string) => {
      if (name === '@/lib/prisma' || name === './prisma') return { prisma: db };
      if (name === 'next/cache') return nextCache;
      if (name === 'react') return { cache: (fn: any) => fn }; // independent render requests
      if (name === 'next-auth') return { getServerSession: async () => ({ user: { role: 'ADMIN' } }) };
      if (name === '@/lib/auth') return { authOptions: {} };
      const target = name.startsWith('@/') ? path.resolve('src', name.slice(2)) : name.startsWith('.') ? path.resolve(path.dirname(resolved), name) : null;
      return target && ['catalog', 'categories', 'catalog-cache', 'catalog-cache-policy'].includes(path.basename(target)) ? load(target + '.ts') : require(target ?? name);
    }, module, module.exports);
    modules.set(resolved, module.exports);
    return module.exports;
  }
  async function request<T>(fn: () => Promise<T> | T): Promise<T> {
    const store: any = { incrementalCache: backend, urlPathname: '/tienda', pagePath: '/tienda/page', isStaticGeneration: false, revalidatedTags: [] };
    const result = await staticGenerationAsyncStorage.run(store, fn);
    await backend.revalidateTag(store.revalidatedTags);
    return result;
  }
  try {
    const original = { id: 'p1', slug: 'pieza', name: 'Pieza', shortDesc: 'Resumen', description: 'Descripción', price: 20, stock: 5, category: 'recambio', brand: 'Marca', stripeLink: '', shippingCost: 5, shippingCountries: '["ES","FR","IT","PT"]', active: true, featured: false };
    await db.product.create({ data: { ...original, images: { create: [
      { url: '/pieza.jpg', alt: 'Una pieza', order: 0 },
      { url: '/detalle.jpg', order: 1 },
    ] } } });
    await db.category.create({ data: { name: 'Recambios', slug: 'recambio' } });
    const catalog = load('src/lib/catalog.ts');
    const categories = load('src/lib/categories.ts');
    await request(() => catalog.findPublicProduct('pieza'));
    const afterFirst = queries;
    const second: any = await request(() => catalog.findPublicProduct('pieza'));
    assert.equal(queries, afterFirst, 'a second request for the product must not hit SQL');
    assert.equal(second.updatedAt instanceof Date, true, 'cached dates preserve the product contract');
    assert.deepEqual(second.images, [{ url: '/pieza.jpg', alt: 'Una pieza' }, { url: '/detalle.jpg', alt: null }]);
    const listing: any = await request(() => catalog.loadCatalog({}, 'es'));
    assert.deepEqual(listing.products[0].images, [{ url: '/pieza.jpg' }]);
    const afterCatalog = queries;
    await request(() => catalog.loadCatalog({ utm_source: 'different-visitor' }, 'es'));
    assert.equal(queries, afterCatalog, 'tracking parameters must reuse the same catalog entries');
    const related: any = await request(() => catalog.relatedProductCards('other', 'recambio'));
    assert.deepEqual(related[0].images, second.images, 'hover and alt text are retained on related cards');
    await request(() => categories.getCategoryTree({ onlyWithActiveProducts: true }));
    const beforeAdmin = queries;
    await categories.getCategoryTree();
    assert.ok(queries > beforeAdmin, 'admin category reads remain live');

    await db.product.update({ where: { id: 'p1' }, data: { price: 25 } });
    assert.equal((await request(() => catalog.findPublicProduct('pieza')) as any).price, 20, 'fixture has genuinely warmed stale public data');
    const service = createCheckoutService({ db, gateway: { liveMode: false } as any, origin: 'https://shop.test', encryptionSecret: 'local-test-only' });
    const live = await service.quote({ items: [{ productId: 'p1', quantity: 2 }], country: 'FR', postalCode: '75001' });
    assert.equal(live.totalCents, 6000, 'checkout uses live price plus each unit shipping, even with stale public cache');

    const edit = load('src/app/api/productos/[id]/route.ts');
    const response: any = await request(() => edit.PATCH(new Request('https://shop.test/api/productos/p1', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...original, price: 30, images: [{ url: '/pieza.jpg' }] }) }), { params: { id: 'p1' } }));
    assert.equal(response.status, 200);
    assert.equal((await request(() => catalog.findPublicProduct('pieza')) as any).price, 30);
    assert.equal((await request(() => catalog.loadCatalog({}, 'es')) as any).products[0].price, 30);
    assert.equal((await service.quote({ items: [{ productId: 'p1', quantity: 2 }], country: 'FR', postalCode: '75001' })).totalCents, 7000);
    const category = await db.category.findFirstOrThrow();
    const editCategory = load('src/app/api/admin/categorias/[id]/route.ts');
    const categoryResponse: any = await request(() => editCategory.PATCH(new Request('https://shop.test/api/admin/categorias/' + category.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Recambios actualizados' }) }), { params: { id: category.id } }));
    assert.equal(categoryResponse.status, 200);
    assert.equal((await request(() => categories.getCategoryTree({ onlyWithActiveProducts: true })) as any[])[0].name, 'Recambios actualizados');
    await db.product.update({ where: { id: 'p1' }, data: { active: false } });
    await request(() => load('src/lib/catalog-cache.ts').revalidateCatalog());
    assert.equal(await request(() => catalog.findPublicProduct('pieza')), null, 'unpublished products disappear after invalidation');
    assert.equal((await request(() => categories.getCategoryTree({ onlyWithActiveProducts: true })) as any[]).length, 0);
    await db.category.create({ data: { name: 'Quads', slug: 'quads', order: 99 } });
    for (let i = 0; i < 55; i++) await db.product.create({ data: {
      ...original, id: `priority-${i}`, slug: `priority-${i}`, name: `Producto ${i}`,
      category: i < 26 ? 'quads' : 'recambio', price: i < 26 ? 300 - i : 64 - i,
      createdAt: new Date(i < 26 ? '2025-01-01' : '2026-01-01'),
    } });
    await request(() => load('src/lib/catalog-cache.ts').revalidateCatalog());
    const pages: any[] = [];
    for (const page of ['1', '2', '3']) pages.push(await request(() => catalog.loadCatalog({ page }, 'es')));
    const ids = pages.flatMap(p => p.products.map((product: any) => product.id));
    assert.equal(ids.length, 55);
    assert.equal(new Set(ids).size, 55, 'partition boundary must neither repeat nor omit products');
    assert.ok(ids.slice(0, 26).every(id => Number(id.split('-')[1]) < 26), 'older vehicles precede newer parts across pages');
    const listedPrices = pages.flatMap(page => page.products.map((p: any) => p.price));
    for (const group of [listedPrices.slice(0, 26), listedPrices.slice(26)]) {
      assert.deepEqual(group, [...group].sort((a, b) => a - b), 'prices ascend in each group across page boundaries');
    }
    assert.equal(pages[0].categories[0].slug, 'quads', 'public navigation prioritizes vehicles over the stored category order');
    const cheapest: any = await request(() => catalog.loadCatalog({ sort: 'price-asc' }, 'es'));
    assert.equal(cheapest.products[0].price, 10, 'explicit price sorting remains global');
    const parts: any = await request(() => catalog.loadCatalog({ cat: 'recambio' }, 'es'));
    assert.equal(parts.total, 29, 'category filters retain their own pagination');
    assert.deepEqual(parts.products.map((p: any) => p.price), listedPrices.slice(26, 50));

    await db.category.createMany({ data: [
      { name: 'Patinetes', slug: 'patinete' },
      { name: 'Movilidad reducida', slug: 'movilidad-reducida' },
    ] });
    for (let i = 0; i < 30; i++) await db.product.create({ data: {
      ...original, id: i === 29 ? 'cmr6k5gf5000tkx5v1n7syk91' : `electric-${i}`, slug: `electric-${i}`,
      name: `Eléctrico ${i}`, category: i < 26 ? 'patinete' : i < 28 ? 'movilidad-reducida' : i === 28 ? 'quads' : 'motos-matriculables',
      subcategory: i === 28 ? 'mini-quads-electricos' : null, price: 400, range: 80, brand: 'Electra',
      images: { create: { url: '/electric-test.jpg' } },
    } });
    for (const [id, category, subcategory, active] of [
      ['hidden-electric', 'patinete', null, false],
      ['petrol-electric-start', 'quads', 'mini-quads-gasolina', true],
      ['electric-part', 'recambio', 'mini-quads-electricos', true],
    ] as const) await db.product.create({ data: { ...original, id, slug: id, name: id, category, subcategory, active } });
    await request(() => load('src/lib/catalog-cache.ts').revalidateCatalog());
    const electricPages: any[] = [];
    for (const page of ['1', '2']) electricPages.push(await request(() => catalog.loadCatalog({ cat: 'movilidad-electrica', page }, 'es')));
    const electricIds = electricPages.flatMap(p => p.products.map((product: any) => product.id));
    assert.equal(electricPages[0].total, 30, 'collection includes only active electric vehicles, not parts or petrol with electric start');
    const sitemapMembers = (await db.product.findMany({ where: { active: true } })).filter(isElectricMobilityProduct);
    assert.equal(sitemapMembers.length, electricPages[0].total, 'sitemap and SQL collection membership agree');
    assert.equal(electricIds.length, 30);
    assert.equal(new Set(electricIds).size, 30, 'shared collection pagination never duplicates products');
    assert.equal(electricPages[0].categories[0].slug, 'movilidad-electrica');
    assert.equal((await request(() => catalog.loadCatalog({ cat: 'patinete' }, 'es')) as any).total, 26, 'original category retains its products');
    assert.equal((await request(() => catalog.loadCatalog({ cat: 'movilidad-reducida' }, 'es')) as any).total, 2);
    assert.equal((await request(() => catalog.loadCatalog({ cat: 'movilidad-electrica', q: 'petrol' }, 'es')) as any).total, 0, 'search cannot escape collection restrictions');
    assert.equal((await request(() => catalog.loadCatalog({ cat: 'movilidad-electrica', price: '500-1000' }, 'es')) as any).total, 0);
    assert.equal((await request(() => catalog.loadCatalog({ cat: 'movilidad-electrica', brand: 'Electra', range: '80' }, 'fr')) as any).total, 30);
    const afterCollection = queries;
    await request(() => catalog.loadCatalog({ cat: 'movilidad-electrica', page: '1' }, 'es'));
    assert.equal(queries, afterCollection, 'collection uses the public cache');
    assert.ok(!(await categories.getCategoryTree()).some((c: any) => c.slug === 'movilidad-electrica'), 'automatic collection does not replace primary categories in admin');
    const member: any = await request(() => catalog.findPublicProduct('electric-0'));
    assert.equal(member.category, 'patinete');
    assert.equal(member.id, 'electric-0');
    const sharedQuote = await service.quote({ items: [{ productId: member.id, quantity: 1 }], country: 'ES', postalCode: '43001' });
    assert.equal(sharedQuote.totalCents, 40500, 'checkout uses the same product and shipping regardless of discovery category');

    // A separate discovery path must not clone products, bypass active filters
    // or inherit the source category's subcategory constraint.
    for (const [id, category, name, description, active, stock] of [
      ['kid-1', 'patinete', 'Patinete infantil', '', true, 0],
      ['kid-2', 'bicicleta', 'Bici', 'Bicicleta para niños', true, 5],
      ['kid-3', 'recambio', 'Rueda infantil', '', true, 5],
      ['kid-4', 'drift', 'Drift', '', false, 5],
      ['kid-5', 'bicicleta', 'Mini plegable para adultos', '', true, 5],
      ['kid-6', 'patinete', 'Dualtron Mini', 'El pequeño de la familia, con ruedas pequeñas', true, 1],
      ['kid-7', 'bicicleta', 'Bicicleta eléctrica 500W Roan RFN Evo Racing 18" - Azul', '', true, 1],
    ] as const) {
      await db.product.create({ data: {
        ...original, id, slug: id, category, name, description, active, stock, subcategory: 'original',
      } });
    }
    await request(() => load('src/lib/catalog-cache.ts').revalidateCatalog());
    const kids = (sub = '', q = '') => request(() => catalog.loadCatalog({ cat: 'infantil', sub, q }, 'es')) as Promise<any>;
    const collection = await kids();
    assert.equal(collection.total, 3);
    assert.deepEqual(collection.category.subcategories.map((s: any) => s.slug), ['bicis', 'patinetes']);
    assert.equal((await kids('patinetes')).products[0].stock, 0);
    assert.deepEqual((await kids('bicis')).products.map((p: any) => p.id), ['kid-2', 'kid-7']);
    assert.equal((await kids('bicis', 'Patinete')).total, 0);
    assert.equal((await request(() => catalog.findPublicProduct('kid-1')) as any).category, 'patinete');
    assert.ok(!(await categories.getCategoryTree()).some((c: any) => c.slug === 'infantil'));
    await db.product.update({ where: { id: 'kid-2' }, data: { active: false } });
    await request(() => load('src/lib/catalog-cache.ts').revalidateCatalog());
    assert.equal((await kids()).total, 2);

    // One cached shortlist must cover both the leading and the remaining products.
    for (let i = 0; i < 6; i++) await db.product.create({ data: {
      ...original, id: 'rel-' + i, slug: 'rel-' + i, category: 'related', price: 10 - i,
      featured: i === 0, createdAt: new Date(2026, 0, i + 1), active: i !== 5,
    } });
    const recommendations = (id: string) => request(() => catalog.relatedProductCards(id, 'related')) as Promise<{ id: string; stock: number }[]>;
    const relatedIds = async (id: string) => (await recommendations(id)).map(p => p.id);
    const beforeRelated = entries.size;
    assert.deepEqual(await relatedIds('rel-0'), ['rel-4', 'rel-3', 'rel-2']);
    const firstRelated = queries;
    assert.deepEqual(await relatedIds('rel-4'), ['rel-3', 'rel-2', 'rel-0']);
    assert.deepEqual(await relatedIds('rel-1'), ['rel-4', 'rel-3', 'rel-0']);
    assert.equal(queries, firstRelated);
    assert.equal(entries.size, beforeRelated + 1);
    await db.product.updateMany({ where: { id: { in: ['rel-2', 'rel-3', 'rel-4'] } }, data: { active: false } });
    await db.product.update({ where: { id: 'rel-1' }, data: { stock: 0 } });
    await request(() => load('src/lib/catalog-cache.ts').revalidateCatalog());
    const sparse = await recommendations('rel-0');
    assert.equal(sparse.length, 3);
    assert.equal(new Set(sparse.map(p => p.id)).size, 3);
    assert.equal(sparse.find(p => p.id === 'rel-1')?.stock, 0);
    assert.deepEqual(sparse.filter(p => p.id.startsWith('rel-')).map(p => p.id), ['rel-1']);
  } finally {
    (globalThis as any).__incrementalCache = previous;
    await db.$disconnect();
  }
});
