import type { Metadata } from 'next';
import { EmptyVitrine, WorkCard } from '@/components/work-card';
import { getProjects } from '@/lib/db';

export const metadata: Metadata = {
  title: 'نمونه‌کارها',
  description: 'نمونه سایت‌های فروشگاهی طراحی‌شده در نیوویترین، به تفکیک صنف.',
};

export default async function WorkPage() {
  const projects = await getProjects();
  const guilds = [...new Set(projects.map(project => project.guild))];
  return (
    <main id="main" className="shell page">
      <h1>ویترین‌هایی که چیده‌ایم</h1>
      {guilds.map(guild => (
        <section key={guild} className="guild">
          {guilds.length > 1 && <h2>{guild}</h2>}
          <div className="vitrines">
            {projects.filter(project => project.guild === guild).map(project => <WorkCard key={project.slug} project={project} />)}
            {guild === guilds.at(-1) && <EmptyVitrine />}
          </div>
        </section>
      ))}
      {guilds.length === 0 && <div className="vitrines"><EmptyVitrine /></div>}
    </main>
  );
}
