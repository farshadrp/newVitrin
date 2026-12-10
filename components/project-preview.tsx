'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Project } from '@/content/work';
import { Phone } from './home/phone';
import { Laptop } from './laptop';

const modes = [['both', 'هر دو'], ['laptop', 'لپ‌تاپ'], ['phone', 'موبایل']] as const;

export function ProjectPreview({ project }: { project: Pick<Project, 'name' | 'cover' | 'mobileCover' | 'color'> }) {
  const choice = Boolean(project.cover && project.mobileCover);
  const [mode, setMode] = useState<(typeof modes)[number][0]>(choice ? 'laptop' : 'both');

  return (
    <section className="preview" aria-label="پیش‌نمایش سایت">
      {choice && (
        <div className="preview-tabs" role="group" aria-label="نمایش در">
          {modes.map(([id, label]) => <button key={id} type="button" aria-pressed={id === mode} onClick={() => setMode(id)}>{label}</button>)}
        </div>
      )}
      <div className="preview-stage" data-mode={choice ? mode : undefined}>
        {(!choice || mode !== 'phone') && (project.cover || !project.mobileCover) && <Laptop project={project} scroll priority />}
        {project.mobileCover && mode !== 'laptop' && (
          <Phone className="project-phone">
            <div className="phone-shot" data-scroll>
              <Image className="shot" src={project.mobileCover} alt={`نمای موبایل سایت ${project.name}`} fill sizes="300px" />
            </div>
          </Phone>
        )}
      </div>
    </section>
  );
}
