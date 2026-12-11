import nodemailer from 'nodemailer';
import { brand } from '@/content/site';

type Lead = { name: string; mobile: string; message: string; estimate: string };

/** خبر درخواست تازه با جیمیل. بدون MAIL_USER و MAIL_PASSWORD ایمیلی نمی‌رود و درخواست فقط در پنل می‌ماند. */
export async function mailLead({ name, mobile, message, estimate }: Lead) {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASSWORD?.replace(/\s/g, ''); // گوگل رمز را چهارتا چهارتا با فاصله نشان می‌دهد
  if (!user || !pass) return console.warn('[mail] MAIL_USER یا MAIL_PASSWORD تنظیم نشده؛ ایمیل درخواست تازه فرستاده نشد.');

  try {
    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass },
      connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 30_000,
    });
    await transport.sendMail({
      from: { name: 'نیوویترین', address: user },
      to: process.env.MAIL_TO || user,
      subject: `درخواست تازه از ${name}`,
      text: [`نام: ${name}`, `موبایل: ${mobile}`, message, estimate, `پنل: ${brand.url}/admin`].filter(Boolean).join('\n\n'),
    });
  } catch (error) {
    // درخواست در پنل ثبت شده؛ خطای ایمیل نباید به مشتری برسد
    console.error('[mail] ایمیل درخواست تازه فرستاده نشد:', error);
  }
}
