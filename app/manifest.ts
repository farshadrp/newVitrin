import type { MetadataRoute } from 'next';
import { brand } from '@/content/site';

/** آیکون‌ها از scripts/icons.mjs می‌آیند. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: brand.name,
    short_name: brand.name,
    description: brand.description,
    lang: 'fa',
    dir: 'rtl',
    start_url: '/',
    display: 'browser', // سایت معرفی است؛ پیشنهاد نصب نشان داده نشود
    theme_color: '#0a1030',
    background_color: '#0a1030',
    icons: [
      { src: '/icons/192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
