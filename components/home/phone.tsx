import type { ReactNode } from 'react';

type Props = { className?: string; light?: boolean; children: ReactNode };

/** قاب گوشی: بدنهٔ فلزی، دکمه‌های کناری، بریدگی دوربین و نوار وضعیت. light یعنی متن نوار وضعیت سفید باشد. */
export function Phone({ className = '', light, children, ...rest }: Props & Record<`data-${string}`, unknown>) {
  return (
    <div className={`phone ${className}`} {...rest}>
      <i className="phone-key phone-key-power" /><i className="phone-key phone-key-up" /><i className="phone-key phone-key-down" />
      <div className="phone-screen">
        {children}
        <div className="phone-status" data-light={light || undefined} dir="ltr" aria-hidden="true">
          <span>9:41</span>
          <svg viewBox="0 0 62 14" width="56" height="13" fill="currentColor">
            <path d="M0 9h3v4H0zM5 6.5h3V13H5zM10 4h3v9h-3zM15 1h3v12h-3z" />
            <path d="M31 2.2c2.6 0 5 1 6.8 2.7l-1.6 1.7A7.500 7.500 0 0 0 31 4.500c-2 0-3.900.8-5.200 2.100l-1.600-1.700A9.800 9.800 0 0 1 31 2.200zm0 4.600c1.400 0 2.600.5 3.600 1.400L31 12 27.400 8.200C28.400 7.300 29.600 6.800 31 6.800z" />
            <path d="M44 1.500h13a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H44a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3zm0 1.200a1.800 1.800 0 0 0-1.800 1.800v5A1.800 1.800 0 0 0 44 11.300h13a1.800 1.800 0 0 0 1.800-1.800v-5A1.800 1.800 0 0 0 57 2.700zM60.700 5.200c.8.300 1.300 1 1.300 1.800s-.5 1.500-1.300 1.800z" />
            <rect x="43.400" y="3.900" width="14.200" height="6.200" rx="1.300" />
          </svg>
        </div>
        <i className="phone-island" /><i className="phone-home" data-light={light || undefined} />
      </div>
    </div>
  );
}
