'use client';

import type { FormEvent } from 'react';

export function Consultation() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email) return;
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent('درخواست مشاورهٔ ویکندو');
    const body = encodeURIComponent(`نام: ${data.get('name')}\nایمیل: ${data.get('email')}\n\n${data.get('project')}`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  }

  return (
    <section id="consultation" className="shell consultation" aria-labelledby="consultation-title">
      <h2 id="consultation-title">دریافت مشاوره رایگان</h2>
      <form className="consultation-form" onSubmit={prepareEmail}>
        <label>نام و نام خانوادگی<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>ایمیل<input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
        <label>دربارهٔ پروژه<textarea name="project" rows={4} required maxLength={1000} /></label>
        <button className="pill primary" disabled={!email}>آماده‌سازی ایمیل</button>
        {!email && <p className="subtext">ارسال درخواست پس از تنظیم ایمیل ویکندو فعال می‌شود.</p>}
      </form>
    </section>
  );
}
