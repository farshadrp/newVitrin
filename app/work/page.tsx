import Link from 'next/link';

export const metadata = { title: 'نمونه‌کارها' };

export default function WorkPage() {
  return (
    <main id="main" className="shell pricing">
      <h1>نمونه‌کارهای ویکندو</h1>
      <p className="subtext">نمونه‌کارهای ویکندو به‌زودی در این صفحه منتشر می‌شوند.</p>
      <Link href="/#consultation" className="pill primary">دریافت مشاوره رایگان</Link>
    </main>
  );
}
