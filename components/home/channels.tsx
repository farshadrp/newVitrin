'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { channels, type ChannelId } from '../../content/site';

gsap.registerPlugin(ScrollTrigger);

function Screen({ id, story }: { id: ChannelId; story?: string }) {
  switch (id) {
    case 'google':
      return (
        <div className="screen screen-google">
          <div className="search-pill">خرید مانتو لینن تابستانی</div>
          <div className="search-hit is-first"><small>فروشگاه شما</small><b>مانتو لینن تابستانی، رنگ کرم</b><span>۲٬۴۰۰٬۰۰۰ تومان، موجود</span></div>
          <div className="search-hit is-ghost"><i /><i /><i /></div>
          <div className="search-hit is-ghost"><i /><i /><i /></div>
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
          <small>پیامک فروشگاه شما</small>
          <p>پرداخت شما تأیید شد. سفارش در حال بسته‌بندی است.</p>
          <p>سفارش شما ارسال شد. کد رهگیری پست را در حساب کاربری ببینید.</p>
        </div>
      );
    case 'push':
      return (
        <div className="screen screen-push">
          <div className="push"><b>موجود شد!</b><span>مانتویی که منتظرش بودید، دوباره آمد.</span></div>
          <div className="app-grid">{Array.from({ length: 11 }, (_, index) => <i key={index} />)}<i className="is-shop" /></div>
        </div>
      );
    case 'torob':
      return (
        <div className="screen screen-torob">
          <div className="swatch" /><b>مانتو لینن تابستانی</b>
          <div className="price-row is-first"><span>فروشگاه شما</span><b>۲٬۴۰۰٬۰۰۰</b></div>
          <div className="price-row"><span>فروشگاه دیگر</span><b>۲٬۵۹۰٬۰۰۰</b></div>
          <div className="price-row"><span>فروشگاه دیگر</span><b>۲٬۷۵۰٬۰۰۰</b></div>
        </div>
      );
    case 'installment':
      return (
        <div className="screen screen-torob">
          <b>پرداخت در ۴ قسط</b>
          {['امروز', 'ماه بعد', 'دو ماه بعد', 'سه ماه بعد'].map((label, index) => (
            <div key={label} className={`price-row${index ? '' : ' is-first'}`}><span>{label}</span><b>۶۰۰٬۰۰۰</b></div>
          ))}
        </div>
      );
  }
}

export function Channels({ story }: { story?: string }) {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)', () => {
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
                  {channel.title}{channel.soon && <span className="tag">به‌زودی</span>}
                </button>
                <div className="channel-text" inert={index !== active}>
                  <div>
                    <p>{channel.text}</p>
                    <div className="channel-inline" aria-hidden="true"><Screen id={channel.id} story={story} /></div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="phone channels-phone" aria-hidden="true">
          <div className="phone-screen">
            {channels.map((channel, index) => (
              <div key={channel.id} className="screen-wrap" data-active={index === active || undefined}><Screen id={channel.id} story={story} /></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
