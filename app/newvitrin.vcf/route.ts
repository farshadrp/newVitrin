import sharp from 'sharp';
import { brand } from '@/content/site';
import { getSettings } from '@/lib/db';
import { cleanPhone } from '@/lib/validate';

/** عکس مخاطب: همان app/icon.svg با گوشه صاف، چون گوشی خودش دایره می‌برد */
const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="320" height="320"><path d="M0 0h32v32H0z" fill="#0a1030"/><path d="M7 7h18l2 6a3.6 3.6 0 0 1-7.3 0 3.7 3.7 0 0 1-7.4 0A3.6 3.6 0 0 1 5 13z" fill="#fff"/><path d="M8 18h16v7H8z" fill="#ffc83d"/></svg>';

/** خط‌های بلند vCard باید شکسته شوند و ادامه‌شان با فاصله شروع شود */
const fold = (line: string) => line.replace(/.{72}(?=.)/g, '$&\r\n ');

/** کارت مخاطب برای دفترچه تلفن. شماره از /admin/texts می‌آید. */
export async function GET() {
  const { phone } = await getSettings();
  if (!phone) return new Response(null, { status: 404 });

  const name = `${brand.name} | طراحی سایت`;
  const photo = (await sharp(Buffer.from(icon)).jpeg({ quality: 90 }).toBuffer()).toString('base64');
  const card = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${name};;;`,
    `FN:${name}`,
    `TEL;TYPE=CELL:${cleanPhone(phone).replace(/^0/, '+98')}`,
    `URL:${brand.url}`,
    fold(`PHOTO;ENCODING=b;TYPE=JPEG:${photo}`),
    'END:VCARD',
    '',
  ].join('\r\n');

  // inline تا آیفون به‌جای دانلود، کارت مخاطب را باز کند
  return new Response(card, {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'inline; filename="newvitrin.vcf"',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
