import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCheckoutQuote, checkoutQuoteSchema } from '../src/lib/checkout';

const product = {id:'p',slug:'p',name:'Product',price:200.01,currency:'EUR',shippingCost:50,active:true,stock:5,images:[{url:'/p.jpg'}]};
test('monkeymotion subtracts 5 percent above 200 euros of products, without discounting shipping',()=>{
  const q=buildCheckoutQuote([{productId:'p',quantity:1}],[product],'ES',undefined,' MONKEYMOTION ');
  assert.equal(q.subtotalCents,20001);assert.equal(q.shippingCents,5000);
  assert.equal(q.discountCents,1000);assert.equal(q.promoCode,'monkeymotion');assert.equal(q.totalCents,24001);
  const multiple=buildCheckoutQuote([{productId:'p',quantity:3}],[{...product,price:100}],'ES',undefined,'monkeymotion');
  assert.equal(multiple.discountCents,1500);assert.equal(multiple.totalCents,43500);
});
test('rounds the 5 percent discount once over all products and quantities, in every destination',()=>{
  for (const country of ['ES','FR','IT','PT'] as const) {
    const products = [
      {...product,price:100.01,shippingCost:4.95,shippingCountries:'["ES","FR","IT","PT"]'},
      {...product,id:'p2',price:0.09,shippingCost:5,shippingCountries:'["ES","FR","IT","PT"]'},
    ];
    const quote=buildCheckoutQuote([{productId:'p',quantity:2},{productId:'p2',quantity:1}],products,country,undefined,'monkeymotion');
    assert.equal(quote.subtotalCents,20011);
    assert.equal(quote.discountCents,1001);
    assert.equal(quote.shippingCents,1490);
    assert.equal(quote.totalCents,20500);
  }
});
test('threshold is strictly above 200 before shipping; invalid codes cannot change the amount',()=>{
  for(const price of [199.99,200]) assert.throws(()=>buildCheckoutQuote([{productId:'p',quantity:1}],[{...product,price}],'ES',undefined,'monkeymotion'),(e:any)=>e.code==='PROMO_MINIMUM');
  assert.throws(()=>buildCheckoutQuote([{productId:'p',quantity:1}],[product],'ES',undefined,'fake'),(e:any)=>e.code==='INVALID_PROMO_CODE');
  assert.equal(buildCheckoutQuote([{productId:'p',quantity:1}],[product],'ES').totalCents,25001);
  assert.equal(checkoutQuoteSchema.safeParse({items:[{productId:'p',quantity:1}],country:'ES',promoCode:'monkeymotion'}).success,true);
  assert.equal(checkoutQuoteSchema.safeParse({items:[{productId:'p',quantity:1}],country:'ES',discountCents:5000}).success,false);
});
