import type { Metadata } from 'next';
import type { Pricing } from '@/content/pricing';
import { brand } from '@/content/site';

const defaultImage = '/og/home.jpg';

/** عنوان، توضیح، آدرس اصلی و تصویر اشتراک‌گذاری یک صفحه. تصویر 1200×630 است و از scripts/og-images.mjs می‌آید. home یعنی نام برند دوباره به عنوان اضافه نشود. */
export function pageMeta({ title, description, path, image = defaultImage, home }: { title: string; description: string; path: string; image?: string; home?: boolean }): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title: home ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'fa_IR', siteName: brand.name, title, description, url: path, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export const orgId = `${brand.url}/#organization`;

/** معرفی کسب‌وکار برای گوگل */
export const organization = (phone: string) => ({
  '@type': 'Organization',
  '@id': orgId,
  name: brand.name,
  alternateName: brand.latin,
  url: brand.url,
  description: brand.description,
  logo: `${brand.url}/logo.png`,
  image: `${brand.url}${defaultImage}`,
  areaServed: { '@type': 'Country', name: 'ایران' },
  knowsAbout: ['طراحی سایت فروشگاهی', 'فروش اینترنتی'],
  ...(phone && { contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: phone.replace(/^0/, '+98'), areaServed: 'IR', availableLanguage: 'fa' } }),
});

/** مسیر صفحه از خانه، برای نتیجه جست‌وجو */
export const breadcrumb = (...trail: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'خانه', path: '' }, ...trail].map(({ name, path }, index) => ({ '@type': 'ListItem', position: index + 1, name, item: `${brand.url}${path}` })),
});

/** خدمت اصلی با قیمت پایه تعرفه */
export function shopService(pricing: Pricing) {
  const price = pricing.plans.find(plan => plan.id === 'shop')?.price;
  return {
    '@type': 'Service', '@id': `${brand.url}/#service`, name: brand.service, serviceType: brand.service, description: brand.description,
    provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'ایران' },
    // واحد استاندارد پول ایران ریال است؛ قیمت پنل به میلیون تومان
    ...(price && { offers: { '@type': 'Offer', url: `${brand.url}/pricing`, priceSpecification: { '@type': 'PriceSpecification', minPrice: price * 10_000_000, priceCurrency: 'IRR' } } }),
  };
}
