import test from 'node:test';
import assert from 'node:assert/strict';
import type Stripe from 'stripe';
import { ensureOrderDiscountCoupon } from '../src/lib/stripe-promotion';

const id='monkey_navidad_reyes_2026_5pct_eur_1001';
const good={id,amount_off:1001,currency:'eur',duration:'once',valid:true,percent_off:null};
test('Stripe receives the exact stored discount and coupon creation is idempotent',async()=>{
  let created: any; let options: any;
  const stripe={coupons:{retrieve:async()=>{throw {code:'resource_missing'};},create:async(params:any,opts:any)=>{created=params;options=opts;return good;}}} as unknown as Stripe;
  await ensureOrderDiscountCoupon(stripe,id);
  assert.equal(created.amount_off,1001);assert.equal(created.currency,'eur');assert.equal(created.duration,'once');
  assert.equal(options.idempotencyKey,`create-${id}`);
  for(const difference of [{amount_off:1000},{currency:'usd'},{valid:false},{percent_off:5},{applies_to:{products:['restricted']}}]) {
    await assert.rejects(ensureOrderDiscountCoupon({coupons:{retrieve:async()=>({...good,...difference})}} as unknown as Stripe,id));
  }
});
test('retries reuse coupons and old encrypted checkout requests keep their Black Friday coupon',async()=>{
  let reads=0;
  const stripe={coupons:{retrieve:async()=>{reads++;return good;}}} as unknown as Stripe;
  await ensureOrderDiscountCoupon(stripe,id);
  await ensureOrderDiscountCoupon(stripe,'monkey_black_friday_2026_12eur');
  assert.equal(reads,1);
  await assert.rejects(ensureOrderDiscountCoupon(stripe,'monkey_navidad_reyes_2026_5pct_eur_-1'));
});
