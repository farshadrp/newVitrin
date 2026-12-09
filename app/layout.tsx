import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/vazirmatn';
import 'lenis/dist/lenis.css';
import './globals.css';
import { Header } from '../components/header';
import { SmoothScroll } from '../components/motion';

export const metadata: Metadata = {
  metadataBase: new URL('https://wecandev.ir'),
  title: { default: 'ویکندو | استودیو طراحی و توسعه', template: '%s | ویکندو' },
  description: 'استودیو ویکندو، طراحی رابط و تجربهٔ کاربری، توسعهٔ وب و هویت بصری.',
};

const hasPeyda = ['Regular', 'Bold'].every(weight =>
  existsSync(join(process.cwd(), 'public', 'fonts', `Peyda-${weight}.woff2`)),
);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className={hasPeyda ? 'has-peyda' : undefined}>
        {hasPeyda && <style>{`
          @font-face { font-family: Peyda; src: url('/fonts/Peyda-Regular.woff2') format('woff2'); font-weight: 400; font-display: swap; }
          @font-face { font-family: Peyda; src: url('/fonts/Peyda-Bold.woff2') format('woff2'); font-weight: 700 900; font-display: swap; }
        `}</style>}
        <a className="skip" href="#main">رفتن به محتوا</a>
        <Header />
        {children}
        <SmoothScroll />
      </body>
    </html>
  );
}

