import type { MetadataRoute } from 'next';
import { brand } from '@/content/site';
import { getProjects } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = ['', '/about', '/work', '/pricing', '/guide'];
  return [
    ...paths.map(path => ({ url: `${brand.url}${path}` })),
    ...projects.map(project => ({
      url: `${brand.url}/work/${encodeURIComponent(project.slug)}`,
      ...(project.cover && { images: [`${brand.url}${project.cover}`] }),
    })),
  ];
}
