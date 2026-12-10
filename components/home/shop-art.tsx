/** مغازهٔ شب؛ تا وقتی عکس hero-wide نرسیده نمایش داده می‌شود. */
function Mannequin({ x, coat, scarf }: { x: number; coat: string; scarf: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 338v40M-26 380h52" stroke="#4a3413" strokeWidth="4" strokeLinecap="round" />
      <path d="M-20 214c-14 4-22 12-25 28l-14 72 15 4 12-46-11 70h86l-11-70 12 46 15-4-14-72c-3-16-11-24-25-28-10 10-30 10-40 0z" fill={coat} />
      <path d="M0 226v116" stroke="#0002" strokeWidth="2" />
      <path d="M-25 178c0-19 11-32 25-32s25 13 25 32c0 14 5 26 12 34-12 13-62 13-74 0 7-8 12-20 12-34z" fill={scarf} />
      <path d="M-13 176c0-12 5-20 13-20s13 8 13 20-6 22-13 22-13-10-13-22z" fill="#f3dcb5" />
    </g>
  );
}

export function ShopArt() {
  return (
    <svg className="shop-art" viewBox="0 0 640 440" aria-hidden="true">
      <defs>
        <linearGradient id="window-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" /><stop offset=".55" stopColor="#ffd45e" /><stop offset="1" stopColor="#eda420" />
        </linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M20 0h600v426H20z" fill="#1a2450" />
      <path d="M20 0h600v14H20z" fill="#25316a" />
      <path d="M130 24h380v44H130z" fill="#0c1334" />
      <path d="M44 120h376v274H44z" fill="url(#window-light)" />
      <path d="M444 120h152v306H444z" fill="#ffdf80" />
      {[110, 232, 354].map(x => <circle key={x} cx={x} cy="140" r="70" fill="url(#lamp)" opacity=".8" />)}
      <Mannequin x={118} coat="#7d2443" scarf="#f7eddc" />
      <Mannequin x={232} coat="#17214d" scarf="#d9653f" />
      <Mannequin x={346} coat="#f7eddc" scarf="#3c6b5c" />
      <path d="M44 120h376v274H44zM444 120h152v306H444z" fill="none" stroke="#0c1334" strokeWidth="9" />
      <path d="M520 120v306" stroke="#0c1334" strokeWidth="5" />
      <path d="M508 270v46M532 270v46" stroke="#0c1334" strokeWidth="6" strokeLinecap="round" />
      <path d="M20 84h600l20 46H0z" fill="#d9653f" />
      {Array.from({ length: 8 }, (_, index) => (
        <path key={index} d={`M${index * 80} 130a40 24 0 0 0 80 0z`} fill={index % 2 ? '#d9653f' : '#fff3dd'} />
      ))}
      {[0, 2, 4, 6].map(index => (
        <path key={index} d={`M${20 + index * 75} 84h75l${((index + 1) * 80) - (95 + index * 75)} 46h-80z`} fill="#fff3dd" />
      ))}
      <path d="M20 396h412v30H20z" fill="#131b40" />
    </svg>
  );
}
