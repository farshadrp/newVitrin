import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { isAdmin } from '@/lib/auth';
import { uploadsDir } from '@/lib/db';

const limit = 60 * 1024 * 1024;
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!(await isAdmin())) return fail('دوباره وارد شوید.', 401);
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return fail('درخواست نامعتبر است.', 403);
  if (Number(request.headers.get('content-length') ?? Infinity) > limit) return fail('حجم فایل باید کمتر از ۶۰ مگابایت باشد.', 413);

  const file = (await request.formData()).get('file');
  if (!(file instanceof File) || file.size === 0) return fail('فایلی نرسید.', 400);
  const buffer = Buffer.from(await file.arrayBuffer());
  await mkdir(uploadsDir, { recursive: true });

  if (buffer.subarray(4, 8).toString('latin1') === 'ftyp' && file.type === 'video/mp4') {
    const name = `${randomUUID()}.mp4`;
    await writeFile(join(uploadsDir, name), buffer);
    return Response.json({ path: `/uploads/${name}` });
  }
  try {
    const image = await sharp(buffer).rotate().resize({ width: 1920, height: 12000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    const name = `${randomUUID()}.webp`;
    await writeFile(join(uploadsDir, name), image);
    return Response.json({ path: `/uploads/${name}` });
  } catch {
    return fail('این فایل پشتیبانی نمی‌شود. عکس (jpg، png، webp) یا ویدیوی mp4 بفرستید.', 415);
  }
}
