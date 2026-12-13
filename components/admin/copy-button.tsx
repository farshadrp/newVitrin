'use client';

import { useState } from 'react';

/** دکمه‌ی کپی؛ تا دو ثانیه «کپی شد» نشان می‌دهد. */
export function CopyButton({ text, label = 'کپی' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="copy-button" data-done={done ? '' : undefined} onClick={async () => {
      await navigator.clipboard.writeText(text).catch(() => undefined);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    }}>
      {done ? 'کپی شد ✓' : label}
    </button>
  );
}
