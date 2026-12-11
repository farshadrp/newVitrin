import Link from 'next/link';
import { brand } from '@/content/site';
import { footer } from '@/content/footer';
import { getSettings } from '@/lib/db';

export async function Footer() {
  const { phone, telegram } = await getSettings();

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/">{brand.name}</Link>
            <p>{footer.tagline}</p>
            {(phone || telegram) && (
              <p className="footer-contact">
                {phone && <a href={`tel:${phone}`} dir="ltr">{phone}</a>}
                {telegram && <a href={`https://t.me/${telegram}`} target="_blank" rel="noreferrer">پیام در تلگرام</a>}
              </p>
            )}
          </div>
          {footer.columns.map(column => (
            <nav key={column.title} aria-label={column.title}>
              <p className="footer-title">{column.title}</p>
              <ul>{column.links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>

        <div className="footer-text">
          <p>{footer.intro}</p>
          <details>
            <summary>
              <span className="when-closed">مشاهده بیشتر</span><span className="when-open">بستن</span>
              <svg viewBox="0 0 12 8" width="11" height="8" aria-hidden="true"><path d="m1.5 1.5 4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </summary>
            <p>{footer.features}</p>
            <p>برای دیدن قیمت‌ها و امکانات، صفحه <Link href="/pricing">تعرفه طراحی سایت</Link> را ببینید.</p>
            <p>از جمله سایت‌هایی که برایتان می‌سازیم:</p>
            <ul>
              {footer.trades.map(trade => <li key={trade.label}>{trade.href ? <Link href={trade.href}>{trade.label}</Link> : trade.label}</li>)}
            </ul>
            <p>صنف شما در این فهرست نیست؟ باز هم می‌سازیم. <Link href="/work">نمونه‌کارهای طراحی سایت</Link> را ببینید و در <Link href="/#consultation">مشاوره رایگان</Link> از کارتان بگویید.</p>
          </details>
        </div>

        <p className="footer-rights">تمامی حقوق این وب‌سایت برای {brand.name} محفوظ است.</p>
      </div>
    </footer>
  );
}
