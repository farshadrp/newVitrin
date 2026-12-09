type ArtKind = 'web' | 'seo' | 'graphic' | 'uiux';

const artStyles = {
  label: { fill: 'currentColor', fontFamily: "'Vazirmatn Variable', sans-serif", fontWeight: 800 },
} as const;

function WebArt() {
  return (
    <svg viewBox="0 0 320 170" className="art-svg" aria-hidden="true">
      {/* laptop */}
      <path d="M42 30l4 100h110l-6-100z" fill="#ff9a24" stroke="#fcf8f2" strokeWidth="3" />
      <path d="M28 140h150l-6-14H44z" fill="none" stroke="#fcf8f2" strokeWidth="3" />
      <path d="M88 104h44M88 116h30" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
      {/* paper plane */}
      <path d="M128 76l48-10-26 40-6-18z" fill="none" stroke="#fcf8f2" strokeWidth="3" strokeLinejoin="round" />
      <path d="M144 88l32-22" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" />
      {/* code */}
      <path d="M196 62l-18 18 18 18M232 98l18-18-18-18M224 56l-14 48" fill="none" stroke="#fcf8f2" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* head profile */}
      <path d="M268 20c-18 4-26 16-24 36l-8 34h24l-4 44 44 6 4-28 18-10c6-20 2-52-20-70-12-10-26-14-34-12z" fill="none" stroke="#fcf8f2" strokeWidth="3" />
      <path d="M256 66l22-6" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" />
      <circle cx="284" cy="48" r="17" fill="#ff9a24" stroke="#fcf8f2" strokeWidth="3" />
      <circle cx="284" cy="48" r="8" fill="none" stroke="#141414" strokeWidth="3" />
      <circle cx="284" cy="48" r="2.5" fill="#141414" />
    </svg>
  );
}

function SeoArt() {
  return (
    <svg viewBox="0 0 320 170" className="art-svg" aria-hidden="true">
      {/* figure reaching a star */}
      <path d="M84 46c-8 0-14 6-14 14s6 14 14 14 14-6 14-14-6-14-14-14z" fill="none" stroke="#fcf8f2" strokeWidth="3" />
      <path d="M84 74v42l-14 44M84 116l16 40M84 88l34-22M84 96l-16 10" fill="none" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M64 116h44M70 140h38" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" />
      {/* star */}
      <path d="M152 28l6 16 17 1-13 11 4 17-14-9-14 9 4-17-13-11 17-1z" fill="#ff9a24" stroke="#fcf8f2" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M138 8l0 8M124 16l5 5M180 16l-5 5M188 30h8" stroke="#ff9a24" strokeWidth="2.5" strokeLinecap="round" />
      {/* sparkles */}
      <path d="M172 84l4-10 4 10 10 4-10 4-4 10-4-10-10-4z" fill="#ff9a24" />
      <circle cx="126" cy="58" r="2.5" fill="#fcf8f2" />
      <circle cx="182" cy="120" r="2.5" fill="#fcf8f2" />
      {/* label */}
      <text x="216" y="96" style={artStyles.label} fontSize="44" letterSpacing="1">SEO</text>
      <text x="218" y="118" fontSize="9" fill="currentColor" opacity=".7" style={{ fontFamily: "'Vazirmatn Variable', sans-serif", letterSpacing: 2 }}>SEARCH ENGINE OPTIMIZATION</text>
    </svg>
  );
}

function GraphicArt() {
  return (
    <svg viewBox="0 0 320 170" className="art-svg" aria-hidden="true">
      {/* figure + rocket */}
      <path d="M66 66c-10-2-18 3-20 12-2 8 3 16 10 18l-6 26 22 8 16-22c14 4 28-2 32-16 4-12-4-24-16-26z" fill="none" stroke="#fcf8f2" strokeWidth="3" />
      <circle cx="84" cy="72" r="5" fill="#ff9a24" stroke="#fcf8f2" strokeWidth="2" />
      <path d="M104 70l34-26c4-3 10-2 12 2 2 5-1 9-5 12l-30 16z" fill="#ff9a24" stroke="#fcf8f2" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="132" cy="58" r="5" fill="none" stroke="#141414" strokeWidth="2.5" />
      <path d="M108 78l-10 14" stroke="#ff9a24" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M58 122c10 10 30 12 44 4M52 136c-4 8-2 16 4 20 8 6 20 2 24-6" fill="none" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" />
      {/* label */}
      <text x="180" y="92" style={artStyles.label} fontSize="30" letterSpacing="1">GRAPHIC</text>
      <text x="180" y="128" style={artStyles.label} fontSize="30" letterSpacing="1">DESIGN</text>
      {/* sparkles */}
      <path d="M160 34l3-8 3 8 8 3-8 3-3 8-3-8-8-3z" fill="#ff9a24" />
      <circle cx="158" cy="142" r="2.5" fill="#fcf8f2" />
    </svg>
  );
}

function UiuxArt() {
  return (
    <svg viewBox="0 0 320 170" className="art-svg" aria-hidden="true">
      {/* phone mockup */}
      <rect x="56" y="30" width="92" height="130" rx="14" fill="none" stroke="#fcf8f2" strokeWidth="3" />
      <path d="M90 48h24" stroke="#ff9a24" strokeWidth="4" strokeLinecap="round" />
      <rect x="72" y="68" width="60" height="36" rx="8" fill="#ff9a24" />
      <path d="M72 122h60" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <path d="M72 134h44" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <path d="M72 146h52" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      {/* cursor */}
      <path d="M150 84l26 12-11 4-4 12z" fill="#ff9a24" stroke="#fcf8f2" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M180 66l10-10M192 78h12" stroke="#ff9a24" strokeWidth="2.5" strokeLinecap="round" />
      {/* wireframe blocks */}
      <rect x="214" y="44" width="66" height="26" rx="6" fill="none" stroke="#fcf8f2" strokeWidth="3" />
      <rect x="214" y="84" width="66" height="26" rx="6" fill="none" stroke="#fcf8f2" strokeWidth="3" />
      <circle cx="226" cy="57" r="4" fill="#ff9a24" />
      <circle cx="226" cy="97" r="4" fill="#ff9a24" />
      <path d="M238 57h30M238 97h30" stroke="#fcf8f2" strokeWidth="3" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

export function Artwork({ kind }: { kind: ArtKind }) {
  switch (kind) {
    case 'web': return <WebArt />;
    case 'seo': return <SeoArt />;
    case 'graphic': return <GraphicArt />;
    case 'uiux': return <UiuxArt />;
  }
}
