'use client';

import Image from 'next/image';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { ScrollTrigger } from 'gsap/ScrollTrigger';
import { channels, type ChannelId } from '@/content/site';
import { Hand } from '@/components/hand';
import { withGsap } from '@/components/with-gsap';
import { Phone } from './phone';

type Photos = { story?: string; photo?: string };

/** برشی از عکس ویترین به‌جای عکس محصول؛ x و y و w به پیکسل عکس اصلی (1536×1024) */
function Crop({ photo, x, y, w }: { photo?: string; x: number; y: number; w: number }) {
  return (
    <span className="crop">
      {photo && <Image src={photo} alt="" width={1536} height={1024} sizes="1536px" style={{ width: `${153600 / w}%`, left: `${(-100 * x) / w}%`, transform: `translateY(${(-100 * y) / 1024}%)` }} />}
    </span>
  );
}

function Screen({ id, story, photo }: { id: ChannelId } & Photos) {
  switch (id) {
    case 'google':
      return (
        <div className="screen screen-google">
          <div className="search-pill">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            خرید قهوه‌ساز خانگی
          </div>
          <div className="search-tabs"><b>همه</b><span>تصاویر</span><span>خرید</span><span>ویدیو</span></div>
          <div className="search-hit">
            <div className="search-site"><i /><span>فروشگاه شما<small dir="ltr">yourshop.ir</small></span></div>
            <b>قهوه‌ساز خانگی استیل</b>
            <div className="search-body"><p>۱۲٬۴۰۰٬۰۰۰ تومان<em>موجود</em></p><Crop photo={photo} x={655} y={585} w={95} /></div>
          </div>
          <div className="search-photos"><Crop photo={photo} x={650} y={592} w={112} /><Crop photo={photo} x={646} y={676} w={122} /><Crop photo={photo} x={646} y={748} w={122} /></div>
        </div>
      );
    case 'instagram':
      return (
        <div className="screen screen-story">
          {story && <Image src={story} alt="" fill sizes="320px" />}
          <div className="story-bars"><i /><i /><i /></div>
          <b className="story-name">فروشگاه شما</b>
          <span className="story-link">خرید از سایت</span>
        </div>
      );
    case 'sms':
      return (
        <div className="screen screen-sms">
          <div className="sms-head"><i />فروشگاه شما</div>
          <p>پرداخت شما تأیید شد. سفارش در حال بسته‌بندی است.<small>امروز، ۱۰:۱۲</small></p>
          <p>سفارش شما ارسال شد. کد رهگیری پست را در حساب کاربری ببینید.<small>امروز، ۱۷:۴۰</small></p>
        </div>
      );
    case 'push':
      return (
        <div className="screen screen-push">
          <div className="lock-time">۹:۴۱<small>پنجشنبه ۱۹ آذر</small></div>
          <div className="push"><i /><span><b>موجود شد!</b>کالایی که منتظرش بودید، دوباره آمد.</span></div>
        </div>
      );
    case 'torob':
      return (
        <div className="screen screen-torob">
          <Crop photo={photo} x={541} y={606} w={88} />
          <b>ساعت مچی، بند استیل</b>
          <div className="price-row is-first"><span>فروشگاه شما</span><b>۲٬۴۰۰٬۰۰۰</b></div>
          <div className="price-row"><span>فروشگاه دیگر</span><b>۲٬۵۹۰٬۰۰۰</b></div>
          <div className="price-row"><span>فروشگاه دیگر</span><b>۲٬۷۵۰٬۰۰۰</b></div>
        </div>
      );
    case 'installment':
      return (
        <div className="screen screen-torob">
          <b className="installment-title">پرداخت در ۴ قسط</b>
          {['امروز', 'ماه بعد', 'دو ماه بعد', 'سه ماه بعد'].map((label, index) => (
            <div key={label} className={`price-row${index ? '' : ' is-first'}`}><span>{label}</span><b>۶۰۰٬۰۰۰</b></div>
          ))}
        </div>
      );
  }
}

