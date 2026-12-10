import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@/content/site';
import { getSettings } from '@/lib/db';
import { pageMeta } from '@/lib/seo';
import './card.css';

// مقصد QR و NFC کارت ویزیت؛ در گوگل لازم نیست
export const metadata: Metadata = {
  ...pageMeta({ path: '/card', title: 'کارت ویزیت', description: `شماره تماس و نمونه‌کارهای ${brand.name}` }),
  robots: { index: false },
};

export default async function CardPage() {
  const { phone, whatsapp, heroTitleA, heroTitleB } = await getSettings();
  return (
    <main id="main" className="shell page card-page">
      <svg viewBox="1 3 30 27" width="72" aria-hidden="true">
        <path d="M4 4h24l2 8a4.6 4.6 0 0 1-9.3 0 4.7 4.7 0 0 1-9.4 0A4.6 4.6 0 0 1 2 12z" fill="currentColor" />
        <path d="M5 20h22v9H5z" fill="#ffc83d" />
      </svg>
      <h1>{brand.name}</h1>
      <p className="lead">{heroTitleA} {heroTitleB}</p>
      <div className="card-actions">
        {phone && <a className="button" href="/newvitrin.vcf">ذخیره در مخاطبین</a>}
        {phone && <a className="button button-ghost" href={`tel:${phone}`}>تماس</a>}
        {whatsapp && <a className="button button-ghost" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">پیام در واتساپ</a>}
        <Link className="button button-ghost" href="/work">دیدن نمونه‌کارها</Link>
      </div>
      {phone && <p className="card-note">اگر ذخیره نشد، این صفحه را در Safari یا Chrome باز کنید.</p>}
    </main>
  );
}
