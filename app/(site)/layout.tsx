import Link from 'next/link';
import type { ReactNode } from 'react';
import { Header } from '@/components/header';
import { SmoothScroll } from '@/components/motion';
import { brand } from '@/content/site';
import { getSettings } from '@/lib/db';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { phone } = await getSettings();
  return (
    <>
      <a className="skip" href="#main">رفتن به محتوا</a>
      <Header />
      {children}
      <footer className="site-footer">
        <div className="shell">
          <span><b>{brand.name}</b>، طراحی سایت فروشگاهی</span>
          <Link href="/about">درباره ما</Link>
          {phone && <a href={`tel:${phone}`} dir="ltr">{phone}</a>}
        </div>
      </footer>
      <SmoothScroll />
    </>
  );
}
