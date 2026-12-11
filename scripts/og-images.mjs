// تصویر اشتراک‌گذاری صفحه‌ها (تلگرام، واتساپ و…) را در public/og می‌سازد. عکس نمونه‌کارها را app/og/work خودش می‌سازد.
// اجرا: node scripts/og-images.mjs   (کروم لازم دارد؛ اگر پیدا نشد مسیرش را در CHROME بدهید)
// صنف تازه: یک خط به cards اضافه کنید و نام آن همان slug صفحه باشد.
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const file = path => pathToFileURL(resolve(path)).href;
const up = name => file(`public/uploads/${name}.webp`);
const jacob = ['28e47328-d847-4ebf-9570-400e21548d2c', 'f40751a1-9a2f-418e-bbbc-861614b804e5'];
const sarkhani = ['41b4e9fa-2b0c-4540-95d6-4b4ea8c3a7e1', '2c9c624d-a70d-46cd-a07b-f281b6510c86'];
const rayeheh = ['8ab737c9-0bfb-48e8-948a-14c4edf34abf', '29036e2c-6ec0-482a-bd3b-fef8a2cab7d4'];

const photo = (name, position) => `<div class="photo" style="background-image:url('${file(`public/media/${name}.webp`)}');background-position:${position}"></div>`;
const devices = ([desk, phone]) => `<div class="desk"><img src="${up(desk)}"></div><div class="phone"><img src="${up(phone)}"></div>`;
const row = sites => `<div class="row">${sites.map(([, phone]) => `<div class="phone"><img src="${up(phone)}"></div>`).join('')}</div>`;

const cards = [
  { name: 'home', wide: true, title: 'ویترین مغازه‌تان، <br><b>به وسعت ایران</b>', text: 'طراحی سایت فروشگاهی' },
  { name: 'pricing', title: 'قیمت طراحی<br><b>سایت فروشگاهی</b>', text: 'همین حالا برآورد هزینه‌تان را ببینید', art: photo('card-sale-kitchenware', '50% 8%') },
  { name: 'about', title: 'تخصص ما<br><b>سایت فروشگاهی</b>', text: 'شما از کارتان بگویید، فنی‌اش با ما', art: photo('card-listen-cosmetics', '50% 5%') },
  { name: 'guide', title: 'راهنمای طراحی<br><b>سایت فروشگاهی</b>', text: 'از قیمت تا سئو، به زبان ساده', art: photo('card-support-nuts', '50% 5%') },
  { name: 'work', title: 'نمونه‌کارهای<br><b>سایت فروشگاهی</b>', text: 'ببینید چه ساخته‌ایم', art: row([sarkhani, jacob, rayeheh]) },
  { name: 'clothing', title: 'طراحی سایت<br><b>فروش پوشاک</b>', text: 'با انتخاب رنگ و سایز', art: devices(jacob) },
  { name: 'watch', title: 'طراحی سایت<br><b>فروش ساعت</b>', text: 'ساعت مناسب بودجه، زود پیدا می‌شود', art: devices(sarkhani) },
  { name: 'perfume', title: 'طراحی سایت<br><b>فروش عطر</b>', text: 'عطر درست برای سلیقه مشتری', art: devices(rayeheh) },
  { name: 'nuts', title: 'طراحی سایت<br><b>فروش آجیل</b>', text: 'با هر وزن و بسته‌بندی، آماده فروش عید', art: photo('card-support-nuts', '50% 5%') },
  { name: 'home-appliances', title: 'طراحی سایت<br><b>فروش لوازم خانگی</b>', text: 'با فروش قسطی و قیمت روز در ترب', art: photo('card-sale-kitchenware', '50% 8%') },
];

const font = part => file(`node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-${part}-wght-normal.woff2`);
const html = ({ wide, title, text, art = '' }) => `<!doctype html><html lang="fa"><meta charset="utf-8"><style>
@font-face { font-family: V; font-weight: 100 900; src: url('${font('latin')}'); }
@font-face { font-family: V; font-weight: 100 900; src: url('${font('arabic')}'); unicode-range: U+0600-06FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC; }
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: 1200px; height: 630px; overflow: hidden; font-family: V; color: #fff; background: radial-gradient(800px 560px at 20% 60%, #24306f, #0a1030); }
.copy { position: absolute; z-index: 2; right: 72px; top: 0; height: 630px; width: 560px; display: flex; flex-direction: column; justify-content: center; }
.brand { display: flex; align-items: center; gap: 16px; font-size: 34px; font-weight: 700; margin-bottom: 40px; }
.brand svg { width: 60px; }
h1 { font-size: 68px; line-height: 1.45; font-weight: 800; white-space: nowrap; }
h1 b { color: #ffc83d; font-weight: 800; }
p { margin-top: 24px; font-size: 32px; color: #e3e6f7; white-space: nowrap; }
.photo { position: absolute; left: 0; top: 0; width: 560px; height: 630px; background-size: cover; mask: linear-gradient(90deg, #000 78%, transparent); }
.desk, .phone { position: absolute; overflow: hidden; background: #0b0d16; box-shadow: 0 24px 60px #0008; }
img { display: block; width: 100%; }
.desk { left: -190px; top: 84px; width: 720px; height: 600px; padding: 14px; border-radius: 24px; }
.desk img { border-radius: 12px; }
.phone { left: 330px; top: 190px; width: 230px; height: 600px; padding: 10px; border-radius: 38px; }
.phone img { border-radius: 28px; }
.row .phone { width: 210px; }
.row .phone:nth-child(1) { left: 30px; top: 190px; } .row .phone:nth-child(2) { left: 210px; top: 90px; z-index: 1; } .row .phone:nth-child(3) { left: 390px; top: 190px; }
${wide ? `body { background: linear-gradient(#0a1030 30%, #0a103000 62%), url('${file('public/media/hero-wide-variety.webp')}') center bottom / 1200px auto; }
.copy { right: 0; width: 1200px; height: auto; padding-top: 34px; align-items: center; text-align: center; }
.brand { margin-bottom: 14px; } h1 { font-size: 60px; line-height: 1.3; } h1 br { display: none; } p { margin-top: 8px; font-size: 30px; }` : ''}
</style><div class="copy" dir="rtl"><div class="brand"><svg viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#141d4a"/><path d="M7 7h18l2 6a3.6 3.6 0 0 1-7.3 0 3.7 3.7 0 0 1-7.4 0A3.6 3.6 0 0 1 5 13z" fill="#fff"/><path d="M8 18h16v7H8z" fill="#ffc83d"/></svg>نیوویترین</div><h1>${title}</h1><p>${text}</p></div>${art}</html>`;

const temp = await mkdtemp(join(tmpdir(), 'og-'));
await mkdir('public/og', { recursive: true });
try {
  for (const card of cards) {
    const page = join(temp, `${card.name}.html`);
    const shot = join(temp, `${card.name}.png`);
    await writeFile(page, html(card));
    execFileSync(chrome, ['--headless=new', '--disable-extensions', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(temp, 'profile')}`, '--window-size=1200,630', '--virtual-time-budget=5000', `--screenshot=${shot}`, pathToFileURL(page).href], { stdio: 'ignore' });
    const result = await sharp(shot).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/og/${card.name}.jpg`);
    console.log(`${card.name}.jpg  ${Math.round(result.size / 1024)}KB`);
  }
} finally {
  await rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
