import type { MetadataRoute } from 'next';
import { brand } from '@/content/site';
import { getProjects } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = ['', '/about', '/work', '/pricing', ...projects.map(project => `/work/${encodeURIComponent(project.slug)}`)];
  return paths.map(path => ({ url: `${brand.url}${path}` }));
}
