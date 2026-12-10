'use server';

import type { PlanId } from '@/content/pricing';
import { tooMany } from './auth';
import { addLead, getPricing } from './db';
import { estimate, fa, million, type Selection } from './estimate';

export type LeadState = { ok?: boolean; error?: string };

const latinDigits = (value: string) =>
  value.replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

export async function submitLead(_previous: LeadState, form: FormData): Promise<LeadState> {
  const text = (key: string, max: number) => String(form.get(key) ?? '').trim().slice(0, max);
  if (text('website', 100)) return { ok: true }; // تلهٔ ربات‌ها

  const name = text('name', 100);
  const mobile = latinDigits(text('mobile', 30)).replace(/[^\d+]/g, '').replace(/^(\+98|0098|98)/, '0');
  if (!name) return { error: 'نامتان را بنویسید.' };
  if (!/^09\d{9}$/.test(mobile)) return { error: 'شماره موبایل را ۱۱ رقمی و با ۰۹ بنویسید.' };
  if (await tooMany('lead', 5, 60)) return { error: 'چند درخواست پشت سر هم فرستاده‌اید. لطفاً تماس بگیرید.' };

  let summary = '';
  const plan = text('plan', 20);
  if (plan) {
    let selection: Selection = {};
    try { selection = JSON.parse(text('selection', 5000)) ?? {}; } catch { /* انتخاب نامعتبر نادیده گرفته می‌شود */ }
    const result = estimate(await getPricing(), plan as PlanId, selection);
    summary = [
      result.plan?.title,
      ...result.lines.map(line => `+ ${line.title}${line.count > 1 ? ` × ${fa(line.count)}` : ''} (${line.price === null ? 'قیمت در مشاوره' : million(line.price)})`),
      `جمع: ${result.total === null ? 'پس از بررسی' : million(result.total)}${result.hasUnpriced ? ' + موارد بدون قیمت' : ''}`,
    ].join('\n');
  }
  await addLead({ name, mobile, message: text('shop', 600), estimate: summary });
  return { ok: true };
}
