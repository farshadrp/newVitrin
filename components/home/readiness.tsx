'use client';

import { useState } from 'react';
import { readiness } from '@/content/site';

/** مشتری خودش می‌سنجد وقت هزینه کردن برای سایت رسیده یا نه. */
export function Readiness() {
  const [checked, setChecked] = useState<boolean[]>(readiness.items.map(() => false));
  const count = checked.filter(Boolean).length;
  const result = count === 0 ? readiness.start : count < readiness.items.length ? readiness.wait : readiness.go;

  return (
    <div className="readiness">
      <h3>{readiness.title}</h3>
      <ul>
        {readiness.items.map((item, index) => (
          <li key={item}>
            <label>
              <input type="checkbox" checked={checked[index]} onChange={() => setChecked(checked.map((value, i) => (i === index ? !value : value)))} />
              {item}
            </label>
          </li>
        ))}
      </ul>
      <p className="readiness-result" role="status">{result}</p>
      {count > 0 && <a className="button" href="#consultation">مشاوره رایگان</a>}
    </div>
  );
}
