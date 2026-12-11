import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { SmoothScroll } from '@/components/motion';
import { getSettings } from '@/lib/db';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { phone, telegram } = await getSettings();
  return (
    <>
      <a className="skip" href="#main">رفتن به محتوا</a>
      <Header phone={phone} telegram={telegram} />
      {children}
      <Footer />
      <SmoothScroll />
    </>
  );
}
