'use client';

import { useLayoutEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll() {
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
  }, []);
  return null;
}

/** دست‌نویس‌ها هنگام رسیدن اسکرول، از راست به چپ نوشته می‌شوند. */
export function HandWriting() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-write]').forEach(element => {
        gsap.fromTo(element, { clipPath: 'inset(-40% 0% -40% 100%)' }, {
          clipPath: 'inset(-40% -5% -40% -5%)',
          duration: 1.6,
          ease: 'power1.inOut',
          scrollTrigger: { trigger: element, start: 'top 82%', once: true },
        });
      });
    });
    return () => media.revert();
  }, []);
  return null;
}
