'use client';

import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { brand } from '../content/site';
import { withUtm } from '../lib/utm';

const links = [
  { label: 'نمونه‌کارها', href: '/work' },
  { label: 'فروش در کانال‌ها', href: '/#channels' },
  { label: 'مالکیت سایت', href: '/#handover' },
  { label: 'تعرفه', href: '/pricing' },
  { label: 'درباره ما', href: '/about' },
  { label: 'سؤالات', href: '/#faq' },
];

const products = [{ label: 'پرسمی', text: 'پرسشنامه آنلاین فارسی', href: 'https://porsme.ir/' }];

export function Header({ phone, telegram }: { phone: string; telegram: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (menuButton.current?.getAttribute('aria-expanded') === 'true') menuButton.current.focus();
      setOpen(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled || undefined} data-open={open || undefined}
      onBlur={event => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}>
      <div className="header-bar">
        <Link className="brand" href="/" aria-label={`${brand.name}، خانه`} onClick={() => setOpen(false)}>
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
            <path d="M4 4h24l2 8a4.6 4.6 0 0 1-9.3 0 4.7 4.7 0 0 1-9.4 0A4.6 4.6 0 0 1 2 12z" fill="currentColor" />
            <path d="M5 20h22v9H5z" fill="#ffc83d" />
          </svg>
          <span>{brand.name}</span>
        </Link>
        <button ref={menuButton} type="button" className="menu-button" aria-label={open ? 'بستن منو' : 'باز کردن منو'}
          aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>
          <i /><i />
        </button>
        <div id="main-menu" className="menu" data-lenis-prevent="">
          <nav className="navigation" aria-label="منوی اصلی">
            {links.map((link, index) => (
              <Fragment key={link.href}>
                <Link href={link.href} onClick={() => setOpen(false)}
                  aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</Link>
                {index === 0 && (
                  <div className="nav-group">
                    <button type="button" aria-haspopup="true">
                      محصولات
                      <svg viewBox="0 0 12 8" width="11" height="8" aria-hidden="true"><path d="m1.5 1.5 4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                    <div className="nav-drop">
                      <div className="nav-panel">
                        {products.map(product => (
                          <a key={product.href} href={withUtm(product.href)} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
                            <span><b>{product.label}</b><small>{product.text}</small></span>
                            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M10.5 10.5l-9-9m0 7v-7h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </Fragment>
            ))}
          </nav>
          <div className="menu-foot">
            {products.map(product => (
              <a key={product.href} className="menu-product" href={withUtm(product.href)} target="_blank" rel="noopener" onClick={() => setOpen(false)}>
                <span><small>محصول ما</small><b>{product.label}</b> {product.text}</span>
                <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M10.5 10.5l-9-9m0 7v-7h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
            ))}
            <Link href="/#consultation" className="button" onClick={() => setOpen(false)}>مشاوره رایگان</Link>
            {(phone || telegram) && (
              <div className="menu-contact">
                {phone && <a className="button button-ghost" href={`tel:${phone}`}>تماس تلفنی</a>}
                {telegram && <a className="button button-ghost" href={`https://t.me/${telegram}`} target="_blank" rel="noreferrer">پیام در تلگرام</a>}
              </div>
            )}
          </div>
        </div>
        <Link href="/#consultation" className="button button-light header-cta" onClick={() => setOpen(false)}>مشاوره رایگان</Link>
      </div>
    </header>
  );
}
