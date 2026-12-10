// دست‌خط‌های chatgpt-content/handwriting را به ماسک شفاف در public/media/hand تبدیل می‌کند.
// اجرا: node scripts/import-handwriting.mjs
// مختصات strokes به پیکسل عکس اصلی است: سرکش یا دنباله‌ای که لبه عکس بریده، از نو کشیده می‌شود.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const inks = [
  { name: 'mahal', text: 'مشتری‌ات فقط اهل محل نیست' },
  { name: 'closing', text: 'ویترین بعدی مال شماست' },
  { name: 'key', text: 'کلیدش دست خودتونه', strokes: [[385.6, 11.2, 409, -6.4]], joints: [[385.6, 11.2, 387, 21.5]] },
  { name: 'channels', text: 'مشتری از کجا پیدایتان می‌کند؟', strokes: [[192, 13, 215, -5.6], [341, -1, 364, -19.6]], joints: [[192, 13, 191.4, 22.5], [341, -1, 340.6, 9]] },
  { name: 'selling', text: 'سایتی که نفروشد پیشنهاد نمی‌کنیم', strokes: [[391.4, 13, 414, -5.2], [174.6, 12.4, 197.5, -6.1]], joints: [[391.4, 13, 391, 23], [174.6, 12.4, 174.6, 23]], tails: [[134, 63, 131.4, 77]] },
  { name: 'night', text: 'شب‌ها هم بازه!', tails: [[260.8, 63, 258.2, 77]] },
  { name: 'about', text: 'شما از کارتون بگید، فنی‌اش با ما', strokes: [[391, 15, 414, -4], [314, 2.9, 325, -5], [307, 2.2, 318, -6.8]], joints: [[391, 15, 382, 21.5], [301, 8.5, 300.3, 18.5]] },
  { name: 'invite', text: 'اجازه بدهید این بار، ویترین شما را ما بچینیم' },
];
const top = 30, bottom = 14, scale = 4;

/** خط قلم: از نازک به کلفت (سرکش) یا برعکس (دنباله) */
function pen([x1, y1, x2, y2], from, to) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const nx = -(y2 - y1) / length, ny = (x2 - x1) / length;
  const p = (x, y, w) => `${(x + nx * w) * scale} ${(y + top + ny * w) * scale}`;
  const dot = (x, y, r) => `<circle cx="${x * scale}" cy="${(y + top) * scale}" r="${r * scale}"/>`;
  return `<path d="M${p(x1, y1, from)}L${p(x2, y2, to)}L${p(x2, y2, -to)}L${p(x1, y1, -from)}Z"/>${dot(x1, y1, from)}${dot(x2, y2, to)}`;
}

await mkdir('public/media/hand', { recursive: true });
const entries = [];
for (const { name, text, strokes = [], joints = [], tails = [] } of inks) {
  const source = sharp(`chatgpt-content/handwriting/${name}.png`);
  const meta = await source.metadata();
  const height = meta.height + top + bottom;
  const padded = await source.flatten({ background: '#fff' }).extend({ top, bottom, background: '#fff' }).png().toBuffer();
  const W = meta.width * scale, H = height * scale;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${strokes.map(s => pen(s, 0.9, 1.15)).join('')}${joints.map(s => pen(s, 0.9, 0.9)).join('')}${tails.map(s => pen(s, 0.95, 0.5)).join('')}</svg>`;
  const big = await sharp(padded).resize(W, H, { kernel: 'cubic', fit: 'fill' }).png().toBuffer();
  const inked = await sharp(big).composite([{ input: Buffer.from(svg) }]).flatten({ background: '#fff' }).png().toBuffer();
  // نرم کردن لبه و کمی کلفت کردن خط؛ عدد ۱۷۵ بزرگ‌تر یعنی خط کلفت‌تر
  const soft = await sharp(inked).greyscale().blur(1.8).extractChannel(0).raw().toBuffer();
  const raw = Buffer.from(soft.map(v => Math.max(0, Math.min(255, (175 - v) * 3.2 + 128))));
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (raw[y * W + x] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const box = { left: Math.max(0, x0 - 6), top: Math.max(0, y0 - 6) };
  box.width = Math.min(W - box.left, x1 - box.left + 7);
  box.height = Math.min(H - box.top, y1 - box.top + 7);
  const png = await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } }).joinChannel(raw, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
  await sharp(png).extract(box).png().toBuffer().then(b => sharp(b).resize({ width: Math.round((box.width / scale) * 2.5) })).then(s => s.webp({ quality: 85, alphaQuality: 95 }).toFile(`public/media/hand/${name}.webp`));
  entries.push(`  '${text}': { src: '/media/hand/${name}.webp', width: ${box.width / scale}, height: ${box.height / scale} },`);
}
await writeFile('content/inks.ts', `/** ساخته‌شده با scripts/import-handwriting.mjs. کلید، خود متن است؛ متن دیگر با فونت دست‌نویس می‌آید. */
export const inks: Record<string, { src: string; width: number; height: number }> = {
${entries.join('\n')}
};
`);
