import Link from 'next/link';
import { Artwork } from './artwork';

const services = [
  {
    kind: 'web' as const,
    title: 'طراحی سایت',
    items: ['وب‌سایت شرکتی', 'وب‌سایت فروشگاهی', 'وب‌سایت اختصاصی'],
  },
  {
    kind: 'graphic' as const,
    title: 'طراحی گرافیک',
    items: ['طراحی لوگوی اختصاصی', 'طراحی برندبوک', 'بسته طراحی شبکه اجتماعی'],
  },
  {
    kind: 'seo' as const,
    title: 'سئو',
    items: ['سئو تکنیکال پایه', 'سئو محتوای ماهانه', 'سئو جامع'],
  },
  {
    kind: 'uiux' as const,
    title: 'طراحی UI/UX',
    items: ['طراحی الا صفحات', 'طراحی UX و پروتوتایپ', 'طراحی UI/UX کامل'],
  },
];

const arrow = <span className="hero-action-icon" aria-hidden="true">←</span>;

export function Services() {
  return (
    <section id="services" className="shell services" aria-labelledby="services-title">
      <h2 id="services-title" className="services-title">خدمات ما</h2>
      <div className="services-grid">
        {services.map(service => (
          <article key={service.title} className="service-card" data-reveal>
            <div className="service-art">
              <Artwork kind={service.kind} />
            </div>
            <h3>{service.title}</h3>
            <ul className="service-list">
              {service.items.map(item => (
                <li key={item}><span className="tick" aria-hidden="true">✓</span>{item}</li>
              ))}
            </ul>
            <Link className="hero-action" href="#consultation">
              <span className="hero-action-label">بیشتر بدانید</span>{arrow}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
