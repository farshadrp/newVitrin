import Link from 'next/link';

export function NotFoundContent() {
  return (
    <main id="main" className="shell page">
      <h1>این صفحه پیدا نشد</h1>
      <p className="lead">شاید نشانی را اشتباه زده‌اید یا صفحه جابه‌جا شده است.</p>
      <div className="actions">
        <Link className="button" href="/">صفحه اول</Link>
        <Link className="button button-ghost" href="/work">دیدن نمونه‌کارها</Link>
      </div>
    </main>
  );
}
