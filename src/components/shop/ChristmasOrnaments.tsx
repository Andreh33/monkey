import { useId } from 'react';

export function ChristmasOrnaments() {
  const id = useId();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 overflow-hidden lg:h-32">
      <svg viewBox="0 0 240 130" className="absolute -left-3 -top-3 w-[190px] lg:w-[280px]" fill="none">
        <defs>
          <radialGradient id={`${id}-red`} cx="0.3" cy="0.25" r="0.8">
            <stop stopColor="#ff6c5e" /><stop offset="0.3" stopColor="#e32231" /><stop offset="1" stopColor="#800815" />
          </radialGradient>
          <radialGradient id={`${id}-gold`} cx="0.3" cy="0.2" r="0.9">
            <stop stopColor="#fff1bb" /><stop offset="0.45" stopColor="#e7bd65" /><stop offset="1" stopColor="#916321" />
          </radialGradient>
        </defs>
        <path d="M0 9Q85 12 224 54M27 8L78 62M66 20L122 70M110 32L161 72" stroke="#436a43" strokeWidth="3" />
        {Array.from({length: 12}, (_, i) => <g key={i} stroke={i % 2 ? '#6d9460' : '#2d6349'} strokeWidth="2" strokeLinecap="round">
          <path d={`M${18+i*16} ${12+i*3}l-9 -17m9 17l-15 9m15 -9l-3 -20m3 20l-7 17`} />
        </g>)}
        <path d="M77 28V68M158 44V86" stroke="#e7bd65" strokeWidth="1.3" />
        <rect x="70" y="66" width="14" height="8" rx="2" fill="#d5ac58" />
        <circle cx="77" cy="94" r="24" fill={`url(#${id}-red)`} />
        <path d="M57 93Q77 111 97 93" stroke="#f9d992" strokeWidth="1.5" opacity="0.8" />
        <ellipse cx="68" cy="82" rx="5" ry="8" fill="white" opacity="0.22" transform="rotate(35 68 82)" />
        <rect x="153" y="83" width="10" height="6" rx="1" fill="#d5ac58" />
        <circle cx="158" cy="103" r="17" fill={`url(#${id}-gold)`} />
        <path d="M158 92v22m-11-11h22m-19-8 16 16m0-16-16 16" stroke="#fff4ce" opacity="0.65" />
      </svg>
      <svg viewBox="0 0 180 130" className="absolute right-8 top-0 w-[125px] lg:right-16 lg:w-[180px]" fill="none">
        <path d="M90 0v34M143 0v70M32 0v20" stroke="#e7bd65" strokeOpacity="0.6" />
        <path d="m90 32 6 19 20 1-16 12 5 20-15-12-17 12 6-20-16-12 20-1Z" fill="#e7bd65" />
        <path d="m90 32 0 40-17 12 6-20-16-12 20-1Z" fill="#fff1bd" fillOpacity="0.4" />
        <path d="m143 69 3 10 11 1-9 7 3 10-8-6-9 6 3-10-9-7 11-1Z" fill="#e7bd65" />
        <path d="M32 20v16m-8-8h16m-14-6 12 12m0-12-12 12" stroke="#fff1bd" strokeWidth="1.5" />
        <circle cx="113" cy="106" r="2" fill="#fff1bd" /><circle cx="42" cy="75" r="1.5" fill="#fff1bd" />
      </svg>
    </div>
  );
}
