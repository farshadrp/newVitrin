'use client';

import type { FormEvent } from 'react';

/** شماره‌ها در .env.local تنظیم می‌شوند؛ تا اتصال پنل، درخواست در واتساپ خود کاربر آماده می‌شود. */
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP;
const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE;

export function Consultation() {
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!whatsapp) return;
    const data = new FormData(event.currentTarget);
    const text = `درخواست مشاوره از newvitrin.ir\nنام: ${data.get('name')}\nموبایل: ${data.get('mobile')}\nفروشگاه: ${data.get('shop')}`;
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }

  return (
    <form className="consultation-form" onSubmit={prepare}>
      <label>نام شما<input name="name" autoComplete="name" required maxLength={100} /></label>
      <label>شماره موبایل<input name="mobile" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" required maxLength={20} /></label>
      <label>چه می‌فروشید؟<textarea name="shop" rows={3} required maxLength={600} placeholder="مثلاً مانتو و شومیز زنانه، بیشتر در اینستاگرام" /></label>
      <div className="form-actions">
        <button className="button" disabled={!whatsapp}>ارسال در واتساپ</button>
        {phone && <a className="button button-ghost" href={`tel:${phone}`} dir="ltr">{phone}</a>}
      </div>
      {!whatsapp && <p className="form-note">ثبت درخواست به‌زودی فعال می‌شود.</p>}
    </form>
  );
}
