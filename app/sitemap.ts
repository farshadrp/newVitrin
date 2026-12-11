import type { MetadataRoute } from 'next';
import { brand } from '@/content/site';
import { storePath, stores } from '@/content/stores';
import { getProjects } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = ['', '/about', '/work', '/pricing', '/guide', ...stores.map(store => storePath(store.slug))];
  return [
    ...paths.map(path => ({ url: `${brand.url}${path}` })),
    ...projects.map(project => ({
      url: `${brand.url}/work/${encodeURIComponent(project.slug)}`,
      ...(project.cover && { images: [`${brand.url}${project.cover}`] }),
    })),
  ];
}
