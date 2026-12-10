// عکس‌های chatgpt-content را سبک می‌کند و با همان نام در public/media می‌گذارد.
// اجرا: npm run media
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { extname, join, parse } from 'node:path';
import sharp from 'sharp';

const from = 'chatgpt-content';
const to = join('public', 'media');
// نسخهٔ قدیمی عکس‌ها که دیگر در سایت نیستند
const retired = new Set(['hero-wide', 'hero-mobile', 'card-sale', 'card-listen', 'card-key', 'card-support']);
await mkdir(to, { recursive: true });

for (const file of await readdir(from)) {
  const extension = extname(file).toLowerCase();
  const { name } = parse(file);
  if (retired.has(name)) continue;
  if (['.png', '.jpg', '.jpeg', '.webp'].includes(extension)) {
    const result = await sharp(join(from, file))
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(join(to, `${name}.webp`));
    console.log(`${name}.webp  ${result.width}x${result.height}  ${Math.round(result.size / 1024)}KB`);
  } else if (extension === '.mp4') {
    await copyFile(join(from, file), join(to, `${name}.mp4`));
    console.log(`${name}.mp4`);
  }
}
