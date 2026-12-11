import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as Trigger } from 'gsap/ScrollTrigger';
import type LenisType from 'lenis';

type Kit = { gsap: typeof Gsap; ScrollTrigger: typeof Trigger; Lenis: typeof LenisType };
type Cleanup = () => void;

let kit: Kit | undefined;
let loading: Promise<Kit> | undefined;

function load() {
  loading ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
    gsap.registerPlugin(ScrollTrigger);
    return (kit = { gsap, ScrollTrigger, Lenis });
  }).catch(error => {
    loading = undefined;
    throw error;
  });
  return loading;
}

/** GSAP را بعد از بالا آمدن صفحه می‌آورد تا نمایش صفحه روی موبایل معطلش نشود. در صفحه‌های بعدی، که دیگر آماده است، همان لحظه اجرا می‌شود.
 *  با «کاهش حرکت» اصلاً دانلود نمی‌شود. */
export function withGsap(run: (kit: Kit) => Cleanup): Cleanup {
  if (kit) return run(kit);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  let stopped = false;
  let cleanup: Cleanup | undefined;
  const start = () => load().then(ready => {
    if (!stopped) cleanup = run(ready);
  }, () => {});
  // سافاری requestIdleCallback ندارد
  const whenIdle = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1000 });
    else setTimeout(start, 200);
  };
  if (document.readyState === 'complete') whenIdle();
  else addEventListener('load', whenIdle, { once: true });

  return () => {
    stopped = true;
    removeEventListener('load', whenIdle);
    cleanup?.();
  };
}
