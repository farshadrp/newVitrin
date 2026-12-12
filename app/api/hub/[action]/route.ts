import { enabled, sendText, startLink, username } from '@/lib/hub/bale';
import * as hub from '@/lib/hub/db';
import { cleanButtons, deliver, editByKey } from '@/lib/hub/messages';
import { verify } from '@/lib/hub/sign';

/**
 * API هاب برای وردپرس فروشگاه‌ها؛ هر درخواست با رمز همان فروشگاه امضا شده
 * (lib/hub/sign.ts). فروشگاه فقط به آدم‌های خودش پیام می‌دهد: ref همیشه با
 * شناسه‌ی فروشگاهِ امضاکننده جفت می‌شود.
 *
 *   POST /api/hub/ping    {}                              ← { bot }
 *   POST /api/hub/link    { ref, label }                  ← { url, expires }
 *   POST /api/hub/unlink  { ref }                         ← { removed }
 *   POST /api/hub/links   {}                              ← { bot, links: [{ ref, name, created }] }
 *   POST /api/hub/send    { key?, to[], text, file?, buttons? } ← { sent, unlinked, failed }
 *   POST /api/hub/edit    { key, text, buttons? }         ← { edited }
 *
 * file = { name, type, data: base64 }؛ عکس با sendPhoto، بقیه با sendDocument.
 */
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (code: string, message: string, status: number) => reply({ ok: false, error: { code, message } }, status);
const str = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '');
const ref = (value: unknown) => {
  const text = str(value, 64);
  return /^[\w-]{1,64}$/.test(text) ? text : '';
};

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const body = await request.text();
  if (body.length > 15_000_000) return fail('too_large', 'درخواست بزرگ‌تر از حد مجاز است.', 413);

  const store = hub.getStore(request.headers.get('x-hub-store') ?? '');
  if (!store || !verify(store.secret, request.headers.get('x-hub-time') ?? '', request.headers.get('x-hub-sign') ?? '', body)) {
    return fail('unauthorized', 'امضای درخواست معتبر نیست.', 401);
  }
  if (!enabled()) return fail('bale_off', 'ربات بله روی هاب تنظیم نشده است.', 503);

  let input: Record<string, unknown>;
  try {
    input = JSON.parse(body || '{}') as Record<string, unknown>;
  } catch {
    return fail('bad_json', 'بدنه‌ی درخواست JSON نیست.', 400);
  }

  try {
    switch (action) {
      case 'ping':
        return reply({ ok: true, bot: await username(), store: store.name });

      case 'link': {
        const who = ref(input.ref);
        if (!who) return fail('bad_ref', 'شناسه‌ی شخص نامعتبر است.', 400);
        const { code, expires } = hub.createLinkCode(store.id, who, str(input.label, 60).trim());
        return reply({ ok: true, url: await startLink(code), expires });
      }

      case 'unlink': {
        const who = ref(input.ref);
        const removed = who ? hub.removeLink(store.id, who) : undefined;
        if (removed) {
          await sendText(removed.chat, `اتصال شما به ${store.name} از طرف فروشگاه قطع شد.`).catch(() => undefined);
        }
        return reply({ ok: true, removed: Boolean(removed) });
      }

      case 'links':
        return reply({
          ok: true, bot: await username().catch(() => ''),
          links: hub.getLinks(store.id).map(link => ({ ref: link.ref, name: link.name, created: link.created })),
        });

      case 'send': {
        const to = (Array.isArray(input.to) ? input.to : []).map(ref).filter(Boolean);
        const text = str(input.text, 4000).trim();
        if (!to.length || !text) return fail('bad_input', 'گیرنده یا متن خالی است.', 400);
        const raw = input.file as Record<string, unknown> | undefined;
        const data = raw ? Buffer.from(str(raw.data, 14_000_000), 'base64') : undefined;
        if (raw && (!data?.length || data.length > 10 * 1024 * 1024)) return fail('bad_file', 'فایل خالی است یا از ۱۰ مگابایت بزرگ‌تر است.', 400);
        const file = raw && data ? { name: str(raw.name, 100) || 'file', type: str(raw.type, 60), data } : undefined;
        const result = await deliver(store.id, { key: str(input.key, 120), to, text, file, buttons: cleanButtons(input.buttons) });
        return reply({ ok: true, ...result });
      }

      case 'edit': {
        const key = str(input.key, 120);
        const text = str(input.text, 4000).trim();
        if (!key || !text) return fail('bad_input', 'کلید یا متن خالی است.', 400);
        return reply({ ok: true, edited: await editByKey(store.id, key, text, cleanButtons(input.buttons)) });
      }

      default:
        return fail('not_found', 'عملیات ناشناخته.', 404);
    }
  } catch (error) {
    console.error(`[hub] ${action} از ${store.id}:`, error);
    return fail('hub_error', error instanceof Error ? error.message : 'خطای هاب', 502);
  }
}
