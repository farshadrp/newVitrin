import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Phone } from '@/components/home/phone';
import { Vitrine } from '@/components/work-card';
import { getProject } from '@/lib/db';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  return { title: project.name, description: project.summary, openGraph: project.cover ? { images: [project.cover] } : undefined };
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject((await params).slug);
  if (!project) notFound();

  return (
    <main id="main" className="shell page project">
      <div className="project-copy">
        <h1>{project.name}</h1>
        <p className="lead">{project.summary}</p>
        {project.problem && <><h2>مسئله</h2><p>{project.problem}</p></>}
        {project.solution.length > 0 && <><h2>چه ساختیم</h2><ul>{project.solution.map(item => <li key={item}>{item}</li>)}</ul></>}
        {project.result && <><h2>نتیجه</h2><p>{project.result}</p></>}
        {project.quote && <blockquote><p>{project.quote}</p>{project.quoteBy && <cite>{project.quoteBy}</cite>}</blockquote>}
        <div className="actions">
          <Link className="button" href="/#consultation">سایتی مثل این می‌خواهم</Link>
          {project.url && <a className="button button-ghost" href={project.url} target="_blank" rel="noreferrer">دیدن سایت</a>}
        </div>
      </div>
      <div className="project-media">
        <Vitrine project={project} />
        {project.video && <video src={project.video} poster={project.cover || undefined} controls playsInline preload="metadata" />}
        {project.mobileCover && (
          <Phone className="project-phone">
            <Image className="project-shot" src={project.mobileCover} alt={`نمای موبایل سایت ${project.name}`} fill sizes="300px" />
          </Phone>
        )}
      </div>
    </main>
  );
}
