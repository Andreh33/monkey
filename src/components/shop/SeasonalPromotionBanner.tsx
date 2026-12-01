"use client";
import { usePathname } from 'next/navigation';
import promotion from '@/config/promotion.json';
import { SeasonalPromotionRibbon } from './SeasonalPromotionRibbon';

export function SeasonalPromotionBanner() {
  const pathname = usePathname();
  if (!promotion.active || pathname.includes('/admin')) return null;
  return <aside aria-label="Navidad y Reyes" className="overflow-hidden bg-black"><SeasonalPromotionRibbon reverse /></aside>;
}
