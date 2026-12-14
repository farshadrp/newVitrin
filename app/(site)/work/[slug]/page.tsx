import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { ProjectPreview } from '@/components/project-preview';
import { brand } from '@/content/site';
import { storePath, stores } from '@/content/stores';
import { getProject, getProjects } from '@/lib/db';
import { breadcrumb, orgId, pageMeta } from '@/lib/seo';
import { withUtm } from '@/lib/utm';

const pathOf = (slug: string) => `/work/${encodeURIComponent(slug)}`;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  // v با عوض شدن عکس‌ها عوض می‌شود تا عکس قدیمی در پیام‌رسان‌ها نماند
  const image = project.cover ? `/og${pathOf(project.slug)}?v=${[project.cover, project.mobileCover].map(item => item.split('/').pop()!.slice(0, 8)).join('-')}` : undefined;
  return pageMeta({ title: `طراحی سایت ${project.name}`, description: project.summary, path: pathOf(project.slug), image });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();
  const index = projects.findIndex(item => item.slug === project.slug);
  const previous = projects[index - 1];
  const next = projects[index + 1];
  const { name, cover, mobileCover, color } = project;
  const path = pathOf(project.slug);
  const store = stores.find(item => item.projects.includes(project.slug));

  return (
    <main id="main" className="shell page project">
      <JsonLd graph={[
        breadcrumb({ name: 'نمونه‌کارها', path: '/work' }, { name, path }),
        {
          '@type': 'CreativeWork', '@id': `${brand.url}${path}`, url: `${brand.url}${path}`, name: `طراحی سایت ${name}`, description: project.summary, inLanguage: 'fa-IR',
          creator: { '@type': 'Organization', '@id': orgId, name: brand.name, url: brand.url },
          ...(cover && { image: `${brand.url}${cover}` }),
        },
      ]} />
      <nav className="project-nav" aria-label="بین نمونه‌کارها">
        <Link href="/work">همه نمونه‌کارها</Link>
        <span>
          {previous && <Link href={`/work/${previous.slug}`} aria-label={`نمونه‌کار قبلی: ${previous.name}`}>قبلی</Link>}
          {next && <Link href={`/work/${next.slug}`} aria-label={`نمونه‌کار بعدی: ${next.name}`}>بعدی</Link>}
        </span>
      </nav>
      <h1>طراحی سایت {project.name}</h1>
      <p className="lead">{project.summary}</p>

      <ProjectPreview key={project.slug} project={{ name, cover, mobileCover, color }} />

      <div className="project-body">
        <div className="project-story">
          {project.problem && <section><h2>مشکل چه بود؟</h2><p>{project.problem}</p></section>}
          {project.solution.length > 0 && <section><h2>چه ساختیم؟</h2><ul>{project.solution.map(item => {
            // «عنوان: توضیح» ← عنوان پررنگ
            const [, title, text] = item.match(/^([^:]{2,60}):\s+(.+)$/) ?? [];
            return <li key={item}>{title ? <><strong>{title}</strong>: {text}</> : item}</li>;
          })}</ul></section>}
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
          {store && <p><Link className="text-link" href={storePath(store.slug)}>{store.title}</Link></p>}
        </aside>
      </div>
    </main>
  );
}
