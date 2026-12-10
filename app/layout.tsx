import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/vazirmatn';
import '@fontsource/aref-ruqaa/arabic-700.css';
import 'lenis/dist/lenis.css';
import './globals.css';
import { Header } from '../components/header';
import { SmoothScroll } from '../components/motion';
import { brand } from '../content/site';

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: { default: brand.title, template: `%s | ${brand.name}` },
  description: brand.description,
  openGraph: { type: 'website', locale: 'fa_IR', siteName: brand.name, title: brand.title, description: brand.description },
};

export const viewport: Viewport = { themeColor: '#0a1030' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <a className="skip" href="#main">رفتن به محتوا</a>
        <Header />
        {children}
        <footer className="site-footer"><div className="shell"><b>{brand.name}</b><span>طراحی سایت فروشگاهی</span></div></footer>
        <SmoothScroll />
      </body>
    </html>
  );
}
