'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { brand } from '../content/site';

const links = [
  { label: 'نمونه‌کارها', href: '/work' },
  { label: 'فروش در کانال‌ها', href: '/#channels' },
  { label: 'مالکیت سایت', href: '/#handover' },
  { label: 'تعرفه', href: '/pricing' },
  { label: 'سؤالات', href: '/#faq' },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div className="header-bar">
        <Link className="brand" href="/" aria-label={`${brand.name}، خانه`} onClick={() => setOpen(false)}>
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
            <path d="M4 4h24l2 8a4.6 4.6 0 0 1-9.3 0 4.7 4.7 0 0 1-9.4 0A4.6 4.6 0 0 1 2 12z" fill="currentColor" />
            <path d="M5 20h22v9H5z" fill="#ffc83d" />
          </svg>
          <span>{brand.name}</span>
        </Link>
        <nav id="main-nav" className="navigation" aria-label="منوی اصلی">
          {links.map(link => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}
              aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</Link>
          ))}
        </nav>
        <Link href="/#consultation" className="button button-light header-cta" onClick={() => setOpen(false)}>مشاوره رایگان</Link>
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? 'بستن' : 'منو'}
        </button>
      </div>
    </header>
  );
}
