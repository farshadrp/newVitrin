import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Project } from '../content/work';
import { media } from '../lib/media';

export function WorkCard({ project }: { project: Project }) {
  const image = project.cover && media(project.cover).image;
  return (
    <Link href={`/work/${project.slug}`} className="vitrine" style={{ '--brand': project.color } as CSSProperties}>
      <span className="vitrine-glass">
        {image
          ? <Image src={image} alt={`نمای سایت ${project.name}`} fill sizes="(max-width: 760px) 90vw, 45vw" />
          : <span className="vitrine-name">{project.name}</span>}
      </span>
      <span className="vitrine-plate">
        <b>{project.name}</b>
        <span>{project.guild}{project.status === 'building' && '، در حال راه‌اندازی'}</span>
      </span>
    </Link>
  );
}

export function EmptyVitrine() {
  return (
    <Link href="/#consultation" className="vitrine vitrine-empty">
      <span className="vitrine-glass"><span className="hand">ویترین بعدی مال شماست</span></span>
      <span className="vitrine-plate"><b>فروشگاه شما</b><span>شروع با مشاوره رایگان</span></span>
    </Link>
  );
}
