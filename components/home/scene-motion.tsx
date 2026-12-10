'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** مغازه با اسکرول کوچک می‌شود، روی تهران می‌نشیند و شهرها یکی‌یکی روشن می‌شوند.
 *  بدون جاوااسکریپت یا با «کاهش حرکت»، همان دو بخش زیر هم نمایش داده می‌شوند. */
export function SceneMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;
    const media = gsap.matchMedia(section);

    media.add('(prefers-reduced-motion: no-preference)', () => {
      section.classList.add('is-pinned');
      const stage = section.querySelector<HTMLElement>('.scene-stage')!;
      const home = section.querySelector<SVGElement>('[data-home]')!;
      const offset = (axis: 'x' | 'y') => {
        const target = home.getBoundingClientRect();
        const box = stage.getBoundingClientRect();
        return axis === 'x'
          ? target.left + target.width / 2 - (box.left + box.width / 2)
          : target.top + target.height / 2 - (box.top + box.height / 2);
      };

      const circle = (size: 'cover' | 'shop') => {
        const { clientWidth: w, clientHeight: h } = stage;
        const radius = size === 'cover' ? Math.hypot(w / 2, h * 0.6) : Math.min(w * 0.47, h * 0.4);
        return `circle(${Math.ceil(radius)}px at 50% 60%)`;
      };

      gsap.set('[data-map]', { autoAlpha: 0 });
      gsap.set('[data-phone]', { yPercent: 130 });
      gsap.set('[data-order]', { autoAlpha: 0, y: -40, scale: 0.92 });
      gsap.set('[data-arc]', { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set('[data-light], [data-label], [data-home-glow]', { opacity: 0 });

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${window.innerHeight * 3.4}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .to('[data-hero-copy]', { autoAlpha: 0, y: -60, duration: 0.6 }, 0.05)
        .to('[data-map]', { autoAlpha: 1, duration: 0.7 }, 0.5)
        .to('[data-frame]', {
          x: () => offset('x'),
          y: () => offset('y'),
          scale: 0.025,
          duration: 1.4,
          ease: 'power2.inOut',
        }, 0.1)
        // قاب با clip-path دایره می‌شود، چون border-radius روی قاب مستطیل بیضی می‌سازد
        .fromTo('[data-frame]', { clipPath: () => circle('cover') }, {
          clipPath: () => circle('shop'),
          duration: 0.8,
          ease: 'power2.out',
        }, 0.05)
        .to('[data-frame]', { autoAlpha: 0, duration: 0.15 }, 1.45)
        .fromTo('[data-map-note] .ink, [data-map-note]:not(:has(.ink))', { '--p': 0 }, { '--p': 100, duration: 0.9 }, 0.8)
        .to('[data-home-glow]', { opacity: 1, duration: 0.2 }, 1.4)
        .to('[data-phone]', { yPercent: 0, duration: 0.5, ease: 'power2.out' }, 1.6);

      gsap.utils.toArray<SVGGElement>('[data-city]', section).forEach((city, index) => {
        const at = 1.95 + index * 0.24;
        timeline
          .to(city.querySelectorAll('[data-light], [data-label]'), { opacity: 1, duration: 0.14 }, at)
          .to(city.querySelector('[data-arc]'), { strokeDashoffset: 0, duration: 0.3 }, at + 0.06);
        const order = section.querySelector(`[data-order="${city.dataset.city}"]`);
        if (order) timeline.to(order, { autoAlpha: 1, y: 0, scale: 1, duration: 0.26, ease: 'power2.out' }, at + 0.2);
      });
      timeline.to({}, { duration: 0.5 });

      return () => section.classList.remove('is-pinned');
    });

    return () => media.revert();
  }, []);

  return <section className="scene" ref={root}><div className="scene-stage">{children}</div></section>;
}
