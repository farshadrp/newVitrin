import Link from 'next/link';
import { Channels } from '@/components/home/channels';
import { ReasonCard } from '@/components/home/reason-card';
import { OrderDay } from '@/components/home/order-day';
import { Readiness } from '@/components/home/readiness';
import { Scene } from '@/components/home/scene';
import { Trades } from '@/components/home/trades';
import { LeadForm } from '@/components/lead-form';
import { HandWriting } from '@/components/motion';
import { EmptyVitrine, WorkCard } from '@/components/work-card';
import { compare, handover, reasons, selling, steps, talks } from '@/content/site';
import { getFaq, getProjects, getSettings } from '@/lib/db';
import { media } from '@/lib/media';

export default async function Home() {
  const [settings, faq, projects] = await Promise.all([getSettings(), getFaq(), getProjects()]);

  return (
    <main id="main">
      <Scene settings={settings} />
      <section id="selling" className="shell section selling" aria-labelledby="selling-title">
        <div>
          <h2 id="selling-title">{selling.title}</h2>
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
      </section>

      <section id="about" className="about" aria-labelledby="about-title">
        <div className="shell about-layout">
          <div>
            <h2 id="about-title" className="hand hand-xl" data-write>{settings.aboutTitle}</h2>
            <p>{settings.aboutText}</p>
            <div className="actions"><a className="button" href="#consultation">بگید کجای کار گیره</a></div>
          </div>
          <dl className="talks">
            {talks.map(talk => (
              <div key={talk.you}>
                <dt><small>شما می‌گید</small>{talk.you}</dt>
                <dd><small>من می‌فهمم</small>{talk.me}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="shell">
          {settings.experience.length > 0 && (
            <dl className="experience">
              {settings.experience.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.text}</dd></div>)}
            </dl>
          )}
        </div>
      </section>

      <section id="handover" className="handover" aria-labelledby="handover-title">
        <div className="shell handover-layout">
          <div>
            <p className="hand hand-xl" data-write>کلیدش دست خودتونه</p>
            <h2 id="handover-title">همه چیز سایت به نام خودتان است</h2>
          </div>
          <dl className="handover-list">
            {handover.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}
          </dl>
        </div>
        <div className="shell compare-wrap" tabIndex={0} role="region" aria-label="مقایسه روش‌های فروش اینترنتی">
          <table className="compare">
            <thead><tr><td />{compare.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>
              {compare.rows.map(row => (
                <tr key={row.label}><th scope="row">{row.label}</th>{row.cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="shell section" aria-labelledby="steps-title">
        <h2 id="steps-title">سریع شروع می‌کنیم و تا آخر می‌مانیم</h2>
        <ol className="steps">
          {steps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}
        </ol>
      </section>

      <section id="faq" className="shell section faq-layout" aria-labelledby="faq-title">
        <h2 id="faq-title">سؤال‌های پرتکرار</h2>
        <div className="faq">
          {faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}
        </div>
      </section>

      <section id="consultation" className="closing" aria-labelledby="closing-title">
        <div className="shell closing-layout">
          <div>
            <h2 id="closing-title" className="hand hand-xl" data-write>ویترین بعدی مال شماست</h2>
            <p>از فروشگاهتان بگویید. راهی را که به درد شما می‌خورد پیشنهاد می‌دهیم.</p>
          </div>
          <LeadForm phone={settings.phone} whatsapp={settings.whatsapp} askShop />
        </div>
      </section>
      <HandWriting />
    </main>
  );
}
