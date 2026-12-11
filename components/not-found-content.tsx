import Link from 'next/link';
import './not-found.css';

/* Next این فایل را همراه همه صفحه‌ها می‌فرستد؛ برای همین گربه و چراغ بدون جاوااسکریپت و فقط با چک‌باکس کار می‌کنند. */

const stripe = 55;

function CatShop() {
  return (
    <svg viewBox="0 0 520 570" aria-hidden="true">
      <defs>
        <linearGradient id="nf-window" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" /><stop offset=".55" stopColor="#ffd45e" /><stop offset="1" stopColor="#eda420" />
        </linearGradient>
        <radialGradient id="nf-pool"><stop offset="0" stopColor="#ffc83d" stopOpacity=".45" /><stop offset="1" stopColor="#ffc83d" stopOpacity="0" /></radialGradient>
      </defs>

      <ellipse className="nf-lit" cx="260" cy="542" rx="260" ry="26" fill="url(#nf-pool)" />

      {/* تابلو */}
      <path d="M130 120v40M390 120v40" stroke="#25316a" strokeWidth="8" />
      <rect x="90" y="14" width="340" height="116" rx="20" fill="#0c1334" stroke="#25316a" strokeWidth="5" />
      <g className="nf-neon" textAnchor="middle">
        <text x="170" y="106">۴</text><text className="nf-flicker" x="260" y="106">۰</text><text x="350" y="106">۴</text>
      </g>

      {/* مغازه و شیشه */}
      <path d="M44 150h432v390H44z" fill="#1a2450" />
      <path d="M64 180h392v290H64z" fill="#0d1538" />
      <path className="nf-lit" d="M64 180h392v290H64z" fill="url(#nf-window)" />

      {/* چراغ */}
      <path d="M124 180v60" stroke="#4a3413" strokeWidth="4" />
      <circle className="nf-lit" cx="124" cy="272" r="46" fill="#fff" opacity=".55" />
      <circle cx="124" cy="272" r="12" fill="#59628f" /><circle className="nf-lit" cx="124" cy="272" r="12" fill="#fff" />
      <path d="M124 234l36 36H88z" fill="#d9653f" />
      <g className="nf-cord"><path d="M146 270v50" stroke="#6b4b1a" strokeWidth="3" /><circle cx="146" cy="325" r="7" fill="#d9653f" /></g>

      {/* صفحه گاززده و خرده‌هایش */}
      <g className="nf-dim">
        <g transform="translate(402 470) rotate(5)">
          <path d="M-42 0H42V-58a16 16 0 0 1-18-20 17 17 0 0 1-22-20 14 14 0 0 1-14-22H-42z" fill="#fffcf5" />
          <path d="M-32-106h16v10h-16z" fill="#ffc83d" />
          <path d="M-32-80H2M-32-64h44M-32-48h58M-32-32h62M-32-16h36" stroke="#c9cee8" strokeWidth="6" strokeLinecap="round" />
        </g>
        <path d="M112 470l9-13 10 13zM144 470l5-8 9 8zM338 470l7-11 9 11zM176 470l4-7 6 7z" fill="#fffcf5" />
      </g>

      {/* گربه */}
      <g className="nf-cat" transform="translate(250 470)">
        <path d="M-44-12c-44 6-46 40-30 62" fill="none" stroke="#17214d" strokeWidth="18" strokeLinecap="round" />
        <path d="M-62 0c-8-66 18-128 62-128S70-66 62 0z" fill="#17214d" />
        <path className="nf-dim" d="M-24 0c-12-44 2-72 24-72s36 28 24 72z" fill="#f7eddc" />
        <ellipse cx="-26" cy="-4" rx="20" ry="13" fill="#25316a" /><ellipse cx="26" cy="-4" rx="20" ry="13" fill="#25316a" />
        <g className="nf-head">
          <path d="M-62-158l4-62 44 28zM62-158l-4-62-44 28z" fill="#17214d" stroke="#17214d" strokeWidth="8" strokeLinejoin="round" />
          <path d="M-52-180l2-26 20 14zM52-180l-2-26-20 14z" fill="#d9653f" />
          <ellipse cy="-150" rx="68" ry="54" fill="#17214d" />
          <path d="M-36-100h72l-4 10a60 40 0 0 1-64 0z" fill="#d9653f" /><circle cy="-84" r="9" fill="#ffc83d" />
          <g className="nf-eyes">
            <ellipse cx="-27" cy="-160" rx="17" ry="19" fill="#ffe9a8" /><ellipse cx="27" cy="-160" rx="17" ry="19" fill="#ffe9a8" />
            <g className="nf-pupils" fill="#0a1030"><ellipse cx="-27" cy="-160" rx="8" ry="13" /><ellipse cx="27" cy="-160" rx="8" ry="13" /></g>
          </g>
          <g className="nf-dim">
            <path d="M-6-136H6l-6 7z" fill="#e88a78" />
            <g className="nf-chew">
              <ellipse cx="-15" cy="-122" rx="18" ry="13" fill="#f7eddc" /><ellipse cx="15" cy="-122" rx="18" ry="13" fill="#f7eddc" />
              <path d="M12-118l34 6-5 6 6 6-8 4-1 8-24-12z" fill="#fff" stroke="#c9cee8" strokeWidth="1.5" />
            </g>
            <path d="M-40-128l-42-8M-40-120l-42 4M40-128l42-8M42-120l40 4" stroke="#c9cee8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      </g>

      {/* قاب و سکو؛ دم گربه از لبه آویزان است */}
      <path d="M64 180h392v290H64z" fill="none" stroke="#0c1334" strokeWidth="9" />
      <path d="M44 474h432v66H44z" fill="#131b40" /><path d="M34 468h452v16H34z" fill="#2c397c" />
      <path transform="translate(250 470)" d="M-74 4c2 18 4 34-6 46" fill="none" stroke="#17214d" strokeWidth="18" strokeLinecap="round" />

      {/* سایه‌بان */}
      <path d="M50 150h420l10 40H40z" fill="#d9653f" />
      {[0, 2, 4, 6].map(i => <path key={i} d={`M${50 + i * 52.5} 150h52.5L${40 + (i + 1) * stripe} 190h-${stripe}z`} fill="#fff3dd" />)}
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${40 + i * stripe} 189a27.5 20 0 0 0 ${stripe} 0z`} fill={i % 2 ? '#d9653f' : '#fff3dd'} />)}
    </svg>
  );
}

export function NotFoundContent() {
  return (
    <main id="main" className="nf">
      <div className="shell nf-layout">
        <div className="nf-copy">
          <h1><small>خطای ۴۰۴، صفحه پیدا نشد</small>این صفحه را <span>گربه خورد</span></h1>
          <p>شاید هم نشانی را اشتباه زده‌اید یا صفحه جابه‌جا شده. ولی ما به گربه مغازه مشکوکیم، از صبح لب به غذایش نزده!</p>
          <div className="actions">
            <Link className="button" href="/">صفحه اول</Link>
            <Link className="button button-ghost" href="/work">نمونه‌کارها را نخورده</Link>
          </div>
        </div>

        <div className="nf-shop">
          <CatShop />
          <label className="nf-hit nf-hit-lamp">
            <input id="nf-lamp" type="checkbox" defaultChecked autoComplete="off" /><span>چراغ ویترین</span>
          </label>
          <label className="nf-hit nf-hit-cat">
            <input id="nf-poke" type="checkbox" autoComplete="off" /><span>بازجویی از گربه</span>
          </label>
          <p className="nf-bubble">
            <span className="nf-deny">من؟ من که چیزی ندیدم!</span>
            <span className="nf-confess">خب… یه کوچولوش رو خوردم.</span>
            <span className="nf-dark">کی چراغ رو خاموش کرد؟!</span>
          </p>
          <p className="nf-hint">روی گربه بزنید تا اعتراف کند</p>
        </div>
      </div>
    </main>
  );
}
