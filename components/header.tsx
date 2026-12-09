'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { label: 'خانه', href: '/', key: '/' },
  { label: 'خدمات', href: '/#services', key: '#services' },
  { label: 'نمونه‌کارها', href: '/work', key: '/work' },
  { label: 'تعرفه', href: '/pricing', key: '/pricing' },
  { label: 'وبلاگ', href: '/blog', key: '/blog' },
  { label: 'درباره ما', href: '/about', key: '/about' },
  { label: 'تماس با ما', href: '/contact', key: '/contact' },
] as const;

export function Header() {
  const pathname = usePathname();
  const isActive = (key: (typeof links)[number]['key']) =>
    key.startsWith('/') && (pathname === key || pathname.startsWith(`${key}/`));

  return (
    <header className="site-header">
      <div className="shell header-layout">
        <Link className="brand" href="/" aria-label="ویکندو، خانه" dir="ltr">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4l-4 8 4 8"/><path d="M17 4l4 8-4 8"/></svg>
          </span>
          <span className="brand-text" lang="en">
            <span className="brand-word">wecan<span className="brand-accent">dev</span></span>
            <span className="brand-tagline">Web Studio</span>
          </span>
        </Link>

        <nav className="navigation" aria-label="منوی اصلی">
          {links.map(link => (
            <Link
              key={link.key}
              href={link.href}
              className="nav-item"
              aria-current={isActive(link.key) ? 'page' : undefined}
            >
              <span className="nav-label">{link.label}</span>
              <ChevronIcon />
            </Link>
          ))}
        </nav>

        <div className="header-side">
          <button type="button" className="search-btn" aria-label="جست‌وجو">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.6-3.6" /></svg>
          </button>
          <Link href="/#consultation" className="pill pill-accent header-cta">
            مشاوره رایگان
          </Link>
        </div>
      </div>
    </header>
  );
}

function ChevronIcon() {
  return (
    <svg className="nav-chevron" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
  );
}
