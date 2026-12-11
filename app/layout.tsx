import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import '@fontsource/aref-ruqaa/arabic-700.css';
import 'lenis/dist/lenis.css';
import './globals.css';
import { brand } from '@/content/site';

// next/font این دو فایل را preload می‌کند تا متن با فونت جایگزین چیده نشود و صفحه بعد از رسیدن فونت نپرد.
// متن فارسی هر دو را لازم دارد: فاصله بین کلمه‌ها در فایل لاتین است. نام خانواده همان است که در CSS آمده.
const arabic = localFont({
  src: '../node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2',
  weight: '100 900',
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: "'Vazirmatn Variable'" },
    { prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200E, U+2010-2011, U+FB50-FDFF, U+FE70-FEFC' },
  ],
});
const latin = localFont({
  src: '../node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-latin-wght-normal.woff2',
  weight: '100 900',
  adjustFontFallback: false,
  declarations: [
    { prop: 'font-family', value: "'Vazirmatn Variable'" },
    { prop: 'unicode-range', value: 'U+0000-00FF, U+2000-200B, U+200F, U+2012-206F, U+20AC, U+2122, U+2190-2193, U+2212, U+FEFF, U+FFFD' },
  ],
});
void [arabic, latin];

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: { default: brand.title, template: `%s | ${brand.name}` },
  description: brand.description,
  applicationName: brand.name,
  appleWebApp: { title: brand.name, capable: false },
  openGraph: { type: 'website', locale: 'fa_IR', siteName: brand.name, title: brand.title, description: brand.description },
};

export const viewport: Viewport = { themeColor: '#0a1030' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
