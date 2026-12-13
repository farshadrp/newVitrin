import type { CSSProperties } from 'react';
import { inks } from '@/content/inks';

/** متن دست‌نویس: اگر دست‌خط واقعی داشته باشیم همان می‌آید، وگرنه همان متن با فونت سایت. خود متن برای گوگل و صفحه‌خوان می‌ماند. */
export function Hand({ children }: { children: string }) {
  const ink = inks[children];
  if (!ink) return <>{children}</>;
  return (
    <span className="ink" style={{ '--w': ink.width, '--h': ink.height, '--src': `url(${ink.src})` } as CSSProperties}>
      <span>{children}</span>
    </span>
  );
}
