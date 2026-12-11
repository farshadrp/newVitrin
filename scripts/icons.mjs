// همه آیکون‌های سایت را از app/icon.svg می‌سازد. اجرا: npm run icons
// لوگو عوض شد؟ app/icon.svg را عوض کنید و دوباره اجرا کنید. این جاها نسخه جدای خودشان را دارند:
// components/header.tsx، app/(site)/card/page.tsx، app/newvitrin.vcf/route.ts، scripts/og-images.mjs و print/business-card.html
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = await readFile('app/icon.svg', 'utf8');
// اپل و اندروید گوشه‌ها را خودشان گرد می‌کنند؛ نسخه بدون گوشه گرد لازم دارند
const square = svg.replace(' rx="7"', '');
if (square === svg) throw new Error('rx="7" در app/icon.svg پیدا نشد');

const png = (source, size) => sharp(Buffer.from(source), { density: 72 * size / 32 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** فایل ico با چند اندازه png */
async function ico(sizes) {
  const images = await Promise.all(sizes.map(size => png(svg, size)));
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach((image, index) => {
    const at = 6 + 16 * index;
    head.writeUInt8(sizes[index], at);
    head.writeUInt8(sizes[index], at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(image.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += image.length;
  });
  return Buffer.concat([head, ...images]);
}

await mkdir('public/icons', { recursive: true });
const files = {
  'app/favicon.ico': await ico([16, 32, 48]),
  'app/apple-icon.png': await sharp(await png(square, 180)).removeAlpha().png().toBuffer(),
  'public/logo.png': await png(svg, 512),
  'public/icons/192.png': await png(svg, 192),
  'public/icons/512.png': await png(svg, 512),
  'public/icons/maskable-512.png': await sharp(await png(square, 512)).removeAlpha().png().toBuffer(),
};
for (const [path, data] of Object.entries(files)) {
  await writeFile(path, data);
  console.log(`${path}  ${(data.length / 1024).toFixed(1)}KB`);
}
