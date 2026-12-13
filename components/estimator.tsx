'use client';

import { useState } from 'react';
import type { Feature, PlanId, Pricing } from '@/content/pricing';
import { estimate, fa, million, type Selection } from '@/lib/estimate';
import { LeadForm } from './lead-form';

const groupsOf = (features: Feature[]) =>
  [...new Set(features.map(feature => feature.group))].map(name => ({ name, items: features.filter(feature => feature.group === name) }));

export function Estimator({ pricing, phone, telegram }: { pricing: Pricing; phone: string; telegram: string }) {
  const [planId, setPlanId] = useState<PlanId>(pricing.plans[0]?.id ?? 'shop');
  const [selection, setSelection] = useState<Selection>({});
  const { plan, lines, total, hasUnpriced } = estimate(pricing, planId, selection);

  const features = pricing.features.filter(feature => feature.plan === planId);
  const included = features.filter(feature => feature.included);
  const addons = groupsOf(features.filter(feature => !feature.included));
  const set = (id: string, count: number) => setSelection(current => ({ ...current, [id]: count }));
  const totalText = total === null ? 'بعد از گفت‌وگو' : million(total);

  return (
    <div className="quote">
      <div>
        <fieldset className="plans">
          <legend>چه سایتی می‌خواهید؟</legend>
          {pricing.plans.map(item => (
            <label key={item.id} className="plan">
              <input type="radio" name="plan-choice" checked={item.id === planId} onChange={() => setPlanId(item.id)} />
              <b>{item.title}</b>
              <span>{item.text}</span>
              <strong>{item.price === null ? 'قیمت بعد از گفت‌وگو' : `از ${million(item.price)}`}</strong>
            </label>
          ))}
        </fieldset>

        {included.length > 0 && (
          <section className="quote-block">
            <h2>این {fa(included.length)} امکان داخل قیمت پایه است</h2>
            <div className="included">
              {groupsOf(included).map((group, index) => (
                <details key={group.name} open={index === 0}>
                  <summary>{group.name}<span>{fa(group.items.length)} امکان</span></summary>
                  <ul>{group.items.map(item => <li key={item.id}><b>{item.title}</b><span>{item.text}</span></li>)}</ul>
                </details>
              ))}
            </div>
          </section>
        )}

        {addons.length > 0 && (
          <section className="quote-block">
            <h2>چه چیزی به ویترین اضافه کنیم؟</h2>
            <p className="quote-hint">امکانات «سفارشی» مخصوص شما ساخته می‌شوند.</p>
            {addons.map(group => (
              <fieldset key={group.name} className="addons">
                <legend>{group.name}</legend>
                {group.items.map(item => {
                  const count = selection[item.id] ?? 0;
                  return (
                    <div key={item.id} className="addon" data-on={count > 0 || undefined}>
                      <label>
                        <input type="checkbox" checked={count > 0} onChange={event => set(item.id, event.target.checked ? 1 : 0)} />
                        <span><b>{item.title}{!item.ready && <>{' '}<em>سفارشی</em></>}</b><small>{item.text}</small></span>
                      </label>
                      <div className="addon-price">
                        <span>{item.price === null ? 'قیمت در مشاوره' : item.price === 0 ? 'رایگان' : `${fa(item.price)} میلیون`}</span>
                        {item.max > 1 && count > 0 && (
                          <span className="stepper">
                            <button type="button" aria-label={`یکی بیشتر: ${item.title}`} disabled={count >= item.max} onClick={() => set(item.id, count + 1)}>+</button>
                            <output>{fa(count)}</output>
                            <button type="button" aria-label={`یکی کمتر: ${item.title}`} onClick={() => set(item.id, count - 1)}>−</button>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </fieldset>
            ))}
          </section>
        )}

        {planId === 'custom' && (
          <section className="quote-block">
            <h2>اول باید بشنویم چه می‌خواهید</h2>
            <p className="quote-hint">نام و شماره‌تان را بگذارید. بعد از یک گفت‌وگوی کوتاه، برآورد را می‌فرستیم.</p>
          </section>
        )}
      </div>

      <aside className="receipt" id="receipt" aria-label="پیش‌فاکتور">
        <div className="receipt-paper" data-lenis-prevent="">
          <h2>پیش‌فاکتور</h2>
          <ul>
            <li><span>{plan?.title}</span><b>{plan?.price == null ? 'توافقی' : `${fa(plan.price)} میلیون`}</b></li>
            {lines.map(line => (
              <li key={line.id}>
                <span>{line.title}{line.count > 1 && ` × ${fa(line.count)}`}</span>
                <b>{line.price === null ? 'در مشاوره' : line.price === 0 ? 'رایگان' : `${fa(line.price)} میلیون`}</b>
                <button type="button" aria-label={`حذف ${line.title}`} onClick={() => set(line.id, 0)}>×</button>
              </li>
            ))}
          </ul>
          <p className="receipt-total"><span>برآورد اولیه</span><output aria-live="polite">{totalText}</output></p>
          {hasUnpriced && <p className="receipt-note">به‌علاوه مواردی که قیمتشان در مشاوره روشن می‌شود.</p>}
          <LeadForm phone={phone} telegram={telegram} submitLabel="فرستادن پیش‌فاکتور">
            <input type="hidden" name="plan" value={planId} />
            <input type="hidden" name="selection" value={JSON.stringify(selection)} />
          </LeadForm>
        </div>
      </aside>

      <a className="quote-bar" href="#receipt"><span>برآورد اولیه<b>{totalText}</b></span><span className="button">دیدن پیش‌فاکتور</span></a>
    </div>
  );
}
