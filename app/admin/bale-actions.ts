'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { sendText } from '@/lib/hub/bale';
import * as hub from '@/lib/hub/db';
import type { FormState } from './actions';

const text = (form: FormData, key: string, max = 200) => String(form.get(key) ?? '').trim().slice(0, max);
const refresh = () => revalidatePath('/admin/bale');

/* ---- فروشگاه‌ها ---- */
export async function saveHubStore(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, 'id', 30).toLowerCase();
  const name = text(form, 'name', 60);
  const cmsUrl = text(form, 'cmsUrl', 200).replace(/\/+$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id === hub.SELF) return { field: 'id', error: 'شناسه فقط حروف کوچک انگلیسی، عدد و خط تیره. مثل jacob.' };
  if (!name) return { field: 'name', error: 'نام فروشگاه را بنویسید.' };
  if (!URL.canParse(cmsUrl) || !/^https?:$/.test(new URL(cmsUrl).protocol)) return { field: 'cmsUrl', error: 'نشانی وردپرس را کامل بنویسید. مثل https://wp.jacob-botik.ir' };
  hub.saveStore({ id, name, cmsUrl, local: form.get('local') === 'on' });
  refresh();
  return { ok: 'ذخیره شد.' };
}
export async function renewHubSecret(form: FormData) {
  await requireAdmin();
  hub.renewSecret(text(form, 'id', 30));
  refresh();
}
export async function removeHubStore(form: FormData) {
  await requireAdmin();
  hub.deleteStore(text(form, 'id', 30));
  refresh();
}

/* ---- حساب‌های خود نیوویترین (خبر فرم مشاوره) ---- */
export async function makeSelfLink(form: FormData) {
  await requireAdmin();
  const { code } = hub.createLinkCode(hub.SELF, randomBytes(6).toString('hex'), text(form, 'label', 60));
  redirect(`/admin/bale?code=${code}`);
}
export async function unlinkSelf(form: FormData) {
  await requireAdmin();
  const removed = hub.removeLink(hub.SELF, text(form, 'ref', 64));
  if (removed) await sendText(removed.chat, `اتصال شما به ${hub.selfName} قطع شد.`).catch(() => undefined);
  refresh();
}
export async function testSelf(form: FormData) {
  await requireAdmin();
  const link = hub.getLink(hub.SELF, text(form, 'ref', 64));
  if (link) await sendText(link.chat, '✅ پیام آزمایشی نیوویترین. درخواست‌های تازه‌ی فرم مشاوره همین‌جا می‌آید.').catch(() => undefined);
}
