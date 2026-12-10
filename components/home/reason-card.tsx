'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

type Props = { title: string; text: string; image?: string; video?: string };

/** با نگه داشتن موس (روی گوشی: وسط صفحه) ویدیو پخش می‌شود؛ اگر ویدیو نباشد، خود عکس آرام حرکت می‌کند. */
export function ReasonCard({ title, text, image, video }: Props) {
  const card = useRef<HTMLElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = card.current;
    if (!element || window.matchMedia('(hover: hover)').matches) return;
    const observer = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { rootMargin: '-45% 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (active && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) player.current?.play().catch(() => {});
    else player.current?.pause();
  }, [active]);

  return (
    <article className="reason" ref={card} data-active={active || undefined}
      onPointerEnter={event => event.pointerType === 'mouse' && setActive(true)}
      onPointerLeave={event => event.pointerType === 'mouse' && setActive(false)}>
      {image && <Image className={video ? undefined : 'reason-drift'} src={image} alt="" fill sizes="(max-width: 640px) 90vw, (max-width: 1100px) 45vw, 25vw" />}
      {video && <video ref={player} src={video} poster={image} muted loop playsInline preload="none" aria-hidden="true" />}
      <div className="reason-copy"><h3>{title}</h3><p>{text}</p></div>
    </article>
  );
}
