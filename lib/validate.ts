/** قاعده ورودی‌ها؛ هم مرورگر (data-check) و هم سرور از همین‌ها استفاده می‌کنند. هر قاعده متن خطا برمی‌گرداند یا رشته خالی. */

export const latinDigits = (value: string) =>
  value.replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

/** رقم لاتین، بدون فاصله و خط تیره. حرف‌ها می‌مانند تا قاعده ردشان کند. */
export const cleanPhone = (value: string) => latinDigits(value).replace(/[\s()./_-]|\p{Cf}/gu, '');

/** 0912…، 912…، 98912…، 0098912… و +98912… همه می‌شوند 0912… */
export const toMobile = (value: string) => cleanPhone(value).replace(/^(\+98|0098|98)?0?(?=9\d{9}$)/, '0');

/** شماره wa.me: بدون + و صفر اول */
export const toWhatsapp = (value: string) => {
  const mobile = toMobile(value);
  return /^09\d{9}$/.test(mobile) ? `98${mobile.slice(1)}` : mobile.replace(/^(\+|00)/, '');
};

export const toSlug = (value: string) => value.trim().toLowerCase();

const letters = (value: string) => value.match(/\p{L}/gu)?.length ?? 0;

export const checks = {
  name: (value: string) => (!value ? 'نامتان را بنویسید.' : letters(value) < 2 || /https?:|www\./i.test(value) ? 'نامتان را درست بنویسید.' : ''),
  mobile: (value: string) => {
    if (!value) return 'شماره موبایلتان را بنویسید.';
    return /^09\d{9}$/.test(toMobile(value)) ? '' : 'شماره موبایل را ۱۱ رقمی و با ۰۹ بنویسید.';
  },
  shop: (value: string) => (!value ? 'بنویسید چه می‌فروشید.' : letters(value) < 2 ? 'کمی بیشتر توضیح بدهید چه می‌فروشید.' : ''),
  phone: (value: string) => (!value || /^(0\d{10}|\d{4,8}|\+\d{8,15})$/.test(cleanPhone(value)) ? '' : 'شماره تلفن درست نیست. با کد شهر یا با ۰۹ بنویسید.'),
  whatsapp: (value: string) => (!value || /^[1-9]\d{9,14}$/.test(toWhatsapp(value)) ? '' : 'شماره واتساپ درست نیست. مثل ۰۹۱۲۳۴۵۶۷۸۹ بنویسید.'),
  slug: (value: string) => {
    if (!value) return 'نشانی صفحه را بنویسید.';
    return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(toSlug(value)) ? '' : 'نشانی صفحه فقط حروف انگلیسی، عدد و خط تیره باشد. مثل sarkhani-watch.';
  },
  url: (value: string) => {
    if (!value) return '';
    if (!/^https?:\/\//i.test(value)) return 'لینک سایت باید با https:// شروع شود.';
    return !/\s/.test(value) && URL.canParse(value) && /[^.]\.[^.]{2,}$/.test(new URL(value).hostname) ? '' : 'لینک سایت درست نیست. مثل https://example.com بنویسید.';
  },
} satisfies Record<string, (value: string) => string>;

export type Check = keyof typeof checks;
