'use client';

import { useRef, useState } from 'react';

type Row = Record<string, string | number | boolean | null>;
type Field = { key: string; label: string; type?: 'text' | 'area' | 'number' | 'check' | 'select'; wide?: boolean; options?: [string, string][]; required?: boolean; maxLength?: number; min?: number; max?: number; step?: number };
type Props = {
  name: string; items: Row[]; fields: Field[]; titleKey: string;
  groupKey?: string; priceKey?: string; blank?: Row; addLabel?: string;
  /** بدون افزودن، حذف و جابه‌جایی */
  fixed?: boolean;
};

/** فهرست قابل ویرایش؛ همه ردیف‌ها به‌صورت JSON در یک فیلد مخفی فرستاده می‌شوند. */
export function ListEditor({ name, items, fields, titleKey, groupKey, priceKey, blank, addLabel, fixed }: Props) {
  const next = useRef(items.length);
  const [rows, setRows] = useState(() => items.map((value, uid) => ({ uid, value, fresh: false })));

  const change = (uid: number, key: string, value: Row[string]) =>
    setRows(current => current.map(row => (row.uid === uid ? { ...row, value: { ...row.value, [key]: value } } : row)));
  const move = (index: number, step: number) => setRows(current => {
    const copy = [...current];
    const target = index + step;
    if (target < 0 || target >= copy.length) return current;
    [copy[index], copy[target]] = [copy[target]!, copy[index]!];
    return copy;
  });

  return (
    <div className="list">
      <input type="hidden" name={name} value={JSON.stringify(rows.map(row => row.value))} />
      {rows.map(({ uid, value, fresh }, index) => (
        <details key={uid} open={fresh}>
          <summary>
            <b>{String(value[titleKey] || 'بدون عنوان')}</b>
            {groupKey && <span>{String(value[groupKey])}</span>}
            {priceKey && <span className="list-price">{value.included ? 'داخل پایه' : value[priceKey] === null ? 'در مشاوره' : `${Number(value[priceKey]).toLocaleString('fa-IR')} میلیون`}</span>}
          </summary>
          <div className="cols">
            {fields.map(({ key, label, type = 'text', wide, options, required, maxLength, min = 0, max, step }) => {
              const current = value[key];
              if (type === 'check') return <label key={key} className="switch"><input type="checkbox" checked={Boolean(current)} onChange={event => change(uid, key, event.target.checked)} />{label}</label>;
              return (
                <label key={key} className={wide ? 'wide' : undefined}>{label}
                  {type === 'area' ? <textarea rows={3} required={required} maxLength={maxLength} value={String(current ?? '')} onChange={event => change(uid, key, event.target.value)} />
                    : type === 'select' ? <select value={String(current)} onChange={event => change(uid, key, event.target.value)}>{options?.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select>
                    : type === 'number' ? <input type="number" min={min} max={max} step={step ?? 'any'} required={required} dir="ltr" value={current === null ? '' : String(current)} onChange={event => change(uid, key, event.target.value === '' ? null : Number(event.target.value))} />
                    : <input required={required} maxLength={maxLength} value={String(current ?? '')} onChange={event => change(uid, key, event.target.value)} />}
                </label>
              );
            })}
          </div>
          {!fixed && (
            <div className="list-tools">
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>بالاتر</button>
              <button type="button" disabled={index === rows.length - 1} onClick={() => move(index, 1)}>پایین‌تر</button>
              <button type="button" className="danger" onClick={() => setRows(current => current.filter(row => row.uid !== uid))}>حذف</button>
            </div>
          )}
        </details>
      ))}
      {!fixed && blank && <button type="button" className="list-add" onClick={() => { const uid = next.current++; setRows(current => [...current, { uid, value: blank, fresh: true }]); }}>+ {addLabel}</button>}
    </div>
  );
}
