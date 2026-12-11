import Image from 'next/image';
import Link from 'next/link';
import { Closing } from '@/components/closing';
import { JsonLd } from '@/components/json-ld';
import { HandWriting } from '@/components/motion';
import { about, brand } from '@/content/site';
import { getSettings } from '@/lib/db';
import { media } from '@/lib/media';
import { breadcrumb, organization, orgId, pageMeta } from '@/lib/seo';
import './about.css';

export const metadata = pageMeta({ title: about.metaTitle, description: about.metaDescription, path: '/about', image: '/og/about.jpg' });

export default async function AboutPage() {
  const settings = await getSettings();
  const photo = media('hero-wide-variety').image;
  const url = `${brand.url}/about`;

  return (
    <main id="main" className="about-page">
      <JsonLd graph={[
        organization(settings.phone),
        { '@type': 'AboutPage', '@id': url, url, name: about.metaTitle, description: about.metaDescription, inLanguage: 'fa-IR', mainEntity: { '@id': orgId } },
        breadcrumb({ name: 'درباره ما', path: '/about' }),
      ]} />

      <section className="shell page about-hero">
        <div>
          <h1>{about.title}</h1>
          <p className="lead">{about.lead}</p>
          <div className="actions">
            <a className="button" href="#consultation">مشاوره رایگان</a>
            <Link className="button button-ghost" href="/work">دیدن نمونه‌کارها</Link>
          </div>
        </div>
        {photo && (
          <div className="about-photo">
            <Image src={photo} alt="ویترین روشن یک فروشگاه با لباس، ساعت، لوازم خانگی، عطر و آجیل" fill sizes="(max-width: 899px) 92vw, 45vw" fetchPriority="high" loading="eager" />
          </div>
        )}
      </section>

      <section className="about-brands" aria-labelledby="brands-title">
        <div className="shell">
          <h2 id="brands-title">{about.brands.title}</h2>
          <p>{about.brands.text}</p>
          {/* فعلاً مخفی: سابقه همکاری با برندها
          {settings.experience.length > 0 && (
            <ul>
              {settings.experience.map(item => <li key={item.name}><b>{item.name}</b>{item.text && <span>{item.text}</span>}</li>)}
            </ul>
          )}
          */}
        </div>
      </section>

      <section className="shell section about-focus" aria-labelledby="focus-title">
        <div>
          <h2 id="focus-title">{about.focus.title}</h2>
          <p>{about.focus.text}</p>
          <Link className="text-link" href="/guide">راهنمای کامل طراحی سایت فروشگاهی</Link>
        </div>
        <ul>
          {about.focus.items.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}
        </ul>
      </section>

      <Closing settings={settings} />
      <HandWriting />
    </main>
  );
}
