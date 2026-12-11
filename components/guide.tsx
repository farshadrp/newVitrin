import Link from 'next/link';
import { compare, guide, guideFaq, guideLead, guideTitle } from '@/content/guide';
import type { Pricing } from '@/content/pricing';
import { trades } from '@/content/site';
import { LinkedText } from './linked-text';

const million = (price: number | null) => (price ? `از ${price.toLocaleString('fa-IR')} میلیون تومان` : 'در مشاوره');

function Prices({ pricing }: { pricing: Pricing }) {
  return (
    <>
      <div className="guide-table">
        <table>
          <thead><tr><th scope="col">نوع سایت</th><th scope="col">قیمت پایه</th></tr></thead>
          <tbody>{pricing.plans.map(plan => <tr key={plan.id}><th scope="row">{plan.title}<small>{plan.text}</small></th><td>{million(plan.price)}</td></tr>)}</tbody>
        </table>
      </div>
      <p><Link className="text-link" href="/pricing">قیمت سایت خودتان را همین الان حساب کنید</Link></p>
      <h3 className="guide-sub">قیمت سایت به چه چیزهایی بستگی دارد؟</h3>
    </>
  );
}

function Features({ pricing }: { pricing: Pricing }) {
  const shop = pricing.features.filter(feature => feature.plan === 'shop');
  const included = shop.filter(feature => feature.included);
  const extra = shop.filter(feature => !feature.included);
  return (
    <>
      {[...new Set(included.map(feature => feature.group))].map(group => (
        <div key={group}>
          <h3 className="guide-sub">{group}</h3>
          <ul className="guide-features">
            {included.filter(feature => feature.group === group).map(feature => <li key={feature.id}><b>{feature.title}</b><span>{feature.text}</span></li>)}
          </ul>
        </div>
      ))}
      {extra.length > 0 && (
        <>
          <h3 className="guide-sub">امکاناتی که می‌توانید اضافه کنید</h3>
          <p>{extra.map(feature => feature.title).join('، ')}.</p>
          <p><Link className="text-link" href="/pricing">دیدن توضیح و قیمت امکانات</Link></p>
        </>
      )}
    </>
  );
}

function Compare() {
  return (
    <div className="guide-table" tabIndex={0} role="region" aria-label="مقایسه روش‌های ساخت سایت فروشگاهی">
      <table className="is-wide">
        <thead><tr>{compare.head.map((cell, index) => (index ? <th key={cell} scope="col">{cell}</th> : <td key="corner" />))}</tr></thead>
        <tbody>{compare.rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{name}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Guilds() {
  return (
    <ul className="guide-list">
      {trades.map(trade => (
        <li key={trade.name}>
          <h3>سایت فروشگاهی {trade.name}</h3>
          {trade.rows.map(row => <p key={row.problem}>{row.problem}: {row.answer}</p>)}
          {trade.page && <p><Link className="text-link" href={trade.page.href}>{trade.page.label}</Link></p>}
        </li>
      ))}
    </ul>
  );
}

/** راهنمای بلند سایت فروشگاهی با فهرست کنار صفحه */
export function Guide({ pricing }: { pricing: Pricing }) {
  return (
    <section className="shell page guide" aria-labelledby="guide-title">
      <header>
        <h1 id="guide-title">{guideTitle}</h1>
        <p>{guideLead}</p>
      </header>
      <nav className="guide-nav" aria-label="فهرست راهنما">
        <ul>
          {guide.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.nav}</a></li>)}
          <li><a href="#guide-faq">سؤال‌های پرتکرار</a></li>
        </ul>
      </nav>
      <div className="guide-body">
        {guide.map(section => {
          const List = section.id === 'launch' ? 'ol' : 'ul';
          return (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`}>{section.title}</h2>
              {section.text.map(text => <p key={text}><LinkedText>{text}</LinkedText></p>)}
              {section.id === 'price' && <Prices pricing={pricing} />}
              {section.id === 'features' && <Features pricing={pricing} />}
              {section.id === 'compare' && <Compare />}
              {section.id === 'guilds' && <Guilds />}
              {section.list && <List className="guide-list">{section.list.map(item => <li key={item.title}><h3>{item.title}</h3><p><LinkedText>{item.text}</LinkedText></p></li>)}</List>}
              {section.after && <p><LinkedText>{section.after}</LinkedText></p>}
            </section>
          );
        })}
        <section id="guide-faq" aria-labelledby="guide-faq-title">
          <h2 id="guide-faq-title">سؤال‌های پرتکرار درباره سایت فروشگاهی</h2>
          <div className="faq guide-faq">
            {guideFaq.map(item => <details key={item.q} name="guide-faq"><summary>{item.q}</summary><p>{item.a}</p></details>)}
          </div>
        </section>
      </div>
    </section>
  );
}
