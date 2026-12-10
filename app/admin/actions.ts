'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { PlanId, Pricing } from '@/content/pricing';
import type { FaqItem, Settings } from '@/content/site';
import { adminConfigured, endSession, passwordMatches, requireAdmin, startSession, tooMany } from '@/lib/auth';
import * as db from '@/lib/db';
import { checks, cleanPhone, toSlug, toWhatsapp } from '@/lib/validate';

export type FormState = { ok?: string; error?: string; field?: string };

const text = (form: FormData, key: string, max = 500) => String(form.get(key) ?? '').trim().slice(0, max);
const clean = (value: unknown, max = 500) => String(value ?? '').trim().slice(0, max);
const id = (form: FormData) => Number(form.get('id')) || 0;
const refresh = () => revalidatePath('/', 'layout');
function rows(form: FormData, key: string): Record<string, unknown>[] {
  try {
    const value: unknown = JSON.parse(String(form.get(key) ?? '[]'));
    return Array.isArray(value) ? value.slice(0, 300).filter(item => item && typeof item === 'object') : [];
  } catch {
    return [];
  }
}

/* ---- ورود ---- */
export async function login(_previous: FormState, form: FormData): Promise<FormState> {
  if (!adminConfigured()) return { error: 'ADMIN_PASSWORD روی سرور تنظیم نشده یا کمتر از ۱۲ نویسه است.' };
  if (await tooMany('login', 8, 15)) return { error: 'تلاش زیاد بود. ۱۵ دقیقه دیگر امتحان کنید.' };
  if (!passwordMatches(String(form.get('password') ?? ''))) return { field: 'password', error: 'رمز درست نیست.' };
  await startSession();
  redirect('/admin');
}
export async function logout() {
  await endSession();
  redirect('/admin/login');
}

/* ---- نمونه‌کارها ---- */
export async function saveProject(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const projectId = id(form) || undefined;
  const slug = toSlug(text(form, 'slug', 60));
  const name = text(form, 'name', 80);
  const url = text(form, 'url', 300);
  const color = text(form, 'color', 7);
  const file = (key: string, type: 'webp' | 'mp4') => {
    const path = text(form, key, 100);
    return /^\/uploads\/[0-9a-f-]{36}\.(webp|mp4)$/.test(path) && path.endsWith(type) ? path : '';
  };
  if (!name) return { field: 'name', error: 'نام نمونه‌کار را بنویسید.' };
  const badSlug = checks.slug(slug);
  if (badSlug) return { field: 'slug', error: badSlug };
  if (await db.slugTaken(slug, projectId)) return { field: 'slug', error: 'این نشانی صفحه برای نمونه‌کار دیگری استفاده شده است.' };
  const badUrl = checks.url(url);
  if (badUrl) return { field: 'url', error: badUrl };

  await db.saveProject({
    id: projectId, slug, name, url,
    published: form.get('published') === 'on',
    guild: text(form, 'guild', 40) || 'سایر',
    summary: text(form, 'summary', 300),
    status: form.get('status') === 'building' ? 'building' : 'live',
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#17214d',
    cover: file('cover', 'webp'), mobileCover: file('mobileCover', 'webp'), video: file('video', 'mp4'),
    problem: text(form, 'problem', 1500),
    solution: text(form, 'solution', 3000).split('\n').map(line => line.trim()).filter(Boolean),
    result: text(form, 'result', 1000), quote: text(form, 'quote', 1000), quoteBy: text(form, 'quoteBy', 100),
  });
  refresh();
  redirect('/admin/projects');
}
export async function removeProject(form: FormData) {
  await requireAdmin();
  await db.deleteProject(id(form));
  refresh();
}
export async function setHomeProject(form: FormData) {
  await requireAdmin();
  const project = await db.getProjectById(id(form));
  if (project?.published) await db.setDoc('homeProject', project.id);
  refresh();
}
export async function moveProject(form: FormData) {
  await requireAdmin();
  await db.moveProject(id(form), form.get('step') === '-1' ? -1 : 1);
  refresh();
}

