'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: 'درخواست‌ها' },
  { href: '/admin/projects', label: 'نمونه‌کارها' },
  { href: '/admin/pricing', label: 'تعرفه' },
  { href: '/admin/texts', label: 'متن‌ها و تماس' },
  { href: '/admin/bale', label: 'بله' },
];

export function AdminNav({ fresh }: { fresh: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="منوی پنل">
      {links.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={(href === '/admin' ? pathname === href : pathname.startsWith(href)) ? 'page' : undefined}>
          {label}{href === '/admin' && fresh > 0 && <span className="badge" aria-label={`${fresh} درخواست تازه`}>{fresh.toLocaleString('fa-IR')}</span>}
        </Link>
      ))}
    </nav>
  );
}
