import Image from 'next/image';
import Link from 'next/link';
import { Consultation } from '../components/consultation';
import { HeroMotion } from '../components/motion';
import { Services } from '../components/services';
import { home } from '../content/home';

const arrow = <span className="hero-action-icon" aria-hidden="true">←</span>;

export default function Home() {
  return (
    <main id="main">
      <HeroMotion>
        <div className="hero-figure" aria-hidden="true" data-illustration>
          <Image src="/hero-whale.jpg" alt="" fill preload sizes="100vw" />
        </div>
        <div className="shell hero-inner">
          <div className="hero-copy">
            <h1 data-reveal>{home.title}</h1>
            <p className="hero-description" data-reveal>{home.description}</p>
            <div className="actions" data-reveal>
              <a className="hero-action hero-action-primary" href="#consultation">
                <span className="hero-action-label">{home.consultation}</span>{arrow}
              </a>
              <Link className="hero-action" href="/work">
                <span className="hero-action-label">{home.portfolio}</span>{arrow}
              </Link>
            </div>
          </div>

          <div className="hero-stats" data-reveal>
            <div className="stat-card">
              <span className="stat-value" dir="ltr">4.9</span>
              <span className="stat-stars" dir="ltr" aria-hidden="true">★★★★★</span>
              <span className="stat-text">بیش از ۱۰۰ پروژه پیاده‌سازی‌شده و در حال اجرا</span>
            </div>
            <div className="stat-card">
              <span className="stat-value" dir="ltr">+50</span>
              {home.stats[0] && <span className="stat-title">{home.stats[0].label}</span>}
              <span className="stat-text">بیش از ۵۰ کارفرما و برند در حال رشد</span>
            </div>
          </div>
        </div>
        <a className="fab-call" href="#consultation" aria-label="تماس با ویکندو">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>
        </a>
      </HeroMotion>
      <Services />
      <Consultation />
    </main>
  );
}
