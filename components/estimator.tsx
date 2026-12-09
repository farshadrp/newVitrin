'use client';

import { useState } from 'react';
import { language, pricing } from '../content/pricing';

type Purpose = keyof typeof pricing;
const purposes = Object.keys(pricing) as Purpose[];
const format = new Intl.NumberFormat('fa-IR');
const amount = (price: number) => `${format.format(price)} میلیون تومان`;

export function Estimator() {
  const [purpose, setPurpose] = useState<Purpose>('intro');
  const [selected, setSelected] = useState<string[]>([]);
  const [languages, setLanguages] = useState(0);
  const plan = pricing[purpose];
  const total = plan.base === null ? null : plan.base
    + plan.options.reduce((sum, option) => sum + (selected.includes(option.id) ? option.price : 0), 0)
    + (purpose === 'intro' ? languages * language.price : 0);

  return (
    <div className="estimator">
      <fieldset>
        <legend>نوع وب‌سایت</legend>
        <div className="plans">
          {purposes.map(id => (
            <label key={id} className="plan">
              <input type="radio" name="purpose" checked={purpose === id} onChange={() => {
                setPurpose(id);
                setSelected([]);
                setLanguages(0);
              }} />
              <span>{pricing[id].title}</span>
              <small>{pricing[id].base === null ? 'برآورد اختصاصی' : amount(pricing[id].base)}</small>
            </label>
          ))}
        </div>
      </fieldset>
      {total !== null && (
        <fieldset className="options">
          <legend>امکانات تکمیلی</legend>
          {plan.options.map(option => (
            <label className="option" key={option.id}>
              <input type="checkbox" checked={selected.includes(option.id)} onChange={event => {
                const checked = event.target.checked;
                setSelected(items => checked ? [...items, option.id] : items.filter(id => id !== option.id));
              }} />
              <span>{option.label}</span><small>{amount(option.price)}</small>
            </label>
          ))}
          {purpose === 'intro' && (
            <label className="option">
              <select value={languages} onChange={event => setLanguages(Number(event.target.value))}>
                {Array.from({ length: language.max + 1 }, (_, index) => (
                  <option key={index} value={index}>{format.format(index)}</option>
                ))}
              </select>
              <span>تعداد زبان اضافه</span><small>هر زبان {amount(language.price)}</small>
            </label>
          )}
        </fieldset>
      )}
      <div className="total">
        <span>برآورد اولیه</span>
        <output aria-live="polite">{total === null ? 'پس از بررسی نیازهای پروژه' : amount(total)}</output>
      </div>
    </div>
  );
}
