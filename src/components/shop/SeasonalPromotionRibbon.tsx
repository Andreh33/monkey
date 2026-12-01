"use client";
import { usePathname } from 'next/navigation';

export function SeasonalPromotionRibbon({ reverse = false }: { reverse?: boolean }) {
  const locale = usePathname().split('/')[1];
  const label = ({ fr: 'NOËL ET LES ROIS · −5 %', it: 'NATALE ED EPIFANIA · −5 %', pt: 'NATAL E REIS · −5 %' } as Record<string, string>)[locale] ?? 'NAVIDAD Y REYES · −5 %';
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden border-y border-[#e7bd65]/45 py-1 text-[#fff4d6] sm:py-1.5 ${reverse ? 'bg-[#083f30]' : 'bg-[#a51028]'}`}>
      <div className="flex w-max items-center whitespace-nowrap font-display text-xs leading-none tracking-widest animate-marquee motion-reduce:[animation-duration:70s] sm:text-lg" style={{ animationDirection: reverse ? 'reverse' : 'normal' }}>
        {[0, 1].map(copy => (
          <div key={copy} className="flex min-w-[100vw] shrink-0 items-center justify-between gap-5 pr-5">
            {Array.from({ length: 16 }, (_, index) => (
              <span key={index} className="flex shrink-0 items-center gap-5">
                {label} <span className="text-[#efd18b]">✧</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
