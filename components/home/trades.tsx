'use client';

import { useState } from 'react';
import { trades } from '@/content/site';

/** مشتری صنف خودش را انتخاب می‌کند و می‌بیند راه‌حل هر صنف فرق دارد. */
export function Trades() {
  const [active, setActive] = useState(0);
  const trade = trades[active];

  return (
    <section id="trades" className="shell section" aria-labelledby="trades-title">
      <h2 id="trades-title">چه می‌فروشید؟ مشکلش را می‌شناسیم</h2>
      <p className="lead">کارتان را انتخاب کنید. راه‌حلش را از قبل داریم.</p>
      <div className="trade-picker" role="group" aria-labelledby="trades-title">
        {trades.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>{item.name}</button>
        ))}
        <button type="button" aria-pressed={!trade} onClick={() => setActive(-1)}>چیز دیگری</button>
      </div>
      <div className="trade-panel" aria-live="polite">
        {trade ? (
          <dl key={trade.name}>{trade.rows.map(row => <div key={row.problem}><dt><small>مشکل</small>{row.problem}</dt><dd><small>راه‌حل ما</small>{row.answer}</dd></div>)}</dl>
        ) : (
          <div className="trade-other">
            <p>بگویید چه می‌فروشید و کجای کار سخت پیش می‌رود. راهش را با هم پیدا می‌کنیم.</p>
            <a className="button" href="#consultation">مشاوره رایگان</a>
          </div>
        )}
      </div>
    </section>
  );
}
