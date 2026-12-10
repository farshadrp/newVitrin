/** نمونه‌کارها. برای افزودن نمونهٔ تازه یک آیتم به همین فهرست اضافه کنید (بعداً از پنل می‌آید). */
export type Project = {
  slug: string;
  name: string;
  /** صنف؛ فیلتر صفحهٔ نمونه‌کارها از همین ساخته می‌شود */
  guild: string;
  summary: string;
  status: 'live' | 'building';
  /** نشانی سایت، فقط وقتی بالا آمده باشد */
  url?: string;
  color: string;
  /** نام فایل عکس در public/media، بدون پسوند */
  cover?: string;
  problem?: string;
  solution?: string[];
  /** فقط عدد و نتیجهٔ واقعی */
  result?: string;
};

export const projects: Project[] = [
  {
    slug: 'jacob-botik',
    name: 'پوشاک Jacob',
    guild: 'پوشاک',
    summary: 'فروشگاه اینترنتی پوشاک زنانه، طراحی‌شده برای خریداری که با موبایل از اینستاگرام می‌آید.',
    status: 'building',
    color: '#912253',
    cover: 'work-jacob-botik',
    problem: 'خریدار باید بدون پرسیدن در دایرکت، رنگ و سایزش را انتخاب کند و سفارش درست ثبت شود.',
    solution: [
      'انتخاب رنگ و سایز پیش از خرید و راهنمای سایز برای هر دسته',
      'ورود با کد پیامکی، بدون رمز عبور',
      'کارت‌به‌کارت با عکس فیش و تأیید در پنل',
      'چاپ فاکتور و برچسب پستی از پنل مدیریت',
      'پیگیری سفارش و تیکت پشتیبانی برای مشتری',
    ],
  },
];

/** سابقهٔ همکاری؛ متن دقیق نقش باید تأیید شود (TODO.md) */
export const experience = [
  { name: 'ایران‌خودرو', text: 'تجربهٔ همکاری' },
  { name: 'سامانهٔ فروش اینترنتی', text: 'طراحی سامانه در مقیاس بزرگ' },
];

export const getProject = (slug: string) => projects.find(project => project.slug === slug);
