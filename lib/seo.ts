import type { Metadata } from 'next';
import { brand } from '@/content/site';

const ogImage = { url: '/og.jpg', width: 1200, height: 630, alt: 'ویترین روشن یک مغازه در شب' };

/** عنوان، توضیح، آدرس اصلی و تصویر اشتراک‌گذاری یک صفحه. home یعنی نام برند دوباره به عنوان اضافه نشود. */
export function pageMeta({ title, description, path, image, home }: { title: string; description: string; path: string; image?: string; home?: boolean }): Metadata {
  return {
    title: home ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'fa_IR', siteName: brand.name, title, description, url: path, images: [image || ogImage] },
    twitter: { card: 'summary_large_image', title, description, images: [image || ogImage.url] },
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
  image: `${brand.url}${ogImage.url}`,
  areaServed: { '@type': 'Country', name: 'ایران' },
  knowsAbout: ['طراحی سایت فروشگاهی', 'فروش اینترنتی'],
  ...(phone && { contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: phone.replace(/^0/, '+98'), areaServed: 'IR', availableLanguage: 'fa' } }),
});
