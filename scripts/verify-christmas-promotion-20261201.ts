import Stripe from 'stripe';
import { createClient } from '@libsql/client';
import { ensureOrderDiscountCoupon } from '../src/lib/stripe-promotion';
import { buildCheckoutQuote } from '../src/lib/checkout';
import promotion from '../src/config/promotion.json';

async function main() {
  if (process.env.VERCEL_ENV !== 'production') return;
  const db=createClient({url:process.env.TURSO_DATABASE_URL!,authToken:process.env.TURSO_AUTH_TOKEN});
  const marker='20261201000000_verify_christmas_promotion';
  try {
    if ((await db.execute({sql:'SELECT name FROM _app_migrations WHERE name=?',args:[marker]})).rows.length) return;
    const stripe=new Stripe(process.env.STRIPE_SECRET_KEY!,{apiVersion:'2026-10-28.endive',maxNetworkRetries:2,timeout:12000});
    const products=[
      {id:'verification-a',slug:'verification-a',name:'Verificación Navidad A',price:100.01,currency:'EUR',shippingCost:0,active:true,stock:2,images:[{url:'/verification.jpg'}]},
      {id:'verification-b',slug:'verification-b',name:'Verificación Navidad B',price:0.09,currency:'EUR',shippingCost:4.95,active:true,stock:1,images:[{url:'/verification.jpg'}]},
    ];
    const quote=buildCheckoutQuote([{productId:products[0].id,quantity:2},{productId:products[1].id,quantity:1}],products,'ES',undefined,promotion.code);
    const coupon=`${promotion.stripeCouponPrefix}${quote.discountCents}`;
    await ensureOrderDiscountCoupon(stripe,coupon);
    const session=await stripe.checkout.sessions.create({
      mode:'payment', discounts:[{coupon}], automatic_tax:{enabled:false},adaptive_pricing:{enabled:false},
      line_items:quote.items.map(item=>({quantity:item.quantity,price_data:{currency:'eur',unit_amount:item.unitPriceCents,product_data:{name:item.name}}})),
      shipping_options:[{shipping_rate_data:{type:'fixed_amount',display_name:'Envío',fixed_amount:{amount:quote.shippingCents,currency:'eur'}}}],
      success_url:'https://monopatinmonkey.com',cancel_url:'https://monopatinmonkey.com',
      metadata:{integration:'monkey-promotion-verification',purpose:marker},
    },{idempotencyKey:marker});
    try {
      if(session.amount_total!==quote.totalCents || session.total_details?.amount_discount!==quote.discountCents || session.total_details?.amount_shipping!==quote.shippingCents) throw new Error('Stripe and checkout promotion totals do not match.');
      console.log('[christmas-promotion] Stripe verified:',{subtotalCents:quote.subtotalCents,discountCents:quote.discountCents,shippingCents:quote.shippingCents,totalCents:quote.totalCents});
    } finally { if(session.status==='open') await stripe.checkout.sessions.expire(session.id); }
    await db.execute({sql:'INSERT OR IGNORE INTO _app_migrations(name) VALUES(?)',args:[marker]});
  } finally {db.close();}
}
main().catch(error=>{console.error('[christmas-promotion] Verification failed:',error.message);process.exitCode=1;});
