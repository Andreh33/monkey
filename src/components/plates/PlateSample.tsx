// Illustrative sample with deliberately non-issuable placeholders.
export function PlateSample() {
  return (
    <svg viewBox="0 0 840 254" width="100%" role="img" aria-label="Muestra de una placa negra con letras plateadas y dos orificios para remaches">
      <defs>
        <linearGradient id="aluminium" x2="95%" y2="32%">
          <stop stopColor="#919598"/><stop offset=".21" stopColor="#fafafd"/>
          <stop offset=".45" stopColor="#a5a9ac"/><stop offset=".7" stopColor="#f6f7f8"/>
          <stop offset="1" stopColor="#adb0b3"/>
        </linearGradient>
        <linearGradient id="edge" x2="1" y2=".16">
          <stop stopColor="#e10e32"/><stop offset=".22" stopColor="#29252a"/>
          <stop offset=".48" stopColor="#b0a7a5"/><stop offset=".62" stopColor="#514d4d"/>
          <stop offset="1" stopColor="#171314"/>
        </linearGradient>
        <linearGradient id="black" x2=".95" y2=".35">
          <stop stopColor="#09090b"/><stop offset=".27" stopColor="#343538"/>
          <stop offset=".5" stopColor="#17171a"/><stop offset=".8" stopColor="#050507"/>
          <stop offset="1" stopColor="#262729"/>
        </linearGradient>
        <pattern id="grain" width="27" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 1H27M0 3H27M0 6H27" stroke="white" opacity=".045" strokeWidth=".8" />
        </pattern>
      </defs>
      <rect x="3" y="10" width="834" height="240" rx="19" fill="url(#edge)" />
      <rect x="3" y="3" width="834" height="240" rx="19" fill="url(#black)" stroke="url(#aluminium)" strokeWidth="2" />
      <rect x="15" y="15" width="810" height="216" rx="12" stroke="url(#aluminium)" strokeWidth="3" fill="url(#grain)" />
      <path d="M83 31V214M757 31V214M103 91H737M103 160H737M318 32V82M442 101V151M565 170V215" stroke="#dedede" strokeOpacity=".64" strokeWidth="2" />
      {[49,791].map(x => <g key={x}>
        <circle cx={x} cy="123" r="17" stroke="url(#aluminium)" strokeWidth="2" fill="#060608"/>
        <path d={"M" + (x-15) + " 123a15 15 0 0 1 30 0q-14 -18 -30 0"} fill="#656568" />
      </g>)}
      <g fill="url(#aluminium)" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="18" letterSpacing="1.5">
        <text x="109" y="49">VEL. MÁX.</text><text x="344" y="49">Nº DE SERIE</text>
        <text x="109" y="117">CERTIFICADO VMP</text><text x="466" y="117">MARCA</text>
        <text x="109" y="185">MODELO</text><text x="590" y="185">AÑO</text>
        <g fontSize="31" letterSpacing="1">
          <text x="109" y="80">25 km/h</text><text x="344" y="80">XXXX-XXXX-XXXX</text>
          <text x="109" y="149">XXXXX</text><text x="466" y="149">TU MARCA</text>
          <text x="109" y="216">TU MODELO</text><text x="590" y="216">20XX</text>
        </g>
      </g>
    </svg>
  );
}
