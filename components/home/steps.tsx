'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { steps } from '@/content/site';

gsap.registerPlugin(ScrollTrigger);

/** فلش با اسکرول از مرحله اول تا آخر می‌دود و هر مرحله را سر راهش روشن می‌کند.
 *  بدون جاوااسکریپت یا با «کاهش حرکت»، مسیر از اول کامل و همه مرحله‌ها روشن‌اند. */
export function Steps() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const run = root.current;
    if (!run) return;
    const track = run.querySelector<HTMLElement>('.steps-track')!;
    const items = gsap.utils.toArray<HTMLElement>('.steps li', run);
    const media = gsap.matchMedia();

    media.add({
      wide: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
      tall: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
    }, context => {
      const wide = context.conditions!.wide;
      const state = { p: 0 };
      let marks: number[] = [];
      let last = 0;

      // جای هر مرحله روی مسیر، بین صفر و یک
      const measure = () => {
        const line = track.getBoundingClientRect();
        marks = items.map(item => {
          const box = item.getBoundingClientRect();
          return wide ? (line.right - box.right) / line.width : (box.top - line.top) / line.height;
        });
      };
      const draw = () => {
        // خط‌های سرعت فقط وقتی فلش جلو می‌رود پشتش کشیده می‌شوند
        run.style.setProperty('--v', String(gsap.utils.clamp(0, 1, (state.p - last) * 80)));
        run.style.setProperty('--run', String(state.p));
        last = state.p;
        items.forEach((item, index) => item.classList.toggle('is-on', state.p > 0.005 && state.p >= marks[index]! - 0.01));
      };

      run.classList.add('is-running');
      measure();
      draw();
      ScrollTrigger.addEventListener('refresh', measure);

      gsap.to(state, {
        p: 1,
        ease: wide ? 'power1.in' : 'none',
        onUpdate: draw,
        scrollTrigger: {
          trigger: run,
          start: wide ? 'top 82%' : 'top 72%',
          end: wide ? 'top 48%' : 'bottom 62%',
          scrub: 0.25,
          onScrubComplete: () => run.style.setProperty('--v', '0'),
        },
      });

      return () => {
        ScrollTrigger.removeEventListener('refresh', measure);
        run.classList.remove('is-running');
        run.style.removeProperty('--run');
        run.style.removeProperty('--v');
        items.forEach(item => item.classList.remove('is-on'));
      };
    });
    return () => media.revert();
  }, []);

  return (
    <div className="steps-run" ref={root}>
      <div className="steps-track" aria-hidden="true">
        <i className="steps-fill" />
        <span className="steps-runner">
          <i /><i /><i />
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 5 6 16l12 11" /></svg>
        </span>
      </div>
      <ol className="steps">
        {steps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}
      </ol>
    </div>
  );
}