/* ---- درخواست‌ها ---- */
export async function saveLead(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const status = (Object.keys(db.leadStatuses) as db.LeadStatus[]).find(item => item === form.get('status')) ?? 'new';
  if (!(await db.followLead(id(form), status, text(form, 'note', 1000)))) return { field: 'note', error: 'بنویسید چه شد یا وضعیت را عوض کنید.' };
  revalidatePath('/admin', 'layout');
  return { ok: 'ذخیره شد' };
}
export async function removeLeadLog(form: FormData) {
  await requireAdmin();
  await db.deleteLeadLog(id(form));
  revalidatePath('/admin', 'layout');
}
export async function removeLead(form: FormData) {
  await requireAdmin();
  await db.deleteLead(id(form));
  revalidatePath('/admin', 'layout');
}

/* ---- متن‌ها ---- */
export async function saveTexts(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const phone = cleanPhone(text(form, 'phone', 20));
  const whatsapp = toWhatsapp(text(form, 'whatsapp', 20));
  const badPhone = checks.phone(phone);
  if (badPhone) return { field: 'phone', error: badPhone };
  const badWhatsapp = checks.whatsapp(whatsapp);
  if (badWhatsapp) return { field: 'whatsapp', error: badWhatsapp };
  const heroTitleA = text(form, 'heroTitleA', 80);
  if (!heroTitleA) return { field: 'heroTitleA', error: 'تیتر صفحه اول خالی است.' };
  const settings: Settings = {
    phone, whatsapp, heroTitleA,
    heroTitleB: text(form, 'heroTitleB', 80), heroLead: text(form, 'heroLead', 300), heroNote: text(form, 'heroNote', 40),
    mapNote: text(form, 'mapNote', 60), mapTitle: text(form, 'mapTitle', 120), mapLead: text(form, 'mapLead', 300),
    aboutTitle: text(form, 'aboutTitle', 120), aboutText: text(form, 'aboutText', 800),
    experience: rows(form, 'experience').map(row => ({ name: clean(row.name, 80), text: clean(row.text, 160) })),
  };
  const faq: FaqItem[] = rows(form, 'faq').map(row => ({ q: clean(row.q, 200), a: clean(row.a, 1500) }));
  if (settings.experience.some(row => !row.name)) return { error: 'یکی از سابقه‌ها نام ندارد.' };
  if (faq.some(row => !row.q || !row.a)) return { error: 'یکی از سؤال‌ها متن یا جواب ندارد.' };
  await db.setDoc('settings', settings);
  await db.setDoc('faq', faq);
  refresh();
  return { ok: 'ذخیره شد' };
}

/* ---- تعرفه ---- */
export async function savePricing(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const price = (value: unknown) => (value === null || value === '' || value === undefined || !Number.isFinite(Number(value)) ? null : Math.max(0, Number(value)));
  const plans = rows(form, 'plans').flatMap(row => {
    const planId = (['shop', 'intro', 'custom'] as PlanId[]).find(item => item === row.id);
    return planId ? [{ id: planId, title: clean(row.title, 80), text: clean(row.text, 160), price: price(row.price) }] : [];
  });
  if (plans.length === 0) return { error: 'تعرفه ذخیره نشد. صفحه را تازه کنید.' };
  if (plans.some(plan => !plan.title)) return { error: 'یکی از نوع‌های سایت عنوان ندارد.' };
  const seen = new Set<string>();
  const features: Pricing['features'] = rows(form, 'features').map(row => {
    let featureId = clean(row.id, 40);
    if (!featureId || seen.has(featureId)) featureId = randomUUID();
    seen.add(featureId);
    return {
      id: featureId, plan: row.plan === 'intro' ? 'intro' as const : 'shop' as const,
      group: clean(row.group, 60) || 'سایر', title: clean(row.title, 80), text: clean(row.text, 200),
      included: Boolean(row.included), ready: Boolean(row.ready), price: price(row.price),
      max: Math.min(20, Math.max(1, Math.floor(Number(row.max) || 1))),
    };
  });
  if (features.some(feature => !feature.title)) return { error: 'یکی از امکانات عنوان ندارد.' };
  await db.setDoc('pricing', { plans, features });
  refresh();
  return { ok: 'ذخیره شد' };
}
