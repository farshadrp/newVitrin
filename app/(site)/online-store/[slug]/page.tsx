import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { Closing } from '@/components/closing';
import { JsonLd } from '@/components/json-ld';
import { Laptop } from '@/components/laptop';
import { HandWriting } from '@/components/motion';
import { StoreLinks } from '@/components/store-links';
import { brand } from '@/content/site';
import { storePath, stores, type Item } from '@/content/stores';
import { getPricing, getProjects, getSettings } from '@/lib/db';
import { million } from '@/lib/estimate';
import { media } from '@/lib/media';
import { breadcrumb, organization, orgId, pageMeta } from '@/lib/seo';
import '../../guide/guide.css';
import './store.css';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => stores.find(store => store.slug === slug);

export async function generateMetadata({ params }: Props) {
  const store = find((await params).slug);
  return store ? pageMeta({ title: store.metaTitle, description: store.description, path: storePath(store.slug), image: `/og/${store.slug}.jpg` }) : {};
}

const List = ({ items }: { items: Item[] }) => (
  <ul className="guide-list">{items.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}</ul>
);

export default async function StorePage({ params }: Props) {
  const store = find((await params).slug);
  if (!store) notFound();
  const [settings, pricing, all] = await Promise.all([getSettings(), getPricing(), getProjects()]);
  const projects = store.projects.flatMap(item => all.find(project => project.slug === item) ?? []);
  const project = projects[0];
  const photo = !project && store.photo && media(store.photo.media).image;
  const price = pricing.plans.find(plan => plan.id === 'shop')?.price;
  const path = storePath(store.slug);
  const url = `${brand.url}${path}`;
  const faq = [
    ...(price ? [{ q: `قیمت ${store.title} چقدر است؟`, a: `از ${million(price)}. امکانات اضافه، هاست و پیامک جدا حساب می‌شود.${store.priceNote ? ` ${store.priceNote}` : ''}` }] : []),
    ...store.faq,
  ];

  return (
    <main id="main" className="store-page">
      <JsonLd graph={[
        organization(settings.phone),
        { '@type': 'Service', '@id': `${url}#service`, name: store.title, serviceType: brand.service, description: store.description, url, provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'ایران' } },
        breadcrumb({ name: store.title, path }),
        { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faq.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
      ]} />

      <section className="shell page store-hero">
        <div>
          <h1>{store.title}</h1>
          <p className="lead">{store.lead}</p>
          <div className="actions">
            <a className="button" href="#consultation">مشاوره رایگان</a>
            <Link className="button button-ghost" href="/pricing">{price ? `قیمت از ${million(price)}` : 'دیدن قیمت‌ها'}</Link>
          </div>
        </div>
        {project?.cover && (
          <figure>
            <Link href={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true"><Laptop project={project} priority /></Link>
            <figcaption>نمونه‌کار: {projects.map((item, index) => <Fragment key={item.slug}>{index > 0 && ' و '}<Link className="text-link" href={`/work/${item.slug}`}>{item.name}</Link>{item.status === 'building' && ' (در حال راه‌اندازی)'}</Fragment>)}</figcaption>
          </figure>
        )}
        {photo && (
          <div className="store-photo">
            <Image src={photo} alt={store.photo!.alt} fill sizes="(max-width: 899px) 92vw, 50vw" fetchPriority="high" loading="eager" />
          </div>
        )}
      </section>

      <section className="shell section store-pains" aria-labelledby="pains-title">
        <h2 id="pains-title">{store.pains.title}</h2>
        <div className="trade-panel">
          <dl>{store.pains.rows.map(row => <div key={row.problem}><dt><small>مشکل</small>{row.problem}</dt><dd><small>راه‌حل ما</small>{row.answer}</dd></div>)}</dl>
        </div>
      </section>

      <div className="store-features">
        <div className="shell">
          {store.groups.map(group => <section key={group.title}><h2>{group.title}</h2><List items={group.items} /></section>)}
        </div>
      </div>

      <div className="shell section store-start">
        <section><h2>{store.prepare.title}</h2><p>{store.prepare.text}</p><List items={store.prepare.items} /></section>
        <section><h2>{store.extras.title}</h2><p>{store.extras.text}</p><List items={store.extras.items} /><p><Link className="text-link" href="/pricing">دیدن همه امکانات و قیمت‌ها</Link></p></section>
      </div>

      <section className="shell faq-section" aria-labelledby="faq-title">
        <div className="faq-box">
          <h2 id="faq-title">{store.faqTitle}</h2>
          <div className="faq">{faq.map(item => <details key={item.q} name="faq"><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
          <p className="faq-more"><Link className="text-link" href="/guide">راهنمای کامل طراحی سایت فروشگاهی</Link></p>
        </div>
      </section>

      <StoreLinks title="سایت فروشگاهی برای صنف‌های دیگر" except={store.slug} className="shell section" />

      <Closing settings={settings} />
      <HandWriting />
    </main>
  );
}
