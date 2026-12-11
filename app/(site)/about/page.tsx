import Image from 'next/image';
import Link from 'next/link';
import { Hand } from '@/components/hand';
import { JsonLd } from '@/components/json-ld';
import { LeadForm } from '@/components/lead-form';
import { HandWriting } from '@/components/motion';
import { Guide } from '@/components/guide';
import { guideFaq } from '@/content/guide';
import { about, brand, consultation } from '@/content/site';
import { getPricing, getSettings } from '@/lib/db';
import { media } from '@/lib/media';
import { organization, orgId, pageMeta } from '@/lib/seo';
import './about.css';

export const metadata = pageMeta({ title: about.metaTitle, description: about.metaDescription, path: '/about' });

export default async function AboutPage() {
  const [settings, pricing] = await Promise.all([getSettings(), getPricing()]);
  const shop = pricing.plans.find(plan => plan.id === 'shop');
  const photo = media('hero-wide-variety').image;
  const url = `${brand.url}/about`;

  return (
    <main id="main" className="about-page">
      <JsonLd graph={[
        organization(settings.phone),
        { '@type': 'AboutPage', '@id': url, url, name: about.metaTitle, description: about.metaDescription, inLanguage: 'fa-IR', mainEntity: { '@id': orgId } },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'خانه', item: brand.url },
            { '@type': 'ListItem', position: 2, name: 'درباره ما', item: url },
          ],
        },
        {
          '@type': 'Service', '@id': `${url}#service`, name: 'طراحی سایت فروشگاهی', serviceType: 'طراحی سایت فروشگاهی', description: about.metaDescription,
          provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'ایران' },
          // واحد استاندارد پول ایران ریال است؛ قیمت پنل به میلیون تومان
          ...(shop?.price && { offers: { '@type': 'Offer', url: `${brand.url}/pricing`, priceSpecification: { '@type': 'PriceSpecification', minPrice: shop.price * 10_000_000, priceCurrency: 'IRR' } } }),
        },
        { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: guideFaq.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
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
          <Link className="text-link" href="/pricing">تعرفه طراحی سایت فروشگاهی</Link>
        </div>
        <ul>
          {about.focus.items.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}
        </ul>
      </section>

      <Guide pricing={pricing} />

      <section id="consultation" className="closing" aria-labelledby="closing-title">
        <div className="shell closing-layout">
          <div>
            <h2 id="closing-title" className="hand hand-xl" data-write><Hand>ویترین بعدی مال شماست</Hand></h2>
            <p>{consultation.text}</p>
            <p className="closing-help">{consultation.help}</p>
          </div>
          <LeadForm phone={settings.phone} telegram={settings.telegram} askShop>
            <p className="form-intro">{consultation.short}</p>
          </LeadForm>
        </div>
      </section>
      <HandWriting />
    </main>
  );
}
