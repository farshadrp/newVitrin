export const pricing = {
  intro: {
    title: 'سایت معرفی و شرکتی',
    base: 38,
    options: [
      { id: 'pages', label: 'صفحات اختصاصی خدمات و نمونه‌کارها', price: 10 },
      { id: 'crm', label: 'مدیریت مشتریان و فرم‌ساز اختصاصی', price: 7 },
    ],
  },
  shop: {
    title: 'سایت فروشگاهی',
    base: 48,
    options: [
      { id: 'retention', label: 'پیگیری خودکار مشتری و مدیریت فروش', price: 10 },
      { id: 'accounting_link', label: 'اتصال به حسابداری ثالث', price: 15 },
      { id: 'accounting_full', label: 'حسابداری اختصاصی کامل', price: 40 },
      { id: 'pos', label: 'مدیریت فروش حضوری و صندوق', price: 10 },
      { id: 'dollar', label: 'به‌روزرسانی قیمت بر اساس دلار', price: 5 },
      { id: 'ai', label: 'پاسخ‌گویی خودکار با هوش مصنوعی', price: 10 },
    ],
  },
  custom: {
    title: 'وب‌سایت با کاربری خاص',
    base: null,
    options: [],
  },
} as const;

export const language = { price: 5, max: 10 };
