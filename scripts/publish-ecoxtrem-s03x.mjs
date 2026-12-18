import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';

const marker = '20261218_ecoxtrem_s03x';
const product = {
  id: 'ecoxtrem_s03x_20261218',
  slug: 'scooter-electrico-con-asiento-ecoxtrem-s-03x',
  name: 'Scooter eléctrico con asiento Ecoxtrem S-03X',
  sku: 'S-03X', brand: 'Ecoxtrem', category: 'movilidad-reducida',
  price: 950, currency: 'EUR', stock: 5, active: 1, featured: 0,
  shippingCost: 35, shippingCountries: '["ES","FR","IT","PT"]', stripeLink: '',
  motorPower: 350, battery: '54,6 V · 13 Ah', range: 38, maxSpeed: 12, weight: 36, maxLoad: 120,
  shortDesc: 'Triciclo eléctrico plegable con cesta delantera, asiento acolchado y hasta 38 km de autonomía por carga.',
  description: [
    'El Ecoxtrem S-03X combina un asiento acolchado con una plataforma amplia para apoyar los pies. La cesta del manillar permite llevar la compra o un bolso sin ocupar las manos. Al guardarlo, el manillar se pliega sobre la plataforma.',
    'El motor ofrece 350 W de potencia nominal y alcanza picos de 500 W. La batería de 54,6 V y 13 Ah tarda entre 6 y 8 horas en recargarse. La autonomía indicada por el fabricante es de hasta 38 km y varía según la carga, el terreno y la velocidad.',
    'El chasis de acero al carbono en color negro se apoya en una rueda delantera de 12 pulgadas y dos traseras de 10 pulgadas. Incorpora freno de disco y pantalla LED. El conjunto pesa 36 kg y admite una carga máxima de 120 kg.',
  ].join('\n\n'),
};
const gallery = [
  ['https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/ecoxtrem-s03x/e84b6611a2a31ac6ed08adfb9a549b016a75c7fb5749bd3f3e38f3c2dc508719.jpg', 'Vista de tres cuartos con cesta delantera'],
  ['https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/ecoxtrem-s03x/2b45af2b9d56bd0345127af234cb1f759abdc7bbf619b5c0188b968e88110b33.jpg', 'Vista lateral del asiento y el manillar'],
  ['https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/ecoxtrem-s03x/0872c8bedeab513bf6b9ec0636d086c35113c0ceb5907fd897d901157c8a0352.jpg', 'Detalle de la rueda delantera y del freno de disco'],
  ['https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/ecoxtrem-s03x/31ea60d9a6e891b9b8233401b9550d647702165c31301245e73ad26ec3e7de32.jpg', 'Ruedas traseras y suspensión del asiento'],
  ['https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/ecoxtrem-s03x/b9eae35f3ee5ac581e93fb7452ff1d18b9c654e559338d9c95ca4f87ca233e1b.jpg', 'Scooter plegado para guardarlo'],
];

export async function publishScooter(db) {
  const { rows } = await db.execute({ sql: 'SELECT 1 FROM _app_migrations WHERE name=?', args: [marker] });
  if (rows.length) return 'already published';
  const category = await db.execute({ sql: 'SELECT 1 FROM Category WHERE slug=?', args: [product.category] });
  assert.equal(category.rows.length, 1, 'Missing mobility category');
  const possibleMatches = await db.execute(`SELECT sku,name,slug FROM Product
    WHERE lower(sku) LIKE '%03x%' OR lower(name) LIKE '%03x%' OR lower(slug) LIKE '%03x%'`);
  const model = /(?:^|[^a-z0-9])s[ _-]?03x(?:[^a-z0-9]|$)/i;
  assert(!possibleMatches.rows.some(row => [row.sku, row.name, row.slug].some(s => model.test(s))), 'S-03X already exists');
  const fields = Object.keys(product);
  await db.batch([
    {
      sql: 'INSERT INTO Product (' + fields.map(k => '"' + k + '"').join(',') + ',updatedAt) VALUES (' +
        fields.map(() => '?').join(',') + ',CURRENT_TIMESTAMP)',
      args: Object.values(product),
    },
    ...gallery.map(([url, label], index) => ({
      sql: 'INSERT INTO ProductImage (id,productId,url,alt,"order") VALUES (?,?,?,?,?)',
      args: [product.id + '-photo-' + index, product.id, url, 'Ecoxtrem S-03X · ' + label, index],
    })),
    { sql: 'INSERT INTO _app_migrations (name) VALUES (?)', args: [marker] },
  ], 'write');
  return 'published';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.env.VERCEL_ENV === 'production') {
  assert(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
  const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
  try { console.log('[ecoxtrem-s03x]', await publishScooter(db)); }
  finally { db.close(); }
}
