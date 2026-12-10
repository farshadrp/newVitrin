import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

const cookieName = 'nv_admin';
const maxAge = 60 * 60 * 24 * 14;
let cached: { password: string; key: Buffer } | undefined;

/** کلید امضای نشست از خود رمز ساخته می‌شود؛ با عوض کردن رمز همهٔ نشست‌ها باطل می‌شوند. */
function signingKey() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12) return undefined;
  if (cached?.password !== password) cached = { password, key: scryptSync(password, 'newvitrin-admin', 32) };
  return cached.key;
}
const sign = (value: string, key: Buffer) => createHmac('sha256', key).update(value).digest('hex');
const same = (a: string, b: string) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};

export const adminConfigured = () => Boolean(signingKey());

export function passwordMatches(input: string) {
  const key = signingKey();
  return Boolean(key) && same(sign(input, key!), sign(process.env.ADMIN_PASSWORD!, key!));
}

export async function startSession() {
  const key = signingKey();
  if (!key) return;
  const expires = String(Date.now() + maxAge * 1000);
  (await cookies()).set(cookieName, `${expires}.${sign(expires, key)}`, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/admin', maxAge,
  });
}
export async function endSession() {
  (await cookies()).delete({ name: cookieName, path: '/admin' });
}
export async function isAdmin() {
  const key = signingKey();
  const [expires, signature] = ((await cookies()).get(cookieName)?.value ?? '').split('.');
  return Boolean(key && expires && signature && Number(expires) > Date.now() && same(signature, sign(expires, key)));
}
/** در هر صفحه و هر action پنل صدا زده می‌شود. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}

/* ---- محدودیت تعداد تلاش، در حافظهٔ همین سرور ---- */
const hits = new Map<string, number[]>();
export async function tooMany(bucket: string, limit: number, minutes: number) {
  // آخرین نشانی را پراکسی خودمان (Traefik) اضافه کرده است؛ قبلی‌ها را کاربر می‌تواند جعل کند
  const ip = (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';
  const key = `${bucket}:${ip}`;
  const since = Date.now() - minutes * 60_000;
  const recent = (hits.get(key) ?? []).filter(time => time > since);
  if (hits.size > 5000) hits.clear();
  hits.set(key, [...recent, Date.now()].slice(-limit - 1));
  return recent.length >= limit;
}
