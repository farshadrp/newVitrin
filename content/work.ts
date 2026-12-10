export type Project = {
  id: number;
  slug: string;
  published: boolean;
  name: string;
  /** صنف؛ دسته‌بندی صفحه نمونه‌کارها از همین ساخته می‌شود */
  guild: string;
  summary: string;
  status: 'live' | 'building';
  url: string;
  color: string;
  /** نشانی فایل‌ها: /uploads/… */
  cover: string;
  mobileCover: string;
  video: string;
  problem: string;
  solution: string[];
  /** فقط عدد و نتیجه واقعی */
  result: string;
  quote: string;
  quoteBy: string;
};

export const emptyProject: Omit<Project, 'id'> = {
  slug: '', published: false, name: '', guild: '', summary: '', status: 'live', url: '', color: '#17214d',
  cover: '', mobileCover: '', video: '', problem: '', solution: [], result: '', quote: '', quoteBy: '',
};

/** عکس‌های این‌ها در public/uploads است. فقط بار اول داخل دیتابیس می‌رود؛ بعد از آن نمونه‌کارها از /admin/projects مدیریت می‌شوند. */
export const seedProjects: Omit<Project, 'id'>[] = [
  {
    ...emptyProject,
    slug: 'jacob-botik',
    published: true,
    name: 'پوشاک Jacob',
    guild: 'پوشاک',
    summary: 'فروشگاه اینترنتی پوشاک زنانه، طراحی‌شده برای خریداری که با موبایل از اینستاگرام می‌آید.',
    status: 'building',
    color: '#912253',
    cover: '/uploads/28e47328-d847-4ebf-9570-400e21548d2c.webp',
    mobileCover: '/uploads/f40751a1-9a2f-418e-bbbc-861614b804e5.webp',
    problem: 'خریدار باید بدون پرسیدن در دایرکت، رنگ و سایزش را انتخاب کند و سفارش درست ثبت شود.',
    solution: [
      'انتخاب رنگ و سایز پیش از خرید و راهنمای سایز برای هر دسته',
      'ورود با کد پیامکی، بدون رمز عبور',
      'کارت‌به‌کارت با عکس فیش و تأیید در پنل',
      'چاپ فاکتور و برچسب پستی از پنل مدیریت',
      'پیگیری سفارش و تیکت پشتیبانی برای مشتری',
    ],
  },
  {
    ...emptyProject,
    slug: 'sarkhani-watch',
    published: true,
    name: 'ساعت سرخانی',
    guild: 'ساعت',
    summary: 'فروشگاه اینترنتی ساعت مچی اورجینال مردانه، زنانه و ست.',
    url: 'https://sarkhaniwatch.ir',
    color: '#4a0508',
    cover: '/uploads/41b4e9fa-2b0c-4540-95d6-4b4ea8c3a7e1.webp',
    mobileCover: '/uploads/2c9c624d-a70d-46cd-a07b-f281b6510c86.webp',
    problem: 'خریدار ساعت باید بین مدل‌های شبیه هم، ساعت دلخواهش را راحت پیدا کند و با خیال راحت آنلاین بخرد.',
    solution: [
      'دسته‌بندی ساعت‌ها به مردانه، زنانه و ست، و سبک‌های کلاسیک، رسمی، اسپرت و لوکس',
      'فیلتر بر اساس قیمت، رنگ بدنه، رنگ صفحه و موجودی',
      'مقایسه ساعت‌ها و فهرست علاقه‌مندی',
      'نمایش تخفیف کنار قیمت قبلی هر ساعت',
      'وبلاگ راهنمای خرید و نگهداری ساعت',
    ],
  },
  {
    ...emptyProject,
    slug: 'rayeheh',
    published: true,
    name: 'آتلیه رایحه',
    guild: 'عطر',
    summary: 'فروشگاه اینترنتی عطر که با هفت سؤال کوتاه، عطر نزدیک به سلیقه هر خریدار را پیدا می‌کند.',
    status: 'building',
    color: '#5a3a22',
    cover: '/uploads/8ab737c9-0bfb-48e8-948a-14c4edf34abf.webp',
    mobileCover: '/uploads/29036e2c-6ec0-482a-bd3b-fef8a2cab7d4.webp',
    problem: 'عطر را نمی‌شود از پشت صفحه بو کرد. خریدار بین اسم‌ها و نت‌ها سردرگم می‌شود و نمی‌داند کدام به سلیقه‌اش می‌خورد.',
    solution: [
      'هفت سؤال کوتاه درباره سلیقه، موقعیت و بودجه، بدون اصطلاحات تخصصی',
      'مرتب کردن عطرها بر اساس درصد هم‌خوانی با جواب‌های خریدار',
      'کنار گذاشتن بوهایی که خریدار دوست ندارد',
      'تستر ۵ میل برای امتحان پیش از خرید شیشه کامل',
      'داستان تصویری ساخت عطر که با اسکرول جلو می‌رود',
      'سبد خرید و فرم سفارش با انتخاب روش ارسال، مناسب موبایل',
    ],
  },
  {
    ...emptyProject,
    slug: 'faren',
    published: true,
    name: 'عطر فارن، مهدی عظیمی',
    guild: 'عطر',
    summary: 'فروشگاه اینترنتی عطر با برند شخصی مهدی عظیمی، که با چند سؤال ساده عطر مناسب هر کس را پیشنهاد می‌دهد.',
    status: 'building',
    color: '#800020',
    cover: '/uploads/2ee67661-aaa5-488f-92cc-3ff8646a3218.webp',
    mobileCover: '/uploads/b5712a51-0e19-4020-b7f2-9b06d82fcd14.webp',
    problem: 'عطر را از پشت صفحه نمی‌شود بو کرد. خریداری که نمی‌داند چه بویی به او می‌آید، باید بتواند با خیال راحت انتخاب کند.',
    solution: [
      'سلیقه‌یاب با ۷ سؤال کوتاه که عطرها را با درصد هم‌خوانی پیشنهاد می‌دهد',
      'امکان سفارش تستر ۵ میل پیش از خرید شیشه کامل',
      'جستجوی فوری با نام فارسی یا لاتین عطر، برند و نت‌های بو',
      'فیلتر عطرها بر اساس خانواده بو و جنسیت',
      'طراحی اختصاصی با حال‌وهوای کاغذ کرافت و منوی پایین در موبایل',
    ],
  },
];
