"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Gift, X } from 'lucide-react';
import { SeasonalPromotionRibbon } from './SeasonalPromotionRibbon';
import { ChristmasOrnaments } from './ChristmasOrnaments';

const dismissalKey = 'monkey-navidad-reyes-2026-popup-dismissed';

export function SeasonalPromotionPopup() {
  const [visible, setVisible] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle');

  useEffect(() => {
    try { setVisible(sessionStorage.getItem(dismissalKey) !== '1'); }
    catch { setVisible(true); }
  }, []);

  function dismiss() {
    setVisible(false);
    try { sessionStorage.setItem(dismissalKey, '1'); } catch { /* Closing still works without storage. */ }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText('monkeymotion');
      setCopyStatus('copied');
    } catch { setCopyStatus('manual'); }
  }

  if (!visible) return null;

  return (
    <aside data-seasonal-promotion-popup="" aria-label="Oferta Navidad y Reyes" className="fixed left-1/2 top-1/2 z-40 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[344px] lg:max-w-[760px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overflow-x-hidden rounded-2xl border-2 border-[#cba65b]/70 bg-[#05261e]/[0.72] text-[#fff8e9] shadow-[0_20px_80px_rgba(0,0,0,0.65),inset_0_0_50px_rgba(231,189,101,0.06)] backdrop-blur-xl">
      <ChristmasOrnaments />
      <button type="button" onClick={dismiss} aria-label="Cerrar oferta Navidad y Reyes" className="absolute right-2 top-2 z-10 lg:right-4 lg:top-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#e7bd65]/50 bg-[#05261e] text-[#fff1bd] hover:bg-[#154b38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><X size={20}/></button>
      <div className="relative px-5 pb-3 pt-[102px] lg:px-10 lg:pb-5 lg:pt-[136px]">
        <p className="text-[11px] lg:text-base font-bold tracking-[0.18em] text-[#efd18b]">NAVIDAD Y REYES</p>
        <p className="mt-3 font-display text-[34px] lg:text-[60px] leading-[1.05] tracking-wide">Adelanta tus regalos de Navidad y Reyes.</p>
        <div className="mt-4 flex items-center gap-3 lg:mt-5 lg:gap-4">
          <Gift aria-hidden="true" className="h-9 w-9 shrink-0 text-[#efd18b] lg:h-12 lg:w-12" strokeWidth={1.4} />
          <p className="text-sm lg:text-2xl font-bold"><span className="text-[36px] leading-none lg:text-[48px] text-[#efd18b]">−5 %</span> de descuento</p>
        </div>
        <p className="mt-2 text-[13px] lg:text-lg leading-relaxed">En pedidos superiores a 200 € en productos. Gastos de envío excluidos del mínimo y del descuento. Aplica el código al pagar.</p>
        <button type="button" onClick={copyCode} className="mt-4 min-h-11 w-full rounded-md border border-[#efc97b]/60 bg-gradient-to-br from-[#ed2438] to-[#a90820] px-3 py-3 text-[13px] lg:text-xl lg:min-h-16 lg:mt-6 font-bold text-white shadow-[0_6px_20px_rgba(120,0,20,0.3)] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#efd18b]">{copyStatus === 'copied' ? 'Código copiado ✓' : 'Copiar código: monkeymotion'}</button>
        <p role="status" className="sr-only">{copyStatus === 'copied' ? 'Código monkeymotion copiado.' : ''}</p>
        {copyStatus === 'manual' && <p className="mt-1 select-text text-xs">Copia este código: <strong>monkeymotion</strong></p>}
        <Link href="/tienda" onClick={dismiss} className="mt-1 flex min-h-11 items-center justify-center text-xs lg:text-base font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">Ver ofertas</Link>
      </div>
      <div aria-hidden="true" className="pointer-events-none relative h-12 overflow-hidden sm:h-16">
        <div className="absolute -left-4 -right-4 top-2 -rotate-6 sm:top-3"><SeasonalPromotionRibbon /></div>
        <div className="absolute -left-4 -right-4 top-4 rotate-6 sm:top-6"><SeasonalPromotionRibbon reverse /></div>
      </div>
    </aside>
  );
}
