'use client';

import { startTransition, useActionState, type ReactNode } from 'react';
import { useFormCheck } from './form-check';
import { submitLead, type LeadState } from '@/lib/lead-action';

type Props = { phone: string; telegram: string; askShop?: boolean; submitLabel?: string; children?: ReactNode };

export function LeadForm({ phone, telegram, askShop, submitLabel = 'درخواست مشاوره رایگان', children }: Props) {
  const [state, send, pending] = useActionState<LeadState, FormData>(submitLead, {});
  const check = useFormCheck(state, true);

  if (state.ok) {
    return (
      <div className="consultation-form" role="status">
        <p className="form-done">درخواستتان رسید. به‌زودی با شما تماس می‌گیریم.</p>
        {telegram && <a className="button button-ghost" href={`https://t.me/${telegram}`} target="_blank" rel="noreferrer">عجله دارید؟ در تلگرام پیام بدهید</a>}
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
      </div>
      {phone && (
        <a className="call-now" href={`tel:${phone}`}>
          <span>مایلید که همین الان حرف بزنیم؟</span>
          <b dir="ltr">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
            {phone.replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]!)}
          </b>
        </a>
      )}
      {telegram && <a className="button button-ghost" href={`https://t.me/${telegram}`} target="_blank" rel="noreferrer">پیام در تلگرام</a>}
      {phone && <a className="text-link save-contact" href="/newvitrin.vcf">ذخیره شماره ما در مخاطبین</a>}
    </form>
  );
}
