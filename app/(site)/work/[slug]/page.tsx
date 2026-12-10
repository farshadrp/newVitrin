import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectPreview } from '@/components/project-preview';
import { getProject, getProjects } from '@/lib/db';
import { withUtm } from '@/lib/utm';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  return { title: project.name, description: project.summary, openGraph: project.cover ? { images: [project.cover] } : undefined };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();
  const index = projects.findIndex(item => item.slug === project.slug);
  const previous = projects[index - 1];
  const next = projects[index + 1];
  const { name, cover, mobileCover, color } = project;

  return (
    <main id="main" className="shell page project">
      <nav className="project-nav" aria-label="بین نمونه‌کارها">
        <Link href="/work">همه نمونه‌کارها</Link>
        <span>
          {previous && <Link href={`/work/${previous.slug}`} aria-label={`نمونه‌کار قبلی: ${previous.name}`}>قبلی</Link>}
          {next && <Link href={`/work/${next.slug}`} aria-label={`نمونه‌کار بعدی: ${next.name}`}>بعدی</Link>}
        </span>
      </nav>
      <h1>{project.name}</h1>
      <p className="lead">{project.summary}</p>

      <ProjectPreview key={project.slug} project={{ name, cover, mobileCover, color }} />

      <div className="project-body">
        <div className="project-story">
          {project.problem && <section><h2>مشکل چه بود؟</h2><p>{project.problem}</p></section>}
          {project.solution.length > 0 && <section><h2>چه ساختیم؟</h2><ul>{project.solution.map(item => <li key={item}>{item}</li>)}</ul></section>}
          {project.result && <section><h2>نتیجه چه شد؟</h2><p>{project.result}</p></section>}
          {project.video && <video src={project.video} poster={project.cover || undefined} controls playsInline preload="metadata" />}
          {project.quote && <blockquote><p>«{project.quote}»</p>{project.quoteBy && <cite>{project.quoteBy}</cite>}</blockquote>}
        </div>
        <aside className="project-facts" aria-labelledby="facts-title">
          <h2 id="facts-title">مشخصات</h2>
          <dl>
            <div><dt>فروشگاه</dt><dd>{project.name}</dd></div>
            <div><dt>صنف</dt><dd>{project.guild}</dd></div>
            <div><dt>وضعیت</dt><dd>{project.status === 'building' ? 'در حال راه‌اندازی' : 'راه افتاده'}</dd></div>
            {project.url && <div><dt>سایت</dt><dd><a className="text-link" dir="ltr" href={withUtm(project.url)} target="_blank" rel="noreferrer">{project.url.replace(/^https?:\/\/(www\.)?|\/$/g, '')}</a></dd></div>}
          </dl>
          <Link className="button" href="/#consultation">سایتی مثل این می‌خواهم</Link>
        </aside>
      </div>
    </main>
  );
}
