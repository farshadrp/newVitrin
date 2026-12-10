import Image from 'next/image';
import Link from 'next/link';
import { ConfirmButton } from '@/components/admin/form';
import { requireAdmin } from '@/lib/auth';
import { getProjects } from '@/lib/db';
import { moveProject, removeProject } from '../../actions';

export default async function ProjectsPage() {
  await requireAdmin();
  const projects = await getProjects({ all: true });
  return (
    <>
      <div className="panel-head"><h1>نمونه‌کارها</h1><Link className="button" href="/admin/projects/new">نمونه‌کار تازه</Link></div>
      <ul className="project-list">
        {projects.map((project, index) => (
          <li key={project.id}>
            <span className="project-thumb" style={{ background: project.color }}>
              {project.cover && <Image src={project.cover} alt="" fill sizes="120px" />}
            </span>
            <Link href={`/admin/projects/${project.id}`} className="project-name">
              <b>{project.name}</b><span>{project.guild}</span>
            </Link>
            <span className="state" data-on={project.published || undefined}>{project.published ? 'در سایت' : 'پیش‌نویس'}</span>
            <form action={moveProject} className="move">
              <input type="hidden" name="id" value={project.id} />
              <button name="step" value="-1" disabled={index === 0} aria-label={`بالا بردن ${project.name}`}>↑</button>
              <button name="step" value="1" disabled={index === projects.length - 1} aria-label={`پایین بردن ${project.name}`}>↓</button>
            </form>
            <form action={removeProject}>
              <input type="hidden" name="id" value={project.id} />
              <ConfirmButton question={`«${project.name}» برای همیشه حذف شود؟`}>حذف</ConfirmButton>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
