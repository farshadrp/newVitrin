import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { WorkCard } from '../../../components/work-card';
import { getProject, projects } from '../../../content/work';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: project.name, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  return (
    <main id="main" className="shell page project">
      <div className="project-copy">
        <h1>{project.name}</h1>
        <p className="lead">{project.summary}</p>
        {project.problem && <><h2>مسئله</h2><p>{project.problem}</p></>}
        {project.solution && <><h2>چه ساختیم</h2><ul>{project.solution.map(item => <li key={item}>{item}</li>)}</ul></>}
        {project.result && <><h2>نتیجه</h2><p>{project.result}</p></>}
        <div className="actions">
          <Link className="button" href="/#consultation">سایتی مثل این می‌خواهم</Link>
          {project.url && <a className="button button-ghost" href={project.url}>دیدن سایت</a>}
        </div>
      </div>
      <WorkCard project={project} />
    </main>
  );
}
