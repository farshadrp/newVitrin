import Image from 'next/image';
import { cities, defaultSettings, sampleNote, tehran, type Settings } from '@/content/site';
import { media } from '@/lib/media';
import { iranPath } from './iran-path';
import { Phone } from './phone';
import { SceneMotion } from './scene-motion';
import { ShopArt } from './shop-art';

const orders = cities.filter(city => city.order);

/** خمِ ملایم از شهر تا تهران */
function arc({ x, y }: { x: number; y: number }) {
  const midX = (x + tehran.x) / 2;
  const midY = Math.min(y, tehran.y) - 40;
  return `M${x} ${y}Q${midX} ${midY} ${tehran.x} ${tehran.y}`;
}

export function Scene({ settings }: { settings: Settings }) {
  const wide = media('hero-wide-variety').image;
  const mobile = media('hero-mobile-variety').image ?? wide;

  return (
    <SceneMotion>
      <div className="scene-hero">
        <div className="scene-frame" data-frame aria-hidden="true">
          {wide ? (
            <>
              <Image className="only-wide" src={wide} alt="" fill sizes="100vw" fetchPriority="high" />
              <Image className="only-mobile" src={mobile ?? wide} alt="" fill sizes="100vw" fetchPriority="high" />
            </>
          ) : (
            <><div className="street" /><ShopArt /></>
          )}
        </div>
        <div className="scene-copy" data-hero-copy>
          <h1>{settings.heroTitleA} <span>{settings.heroTitleB}</span></h1>
          <p>{settings.heroLead}</p>
          <div className="actions">
            <a className="button" href="#consultation">مشاوره رایگان</a>
            <a className="button button-ghost" href="#work">دیدن نمونه‌کارها</a>
          </div>
        </div>
        <p className="hand scene-hand" data-hero-copy>{settings.heroNote}</p>
      </div>

      <div className="scene-map" data-map>
        <div className="scene-map-copy">
          <p className={settings.mapNote === defaultSettings.mapNote ? 'hand map-ink' : 'hand'}><span>{settings.mapNote}</span></p>
          <h2>{settings.mapTitle}</h2>
          <p>{settings.mapLead}</p>
        </div>
        <div className="scene-map-figure">
          <svg viewBox="0 0 835 760" className="iran" role="img" aria-label="نقشه ایران با سفارش‌هایی از شهرهای مختلف">
            <path className="iran-shape" d={iranPath} />
            {cities.map(city => (
              <g key={city.id} data-city={city.id}>
                <path className="iran-arc" d={arc(city)} pathLength={1} data-arc />
                <g data-light>
                  <circle cx={city.x} cy={city.y} r="24" className="iran-glow" />
                  <circle cx={city.x} cy={city.y} r="7" className="iran-dot" />
                </g>
                <text x={city.x} y={city.y + 34} className="iran-label" data-label>{city.name}</text>
              </g>
            ))}
            <circle cx={tehran.x} cy={tehran.y} r="38" className="iran-glow" data-home-glow />
            <circle cx={tehran.x} cy={tehran.y} r="11" className="iran-home" data-home />
          </svg>
        </div>
        <Phone className="scene-phone" light data-phone="">
          <div className="screen-night">
            <p className="phone-note">{sampleNote}</p>
            <ul className="orders" aria-label="نمونه اعلان سفارش">
              {orders.map(city => (
                <li key={city.id} data-order={city.id}>
                  <strong>سفارش جدید از {city.name}</strong>
                  <span>{city.order?.item}</span>
                  <b>{city.order?.price} تومان</b>
                </li>
              ))}
            </ul>
          </div>
        </Phone>
      </div>
    </SceneMotion>
  );
}
