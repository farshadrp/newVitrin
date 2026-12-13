'use server';

import { after } from 'next/server';
import type { PlanId } from '@/content/pricing';
import { tooMany } from './auth';
import { addLead, getPricing } from './db';
import { estimate, fa, million, type Selection } from './estimate';
import { notifyLead } from './hub/notify';
import { mailLead } from './mail';
import { checks, toMobile } from './validate';

export type LeadState = { ok?: boolean; error?: string; field?: string };

export async function submitLead(_previous: LeadState, form: FormData): Promise<LeadState> {
  const text = (key: string, max: number) => String(form.get(key) ?? '').trim().slice(0, max);
  if (text('website', 100)) return { ok: true }; // تله ربات‌ها

  const name = text('name', 100);
  const mobile = toMobile(text('mobile', 30));
  const shop = text('shop', 600);
  const plan = text('plan', 20);
  const invalid: LeadState[] = [
    { field: 'name', error: checks.name(name) },
    { field: 'mobile', error: checks.mobile(mobile) },
    // فرم پیش‌فاکتور این سؤال را ندارد و به‌جایش plan می‌فرستد
    { field: 'shop', error: plan ? '' : checks.shop(shop) },
  ];
  const failed = invalid.find(item => item.error);
  if (failed) return failed;
  if (await tooMany('lead', 5, 60)) return { error: 'چند درخواست پشت سر هم فرستاده‌اید. لطفاً تماس بگیرید.' };

  let summary = '';
  if (plan) {
    let selection: Selection = {};
    try { selection = JSON.parse(text('selection', 5000)) ?? {}; } catch { /* انتخاب نامعتبر نادیده گرفته می‌شود */ }
    const pricing = await getPricing();
    if (!pricing.plans.some(item => item.id === plan)) return { error: 'نوع سایت را دوباره انتخاب کنید.' };
    const result = estimate(pricing, plan as PlanId, selection);
    summary = [
      result.plan?.title,
      ...result.lines.map(line => `+ ${line.title}${line.count > 1 ? ` × ${fa(line.count)}` : ''} (${line.price === null ? 'قیمت در مشاوره' : line.price === 0 ? 'رایگان' : million(line.price)})`),
      `جمع: ${result.total === null ? 'پس از بررسی' : million(result.total)}${result.hasUnpriced ? ' + موارد بدون قیمت' : ''}`,
    ].join('\n');
  }
  const lead = { name, mobile, message: shop, estimate: summary };
  await addLead(lead);
  // اول بله؛ ایمیل فقط وقتی پیام بله به هیچ‌کس نرسید (پشتیبان). مشتری منتظر هیچ‌کدام نمی‌ماند.
  after(async () => {
    if (!(await notifyLead(lead))) await mailLead(lead);
  });
  return { ok: true };
}
