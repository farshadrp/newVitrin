import Link from 'next/link';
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
import { LeadForm } from '@/components/lead-form';
import { HandWriting } from '@/components/motion';
import { EmptyVitrine, WorkCard } from '@/components/work-card';
import { brand, consultation, invite, reasons, selling, talks } from '@/content/site';
import { getFaq, getProjects, getSettings } from '@/lib/db';
import { media } from '@/lib/media';
import { organization, orgId, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: brand.title, description: brand.description, path: '/', home: true });

export default async function Home() {
  const [settings, faq, projects] = await Promise.all([getSettings(), getFaq(), getProjects()]);

  return (
    <main id="main">
      <JsonLd graph={[
        organization(settings.phone),
        { '@type': 'WebSite', '@id': `${brand.url}/#website`, url: brand.url, name: brand.name, alternateName: brand.latin, inLanguage: 'fa-IR', publisher: { '@id': orgId } },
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
        <h2 id="reasons-title">کنار مغازه‌تان هستیم</h2>
        <div className="reasons">
          {reasons.map(reason => <ReasonCard key={reason.media} title={reason.title} text={reason.text} {...media(reason.media)} />)}
        </div>
      </section>

      <OrderDay />

      <section id="work" className="shell section" aria-labelledby="work-title">
        <div className="section-head">
          <h2 id="work-title">ویترین‌هایی که چیده‌ایم</h2>
          <Link className="text-link" href="/work">همه نمونه‌کارها</Link>
        </div>
        <div className="vitrines">
          {projects.slice(0, 5).map(project => <WorkCard key={project.slug} project={project} />)}
          <EmptyVitrine />
        </div>
        <div className="invite">
          <p className="hand hand-xl" data-write><Hand>{invite.title}</Hand></p>
          <p>{invite.text}</p>
          <a className="button" href="#consultation">{invite.action}</a>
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
        <div className="shell">
          {settings.experience.length > 0 && (
            <dl className="experience">
              {settings.experience.map(item => <div key={item.name}><dt>{item.name}</dt>{item.text && <dd>{item.text}</dd>}</div>)}
            </dl>
          )}
        </div>
      </section>

      <Handover />

      <section className="shell section" aria-labelledby="steps-title">
        <h2 id="steps-title">سریع شروع می‌کنیم و تا آخر می‌مانیم</h2>
        <Steps />
      </section>

      <section id="faq" className="shell faq-section" aria-labelledby="faq-title">
        <div className="faq-box">
          <h2 id="faq-title">سؤال‌های پرتکرار</h2>
          <div className="faq">
            {faq.map(item => <details key={item.q} name="faq"><summary>{item.q}</summary><p>{item.a}</p></details>)}
          </div>
        </div>
      </section>

      <section id="consultation" className="closing" aria-labelledby="closing-title">
        <div className="shell closing-layout">
          <div>
            <h2 id="closing-title" className="hand hand-xl" data-write><Hand>ویترین بعدی مال شماست</Hand></h2>
            <p>{consultation.text}</p>
            <p className="closing-help">{consultation.help}</p>
          </div>
          <LeadForm phone={settings.phone} whatsapp={settings.whatsapp} askShop>
            <p className="form-intro">{consultation.short}</p>
          </LeadForm>
        </div>
      </section>
      <HandWriting />
    </main>
  );
}
