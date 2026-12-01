import type Stripe from 'stripe';
import promotion from '../config/promotion.json';

// Freeze the rounded product discount in EUR so Stripe and the stored order agree
// exactly, including mixed quantities. Shipping remains a separate, full-price rate.
export async function ensureOrderDiscountCoupon(stripe: Stripe, id: string) {
  if (!id.startsWith(promotion.stripeCouponPrefix)) return; // Existing checkout requests keep their original coupon.
  const suffix = id.slice(promotion.stripeCouponPrefix.length);
  const amount = Number(suffix);
  if (!/^[1-9]\d*$/.test(suffix) || !Number.isSafeInteger(amount) || amount > 99999999) throw new Error('Invalid order discount.');
  let coupon: Stripe.Coupon;
  try { coupon = await stripe.coupons.retrieve(id); }
  catch (error) {
    if ((error as { code?: string }).code !== 'resource_missing') throw error;
    coupon = await stripe.coupons.create({
      id, name: 'Navidad y Reyes · 5 % · monkeymotion', amount_off: amount,
      currency: 'eur', duration: 'once', metadata: { campaign: 'navidad-reyes-2026', percent: '5' },
    }, { idempotencyKey: `create-${id}` });
  }
  if (!coupon.valid || coupon.amount_off !== amount || coupon.currency !== 'eur' ||
      coupon.percent_off != null || coupon.duration !== 'once' || coupon.applies_to?.products?.length) {
    throw new Error('Stripe coupon does not match the stored order discount.');
  }
}
