import Link from 'next/link';
import { Hand } from '@/components/hand';
import { handover } from '@/content/site';

const { lead, cost, owned, feature, privacy } = handover;
const rows = ['مریم', 'رضا', 'سارا'];

export function Handover() {
  return (
    <section id="handover" className="handover" aria-labelledby="handover-title">
      <div className="shell">
        <p className="hand hand-xl" data-write><Hand>کلیدش دست خودتونه</Hand></p>
        <h2 id="handover-title">مالکیت سایت فروشگاهی با خودتان است</h2>
        <p className="handover-lead">{lead}</p>

        <div className="handover-grid">
          <article className="own-cost">
            <div><h3>{cost.title}</h3><p>{cost.text}</p><p className="cost-note">{cost.note}</p></div>
            <div className="cost-chart" aria-hidden="true">
              <div className="cost-bars"><i className="is-build" />{Array.from({ length: 11 }, (_, index) => <i key={index} />)}</div>
              <div className="cost-labels"><span>ساخت سایت</span><span>ماه‌های بعد</span></div>
            </div>
          </article>

          <article className="own-data">
            <h3>{owned.title}</h3>
            <ul>{owned.items.map(item => <li key={item}>{item}</li>)}</ul>
          </article>

          <article className="own-feature">
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
            <Link className="text-link" href="/pricing">دیدن امکانات و قیمت‌ها</Link>
          </article>

          <article className="own-privacy">
            <div>
              <h3>{privacy.title}</h3>
              <p>{privacy.text}</p>
              <p className="privacy-ask">{privacy.ask}</p>
            </div>
            <ul className="privacy-list" aria-hidden="true">
              {rows.map(name => <li key={name}><b>{name}</b><span dir="ltr">09•• ••• ••••</span></li>)}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
