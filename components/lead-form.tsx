'use client';

import { startTransition, useActionState, type ReactNode } from 'react';
import { useFormCheck } from './form-check';
import { submitLead, type LeadState } from '@/lib/lead-action';

type Props = { phone: string; whatsapp: string; askShop?: boolean; submitLabel?: string; children?: ReactNode };

export function LeadForm({ phone, whatsapp, askShop, submitLabel = 'درخواست مشاوره رایگان', children }: Props) {
  const [state, send, pending] = useActionState<LeadState, FormData>(submitLead, {});
  const check = useFormCheck(state, true);

  if (state.ok) {
    return (
      <div className="consultation-form" role="status">
        <p className="form-done">درخواستتان رسید. به‌زودی با شما تماس می‌گیریم.</p>
        {whatsapp && <a className="button button-ghost" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">عجله دارید؟ در واتساپ پیام بدهید</a>}
      </div>
    );
  }

  return (
    <form className="consultation-form" {...check.props} onSubmit={event => {
      event.preventDefault();
      if (!check.passes()) return;
      const data = new FormData(event.currentTarget);
      startTransition(() => send(data));
    }}>
      {children}
      <label>نام شما<input name="name" data-check="name" autoComplete="name" required maxLength={100} /></label>
      <label>شماره موبایل<input name="mobile" data-check="mobile" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" required maxLength={20} placeholder="09…" /></label>
      {askShop && <label>چه می‌فروشید؟<textarea name="shop" data-check="shop" rows={3} required maxLength={600} placeholder="مثلاً لوازم خانگی، در مغازه و اینستاگرام" /></label>}
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state.error && !state.field && <p className="form-error" role="alert">{state.error}</p>}
      <div className="form-actions">
        <button className="button" disabled={pending}>{pending ? 'در حال ارسال' : submitLabel}</button>
        {phone && <a className="button button-ghost" href={`tel:${phone}`} dir="ltr">{phone}</a>}
      </div>
    </form>
  );
}
