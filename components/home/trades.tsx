'use client';

import Link from 'next/link';
import { useState } from 'react';
import { trades } from '@/content/site';

/** مشتری صنف خودش را انتخاب می‌کند و می‌بیند راه‌حل هر صنف فرق دارد. */
export function Trades() {
  const [active, setActive] = useState(0);

  return (
    <section id="trades" className="shell section" aria-labelledby="trades-title">
      <h2 id="trades-title">طراحی سایت فروشگاهی برای هر صنف</h2>
      <p className="lead">چه می‌فروشید؟ مشکلش را می‌شناسیم. کارتان را انتخاب کنید تا راه‌حلش را ببینید.</p>
      <div className="trade-picker" role="group" aria-labelledby="trades-title">
        {trades.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>{item.name}</button>
        ))}
        <button type="button" aria-pressed={active < 0} onClick={() => setActive(-1)}>چیز دیگری</button>
      </div>
      <div className="trade-panel" aria-live="polite">
        {/* همه صنف‌ها در HTML هستند تا گوگل هم بخواندشان؛ فقط انتخاب‌شده دیده می‌شود */}
        {trades.map((trade, index) => (
          <div key={trade.name} hidden={index !== active}>
            <h3>سایت فروشگاهی {trade.name}</h3>
            <dl>{trade.rows.map(row => <div key={row.problem}><dt><small>مشکل</small>{row.problem}</dt><dd><small>راه‌حل ما</small>{row.answer}</dd></div>)}</dl>
            {trade.page && <p className="trade-more"><Link className="text-link" href={trade.page.href}>{trade.page.label}</Link></p>}
          </div>
        ))}
        {active < 0 && (
          <div className="trade-other">
            <p>بگویید چه می‌فروشید و کجای کار سخت پیش می‌رود. راهش را با هم پیدا می‌کنیم.</p>
            <a className="button" href="#consultation">مشاوره رایگان</a>
          </div>
        )}
      </div>
    </section>
  );
}
