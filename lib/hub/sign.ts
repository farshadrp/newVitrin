import { createHmac, timingSafeEqual } from 'node:crypto';
import { lookup, type LookupAddress, type LookupOptions } from 'node:dns';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import type { Store } from './db';

type LookupCallback = (error: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void;

/**
 * امضای درخواست‌های هاب ↔ فروشگاه، در هر دو جهت با رمز همان فروشگاه:
 *   X-Hub-Store: شناسه‌ی فروشگاه
 *   X-Hub-Time:  زمان یونیکس (حداکثر ۵ دقیقه اختلاف؛ جلوی تکرار درخواست ضبط‌شده)
 *   X-Hub-Sign:  hex(HMAC-SHA256(secret, time + "." + body))
 * همان قاعده در وردپرس: cms/mu-plugins/shop-core/21-bale.php
 */
export const signature = (secret: string, time: string, body: string) => createHmac('sha256', secret).update(`${time}.${body}`).digest('hex');

export function verify(secret: string, time: string, sign: string, body: string) {
  const age = Math.abs(Date.now() / 1000 - Number(time));
  if (!/^\d+$/.test(time) || !(age <= 300) || !/^[0-9a-f]{64}$/.test(sign)) return false;
  return timingSafeEqual(Buffer.from(signature(secret, time, body)), Buffer.from(sign));
}

/**
 * درخواست امضاشده به وردپرس یک فروشگاه.
 *
 * فروشگاه «روی همین سرور» (store.local) را از داخل سرور صدا می‌زنیم: روی این
 * سرور hairpin NAT بسته است و کانتینر به IP عمومی خود سرور نمی‌رسد. دامنه
 * به host-gateway (HUB_LOCAL_HOST، با `--add-host=host.docker.internal:host-gateway`
 * در Coolify) حل می‌شود، ولی نام دامنه در Host و SNI همان می‌ماند، پس Traefik
 * درست مسیریابی می‌کند و گواهی SSL معتبر است. برای فروشگاه تازه هیچ تنظیم
 * سرور لازم نیست.
 */
export function callStore(store: Store, payload: unknown, timeoutMs = 20_000): Promise<{ status: number; json: unknown }> {
  const body = JSON.stringify(payload);
  const time = String(Math.floor(Date.now() / 1000));
  const url = new URL('/wp-json/shop/v1/hub', store.cmsUrl);
  const request = url.protocol === 'http:' ? httpRequest : httpsRequest;
  const localHost = process.env.HUB_LOCAL_HOST || 'host.docker.internal';

  return new Promise((resolve, reject) => {
    const outgoing = request(url, {
      method: 'POST',
      timeout: timeoutMs,
      headers: {
        'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body),
        'X-Hub-Store': store.id, 'X-Hub-Time': time, 'X-Hub-Sign': signature(store.secret, time, body),
      },
      ...(store.local ? { lookup: ((_host: string, options: LookupOptions, callback: LookupCallback) => lookup(localHost, options, callback as never)) as unknown as typeof lookup } : {}),
    }, response => {
      const chunks: Buffer[] = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json: unknown = null;
        try { json = JSON.parse(text); } catch { /* پاسخ غیر JSON = خطای سرور فروشگاه */ }
        resolve({ status: response.statusCode ?? 0, json });
      });
    });
    outgoing.on('timeout', () => outgoing.destroy(new Error('timeout')));
    outgoing.on('error', reject);
    outgoing.end(body);
  });
}
