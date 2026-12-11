import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import sharp from 'sharp';
import type { Project } from '@/content/work';
import { getProject, uploadsDir } from '@/lib/db';

const width = 1200;
const height = 630;

/** عکس پنل در پوشه data است و عکس نمونه‌کارهای اولیه در public */
async function read(path: string) {
  const name = basename(path);
  return readFile(join(/* turbopackIgnore: true */ uploadsDir, name))
    .catch(() => readFile(join(/* turbopackIgnore: true */ process.cwd(), 'public', 'uploads', name)));
}

/** یک دستگاه با بالای گرد که پایینش از تصویر بیرون می‌ماند */
async function device(cover: string, box: { left: number; top: number; width: number; radius: number; frame: number }) {
  const { frame, radius } = box;
  const size = { width: box.width - frame * 2, height: height - box.top - frame };
  const mask = Buffer.from(`<svg width="${size.width}" height="${size.height}"><rect width="${size.width}" height="${size.height + radius}" rx="${radius - frame}"/></svg>`);
  const top = await sharp(await read(cover)).resize({ ...size, fit: 'cover', position: 'top' }).png().toBuffer();
  const shot = await sharp(top).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const body = Buffer.from(`<svg width="${width}" height="${height}">
    <defs><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="20"/></filter></defs>
    <rect x="${box.left}" y="${box.top + 14}" width="${box.width}" height="${height}" rx="${radius}" fill="#000" opacity=".5" filter="url(#s)"/>
    <rect x="${box.left}" y="${box.top}" width="${box.width}" height="${height}" rx="${radius}" fill="#0b0d16"/>
  </svg>`);
  return [{ input: body, left: 0, top: 0 }, { input: shot, left: box.left + frame, top: box.top + frame }];
}

async function draw({ cover, mobileCover, color }: Project) {
  const fill = /^#[0-9a-f]{6}$/i.test(color) ? color : '#0a1030';
  const back = Buffer.from(`<svg width="${width}" height="${height}">
    <defs><radialGradient id="g" cx="50%" cy="0" r="95%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="${fill}"/><rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`);
  const [desk, phone] = await Promise.all([
    device(cover, { left: mobileCover ? 310 : 136, top: 70, width: mobileCover ? 828 : 928, radius: 24, frame: 14 }),
    mobileCover ? device(mobileCover, { left: 62, top: 130, width: 280, radius: 42, frame: 12 }) : [],
  ]);
  return sharp(back).composite([...desk, ...phone]).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

// ساختش یکی دو ثانیه طول می‌کشد؛ برای هر نمونه‌کار آخرین تصویر نگه داشته می‌شود
const ready = new Map<string, { key: string; image: Promise<Buffer> }>();

/** تصویر اشتراک‌گذاری نمونه‌کار: سایت روی لپ‌تاپ و گوشی. خود اسکرین‌شات هزاران پیکسل قد دارد و به درد پیش‌نمایش لینک نمی‌خورد. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const project = await getProject((await params).slug);
  if (!project?.cover) return new Response(null, { status: 404 });
  const { slug, cover, mobileCover, color } = project;
  const key = [cover, mobileCover, color].join();
  let entry = ready.get(slug);
  if (entry?.key !== key) ready.set(slug, (entry = { key, image: draw(project) }));

  try {
    return new Response(new Uint8Array(await entry.image), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
  } catch (error) {
    ready.delete(slug);
    console.error('og image', slug, error);
    return new Response(null, { status: 302, headers: { Location: '/og/home.jpg' } });
  }
}
