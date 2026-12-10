'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll() {
  const pathname = usePathname();

  // با هر صفحه از نو ساخته می‌شود تا حرکت نیمه‌کاره صفحه قبل، صفحه تازه را پایین نبرد
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ lerp: 0.1, anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, [pathname]);

  // فونت بعد از پرش به #بخش می‌رسد و ارتفاع‌ها کمی عوض می‌شود؛ اگر کاربر هنوز همان‌جاست، دوباره دقیقش می‌کنیم
  useLayoutEffect(() => {
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    let moved = false;
    const stop = () => { moved = true; };
    inputs.forEach(name => window.addEventListener(name, stop, { once: true, passive: true }));
    const timer = setTimeout(() => document.fonts.ready.then(() => {
      if (!moved && Math.abs(target.getBoundingClientRect().top) < 500) target.scrollIntoView({ behavior: 'instant' });
    }), 300);
    return () => {
      stop();
      clearTimeout(timer);
      inputs.forEach(name => window.removeEventListener(name, stop));
    };
  }, [pathname]);
  return null;
}

/** دست‌نویس‌ها با اسکرول، از راست به چپ نوشته می‌شوند؛ چه دست‌خط عکسی (.ink) چه متن معمولی. */
export function HandWriting() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-write]').forEach(element => {
        const ink = element.querySelector('.ink');
        const scrollTrigger = { trigger: element, start: 'clamp(top 92%)', end: 'clamp(top 52%)', scrub: 0.5 };
        if (ink) gsap.fromTo(ink, { '--p': 0 }, { '--p': 100, ease: 'none', scrollTrigger });
        else gsap.fromTo(element, { clipPath: 'inset(-40% 0% -40% 100%)' }, { clipPath: 'inset(-40% -5% -40% -5%)', ease: 'none', scrollTrigger });
      });
    });
    return () => media.revert();
  }, []);
  return null;
}
