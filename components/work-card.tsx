import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Hand } from '@/components/hand';
import type { Project } from '@/content/work';

const brandStyle = (project: Project) => ({ '--brand': project.color }) as CSSProperties;

function Glass({ project }: { project: Project }) {
  return (
    <span className="vitrine-glass">
      {project.cover
        ? <Image src={project.cover} alt={`نمای سایت ${project.name}`} fill sizes="(max-width: 760px) 90vw, 45vw" />
        : <span className="vitrine-name">{project.name}</span>}
    </span>
  );
}

/** قاب ویترین بدون لینک، برای صفحه خود نمونه‌کار */
export function Vitrine({ project, children }: { project: Project; children?: ReactNode }) {
  return <div className="vitrine" style={brandStyle(project)}><Glass project={project} />{children}</div>;
}

export function WorkCard({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="vitrine" style={brandStyle(project)}>
      <Glass project={project} />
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
      <span className="vitrine-glass"><span className="hand" data-write><Hand>ویترین بعدی مال شماست</Hand></span></span>
      <span className="vitrine-plate"><b>فروشگاه شما</b><span>شروع با مشاوره رایگان</span></span>
    </Link>
  );
}
