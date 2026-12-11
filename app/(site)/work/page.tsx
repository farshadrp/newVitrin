import Link from 'next/link';
import { Hand } from '@/components/hand';
import { JsonLd } from '@/components/json-ld';
import { Laptop } from '@/components/laptop';
import { WorkCard } from '@/components/work-card';
import { brand } from '@/content/site';
import { getProjects } from '@/lib/db';
import { breadcrumb, pageMeta } from '@/lib/seo';
import { withUtm } from '@/lib/utm';

// صفحه‌های فیلتر صنف (?guild=) همین آدرس اصلی را دارند
export const metadata = pageMeta({
  path: '/work',
  image: '/og/work.jpg',
  title: 'نمونه‌کار طراحی سایت فروشگاهی',
  description: 'نمونه سایت‌های فروشگاهی که نیوویترین ساخته، به تفکیک صنف. برای هر فروشگاه ببینید مشکل چه بود و چه ساختیم.',
});

/** چند نمونه‌کار اول (به ترتیب پنل) بزرگ نمایش داده می‌شوند؛ بقیه در فهرست پایین می‌آیند. */
const featuredCount = 3;

export default async function WorkPage({ searchParams }: { searchParams: Promise<{ guild?: string | string[] }> }) {
  const [projects, query] = await Promise.all([getProjects(), searchParams]);
  const guilds = [...new Set(projects.map(project => project.guild))];
  const current = guilds.find(guild => guild === query.guild);
  const shown = current ? projects.filter(project => project.guild === current) : projects;

  return (
    <main id="main" className="page">
      <JsonLd graph={[
        breadcrumb({ name: 'نمونه‌کارها', path: '/work' }),
        { '@type': 'ItemList', itemListElement: projects.map((project, index) => ({ '@type': 'ListItem', position: index + 1, name: project.name, url: `${brand.url}/work/${encodeURIComponent(project.slug)}` })) },
      ]} />
      <div className="shell">
        <h1>نمونه‌کارهای طراحی سایت فروشگاهی</h1>
        <p className="lead">ویترین‌هایی که چیده‌ایم. روی هر کدام بزنید تا ببینید مشکل فروشگاه چه بود و چه ساختیم.</p>

        <div className="features">
          {projects.slice(0, featuredCount).map((project, index) => (
            <article key={project.slug} className="feature">
              <Link href={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true"><Laptop project={project} priority={index === 0} /></Link>
              <div className="feature-copy">
                <p className="feature-guild">{project.guild}{project.status === 'building' && <span className="tag">در حال راه‌اندازی</span>}</p>
                <h2>{project.name}</h2>
                <p>{project.summary}</p>
                <div className="actions">
                  <Link className="button" href={`/work/${project.slug}`} aria-label={`دیدن نمونه‌کار ${project.name}`}>دیدن نمونه‌کار</Link>
                  {project.url && <a className="text-link" href={withUtm(project.url)} target="_blank" rel="noreferrer">رفتن به سایت</a>}
                </div>
              </div>
            </article>
          ))}
        </div>

        {projects.length > featuredCount && (
          <section className="archive" id="all" aria-labelledby="all-title">
            <h2 id="all-title">همه نمونه‌کارها</h2>
            {guilds.length > 1 && (
              <nav className="guild-tabs" aria-label="فیلتر صنف">
                <Link href="/work" scroll={false} aria-current={current ? undefined : 'page'}>همه</Link>
                {guilds.map(guild => <Link key={guild} href={`/work?guild=${encodeURIComponent(guild)}`} scroll={false} aria-current={guild === current ? 'page' : undefined}>{guild}</Link>)}
              </nav>
            )}
            <div className="vitrines">{shown.map(project => <WorkCard key={project.slug} project={project} />)}</div>
          </section>
        )}

        <Link className="work-next" href="/#consultation">
          <span className="hand hand-xl"><Hand>ویترین بعدی مال شماست</Hand></span>
          <span className="button">مشاوره رایگان</span>
        </Link>
      </div>
    </main>
  );
}