const icons: Record<ChannelId, ReactNode> = {
  google: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><path d="M16.5 7.5h.01" /></>,
  sms: <><path d="M5.5 5h13A1.5 1.5 0 0 1 20 6.5v9a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V17h-1A1.5 1.5 0 0 1 4 15.5v-9A1.5 1.5 0 0 1 5.5 5z" /><path d="M8.5 9.5h7M11 13h4.5" /></>,
  push: <><path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5L19 18H5z" /><path d="M10.3 20.5h3.4" /></>,
  torob: <><path d="M4 12.2V5.5A1.5 1.5 0 0 1 5.5 4h6.7L20 11.8a1.4 1.4 0 0 1 0 2L13.8 20a1.4 1.4 0 0 1-2 0z" /><path d="M8.3 8.3h.01" /></>,
  installment: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4M9 15.3l2 2 4-4" /></>,
};

const darkScreens: ChannelId[] = ['instagram', 'push'];

export function Channels(photos: Photos) {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => withGsap(({ gsap, ScrollTrigger }) => {
    const section = root.current;
    if (!section) return () => {};
    const stage = section.querySelector<HTMLElement>('.channels-stage')!;
    const media = gsap.matchMedia();
    // چسبیدن بخش با position: sticky در globals.css است
    media.add('(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)', () => {
      trigger.current = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${section.offsetHeight - stage.offsetHeight}`,
        onUpdate: self => setActive(Math.min(channels.length - 1, Math.floor(self.progress * channels.length))),
      });
      return () => { trigger.current = null; };
    });
    return () => media.revert();
  }), []);

  // موبایل: گوشی‌ای که وسط ردیف است فعال می‌شود
  useEffect(() => {
    const list = rail.current;
    if (!list) return;
    const items = [...list.children];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(items.indexOf(entry.target));
    }, { root: list, rootMargin: '0px -49% 0px -49%' });
    items.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  function slide(index: number) {
    const list = rail.current;
    const item = list?.children[index];
    if (!list || !item) return;
    const from = list.getBoundingClientRect();
    const to = item.getBoundingClientRect();
    list.scrollBy({ left: to.left + to.width / 2 - (from.left + from.width / 2) });
  }

  function choose(index: number) {
    const pin = trigger.current;
    if (pin) window.scrollTo({ top: pin.start + ((index + 0.5) / channels.length) * (pin.end - pin.start), behavior: 'smooth' });
    else setActive(index);
  }

  return (
    <section id="channels" className="channels" ref={root} aria-labelledby="channels-title">
      <div className="channels-stage"><div className="shell channels-layout">
        <div>
          <h2 id="channels-title" className="hand hand-xl" data-write><Hand>مشتری از کجا پیدایتان می‌کند؟</Hand></h2>
          <ul className="channel-list">
            {channels.map((channel, index) => (
              <li key={channel.id} data-active={index === active || undefined}>
                <button type="button" aria-expanded={index === active} onClick={() => choose(index)}>
                  <span className="channel-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{icons[channel.id]}</svg>
                  </span>
                  {channel.title}{channel.enamad && <span className="tag">بعد از اینماد</span>}
                </button>
                <div className="channel-text" inert={index !== active}>
                  <div><p>{channel.text}</p></div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="channels-figure" aria-hidden="true">
          <Phone className="channels-phone" light={darkScreens.includes(channels[active]!.id)}>
            {channels.map((channel, index) => (
              <div key={channel.id} className="screen-wrap" data-active={index === active || undefined}><Screen id={channel.id} {...photos} /></div>
            ))}
          </Phone>
        </div>
      </div>
        <div className="channel-slider">
          <ul className="channel-rail" ref={rail} tabIndex={0} aria-labelledby="channels-title">
            {channels.map((channel, index) => (
              <li key={channel.id} data-active={index === active || undefined}>
                <div aria-hidden="true"><Phone light={darkScreens.includes(channel.id)}><Screen id={channel.id} {...photos} /></Phone></div>
                <h3>{channel.title}</h3>
                {channel.enamad && <span className="tag">بعد از اینماد</span>}
                <p>{channel.text}</p>
              </li>
            ))}
          </ul>
          <div className="channel-dots">
            {channels.map((channel, index) => (
              <button key={channel.id} type="button" aria-label={channel.title} aria-current={index === active || undefined} onClick={() => slide(index)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
