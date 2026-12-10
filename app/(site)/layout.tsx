import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { SmoothScroll } from '@/components/motion';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">رفتن به محتوا</a>
      <Header />
      {children}
      <Footer />
      <SmoothScroll />
    </>
  );
}
