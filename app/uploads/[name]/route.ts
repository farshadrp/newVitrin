import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { uploadsDir } from '@/lib/db';

const types = { webp: 'image/webp', mp4: 'video/mp4' } as const;

/** فایل‌های آپلودشدهٔ پنل. پوشهٔ public فقط فایل‌های زمان build را می‌شناسد، پس از اینجا داده می‌شوند. */
export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = /^[0-9a-f-]{36}\.(webp|mp4)$/.exec(name);
  if (!match) return new Response(null, { status: 404 });
  const path = join(uploadsDir, name);
  const info = await stat(path).catch(() => null);
  if (!info) return new Response(null, { status: 404 });

  const headers: Record<string, string> = {
    'Content-Type': types[match[1] as keyof typeof types],
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };
  const body = (start: number, end: number) => Readable.toWeb(createReadStream(path, { start, end })) as ReadableStream;

  // سافاری ویدیو را تکه‌تکه می‌خواهد
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (range) {
    const start = Number(range[1]);
    const end = Math.min(range[2] ? Number(range[2]) : info.size - 1, info.size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${info.size}` } });
    return new Response(body(start, end), {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${info.size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(body(0, info.size - 1), { headers: { ...headers, 'Content-Length': String(info.size) } });
}
