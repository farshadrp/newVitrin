import Link from 'next/link';
import { Closing } from '@/components/closing';
import { JsonLd } from '@/components/json-ld';
import { Hand } from '@/components/hand';
import { Channels } from '@/components/home/channels';
import { ReasonCard } from '@/components/home/reason-card';
import { Handover } from '@/components/home/handover';
import { OrderDay } from '@/components/home/order-day';
import { Readiness } from '@/components/home/readiness';
import { Scene } from '@/components/home/scene';
import { Steps } from '@/components/home/steps';
import { Trades } from '@/components/home/trades';
import { HandWriting } from '@/components/motion';
import { WorkCard } from '@/components/work-card';
import { brand, invite, reasons, selling, talks } from '@/content/site';
import { getFaq, getHomeProject, getPricing, getSettings } from '@/lib/db';
import { media } from '@/lib/media';
import { organization, orgId, pageMeta, shopService } from '@/lib/seo';

export const metadata = pageMeta({ title: brand.title, description: brand.description, path: '/', home: true });

export default async function Home() {
  const [settings, faq, project, pricing] = await Promise.all([getSettings(), getFaq(), getHomeProject(), getPricing()]);

  return (
    <main id="main">
      <JsonLd graph={[
        organization(settings.phone),
        { '@type': 'WebSite', '@id': `${brand.url}/#website`, url: brand.url, name: brand.name, alternateName: brand.latin, inLanguage: 'fa-IR', publisher: { '@id': orgId } },
        shopService(pricing),
      ]} />
      <Scene settings={settings} />
      <section id="selling" className="shell section selling" aria-labelledby="selling-title">
        <div>
          <h2 id="selling-title" className="hand hand-xl" data-write><Hand>{selling.title}</Hand></h2>
          <p>{selling.text}</p>
        </div>
        <Readiness />
      </section>

      <Trades />
      <Channels story={media('story').image} photo={media('hero-wide-variety').image} />

      <section className="shell section" aria-labelledby="reasons-title">
        <h2 id="reasons-title">چرا سایت فروشگاهی را به نیوویترین بسپارید؟</h2>
        <div className="reasons">
          {reasons.map(reason => <ReasonCard key={reason.media} title={reason.title} text={reason.text} {...media(reason.media)} />)}
        </div>
      </section>

      <OrderDay />

      <section id="work" className="shell section" aria-labelledby="work-title">
        <div className="section-head">
          <h2 id="work-title">نمونه‌کار طراحی سایت فروشگاهی</h2>
          <Link className="text-link" href="/work">همه نمونه‌کارها</Link>
        </div>
        <div className="vitrines">
          {project && <WorkCard project={project} />}
          <div className="invite">
            <p className="hand hand-xl" data-write><Hand>{invite.title}</Hand></p>
            <p>{invite.text}</p>
            <a className="button" href="#consultation">{invite.action}</a>
          </div>
        </div>
      </section>

      <section id="about" className="about" aria-labelledby="about-title">
        <div className="shell about-layout">
          <div>
            <h2 id="about-title" className="hand hand-xl" data-write><Hand>{settings.aboutTitle}</Hand></h2>
            <p>{settings.aboutText}</p>
            <div className="actions"><a className="button" href="#consultation">بگید کجای کار گیره</a><Link className="button button-ghost" href="/about">بیشتر درباره ما</Link></div>
          </div>
          <dl className="talks">
            {talks.map(talk => (
              <div key={talk.you}>
                <dt><small>شما می‌گید</small>{talk.you}</dt>
                <dd><small>ما می‌سازیم</small>{talk.us}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* فعلاً مخفی: سابقه همکاری با برندها
        <div className="shell">
          {settings.experience.length > 0 && (
            <dl className="experience">
              {settings.experience.map(item => <div key={item.name}><dt>{item.name}</dt>{item.text && <dd>{item.text}</dd>}</div>)}
            </dl>
          )}
        </div>
        */}
      </section>

      <Handover />

      <section className="shell section" aria-labelledby="steps-title">
        <h2 id="steps-title">مراحل طراحی سایت، از مشاوره تا پشتیبانی</h2>
        <Steps />
      </section>

      <section id="faq" className="shell faq-section" aria-labelledby="faq-title">
        <div className="faq-box">
          <h2 id="faq-title">سؤال‌های پرتکرار درباره سفارش سایت</h2>
          <div className="faq">
            {faq.map(item => <details key={item.q} name="faq"><summary>{item.q}</summary><p>{item.a}</p></details>)}
          </div>
          <p className="faq-more"><Link className="text-link" href="/guide">راهنمای کامل طراحی سایت فروشگاهی</Link></p>
        </div>
      </section>

      <Closing settings={settings} />
      <HandWriting />
    </main>
  );
}
