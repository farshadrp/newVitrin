import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Project } from '@/content/work';

/** قاب لپ‌تاپ با عکس تمام‌قد سایت. با نگه داشتن موس (یا با scroll، خودکار) عکس از بالا تا پایین می‌رود. */
export function Laptop({ project, scroll, priority }: { project: Pick<Project, 'name' | 'cover' | 'color'>; scroll?: boolean; priority?: boolean }) {
  return (
    <div className="laptop" style={{ '--brand': project.color } as CSSProperties}>
      <div className="laptop-lid">
        <div className="laptop-screen" data-scroll={scroll || undefined}>
          {project.cover
            ? <Image className="shot" src={project.cover} alt={`نمای سایت ${project.name}`} fill sizes="(max-width: 899px) 92vw, 60vw" priority={priority} />
            : <span className="vitrine-name">{project.name}</span>}
        </div>
      </div>
      <div className="laptop-base" />
    </div>
  );
}
