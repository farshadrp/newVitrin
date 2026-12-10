'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { channels, type ChannelId } from '@/content/site';
import { Phone } from './phone';

gsap.registerPlugin(ScrollTrigger);

type Photos = { story?: string; photo?: string };

/** برشی از مانکن‌های عکس ویترین، به‌جای عکس محصول */
function Coat({ photo, at }: { photo?: string; at: number }) {
  return <span className="coat">{photo && <Image src={photo} alt="" width={1536} height={1024} sizes="900px" style={{ left: `${50 - at * 10.6}%` }} />}</span>;
}

function Screen({ id, story, photo }: { id: ChannelId } & Photos) {
  switch (id) {
    case 'google':
      return (
        <div className="screen screen-google">
          <div className="search-pill">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            خرید مانتو سنتی زنانه
          </div>
          <div className="search-tabs"><b>همه</b><span>تصاویر</span><span>خرید</span><span>ویدیو</span></div>
          <div className="search-hit">
            <div className="search-site"><i /><span>فروشگاه شما<small dir="ltr">yourshop.ir</small></span></div>
            <b>مانتو سنتی گلدوزی، رنگ کرم</b>
            <div className="search-body"><p>۲٬۴۰۰٬۰۰۰ تومان<em>موجود</em></p><Coat photo={photo} at={32} /></div>
          </div>
          <div className="search-photos"><Coat photo={photo} at={39.3} /><Coat photo={photo} at={46.3} /><Coat photo={photo} at={69.8} /></div>
        </div>
      );
    case 'instagram':
      return (
        <div className="screen screen-story">
          {story && <Image src={story} alt="" fill sizes="320px" />}
          <div className="story-bars"><i /><i /><i /></div>
          <b className="story-name">فروشگاه شما</b>
          <span className="story-link">خرید همین لباس</span>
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
          <div className="push"><i /><span><b>موجود شد!</b>مانتویی که منتظرش بودید، دوباره آمد.</span></div>
        </div>
      );
    case 'torob':
      return (
        <div className="screen screen-torob">
          <Coat photo={photo} at={32} />
          <b>مانتو سنتی گلدوزی، رنگ کرم</b>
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

const darkScreens: ChannelId[] = ['instagram', 'push'];

export function Channels(photos: Photos) {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => {
      trigger.current = ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * 2.4}`,
        pin: true,
        onUpdate: self => setActive(Math.min(channels.length - 1, Math.floor(self.progress * channels.length))),
      });
      return () => { trigger.current = null; };
    });
    return () => media.revert();
  }, []);

  function choose(index: number) {
    const pin = trigger.current;
    if (pin) window.scrollTo({ top: pin.start + ((index + 0.5) / channels.length) * (pin.end - pin.start), behavior: 'smooth' });
    else setActive(index);
  }

  return (
    <section id="channels" className="channels" ref={root} aria-labelledby="channels-title">
      <div className="shell channels-layout">
        <div>
          <h2 id="channels-title">مشتری هرجا باشد، راهش به ویترین شما می‌رسد</h2>
          <ul className="channel-list">
            {channels.map((channel, index) => (
              <li key={channel.id} data-active={index === active || undefined}>
                <button type="button" aria-expanded={index === active} onClick={() => choose(index)}>
                  {channel.title}{channel.enamad && <span className="tag">بعد از اینماد</span>}
                </button>
                <div className="channel-text" inert={index !== active}>
                  <div>
                    <p>{channel.text}</p>
                    <div className="channel-inline" aria-hidden="true"><Screen id={channel.id} {...photos} /></div>
                  </div>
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
    </section>
  );
}
