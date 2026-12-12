import { BaleError, edit, keyboard, sendFile, sendText, type Upload } from './bale';
import * as hub from './db';
import { callStore } from './sign';

/* ---- ورودی فروشگاه‌ها، پاک‌سازی‌شده ---- */
const str = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '');

/** حداکثر ۵ ردیف × ۳ دکمه؛ لینک فقط https، عملیات فقط حروف کوچک لاتین. */
export function cleanButtons(value: unknown): hub.Button[][] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 5).map(row => (Array.isArray(row) ? row : []).slice(0, 3).flatMap((raw): hub.Button[] => {
    const item = (raw ?? {}) as Record<string, unknown>;
    const text = str(item.text, 40).trim();
    if (!text) return [];
    const url = str(item.url, 500);
    if (url) return /^https?:\/\/\S+$/.test(url) ? [{ text, url }] : [];
    const action = str(item.action, 32);
    if (!/^[a-z_]+$/.test(action)) return [];
    const style = ['primary', 'success', 'danger'].includes(String(item.style)) ? (item.style as hub.ActionButton['style']) : undefined;
    const ask = item.ask as Record<string, unknown> | undefined;
    const options = Array.isArray(ask?.options) ? ask.options.slice(0, 8).map(option => str(option, 60).trim()).filter(Boolean) : [];
    return [{
      text, action, ...(style ? { style } : {}),
      ...(ask ? { ask: { prompt: str(ask.prompt, 300) || 'یکی را انتخاب کنید:', options, ...(ask.other ? { other: str(ask.other, 40) } : {}) } } : {}),
    }];
  })).filter(row => row.length > 0);
}

/** اگر یک حساب به چند فروشگاه وصل باشد، اسم فروشگاه بالای پیام می‌آید. */
function withStore(store: string, chat: number, text: string) {
  const stores = new Set(hub.linksOfChat(chat).map(link => link.store));
  return stores.size > 1 ? `🏪 *${hub.storeName(store)}*\n${text}` : text;
}

export type SendInput = { key?: string; to: string[]; text: string; file?: { name: string; type: string; data: Buffer }; buttons?: hub.Button[][] };
export type SendResult = { sent: string[]; unlinked: string[]; failed: { ref: string; error: string }[] };

/** به هر ref وصل‌شده می‌فرستد؛ ref وصل‌نشده بی‌صدا کنار می‌رود (در خروجی unlinked). */
export async function deliver(store: string, input: SendInput): Promise<SendResult> {
  const result: SendResult = { sent: [], unlinked: [], failed: [] };
  const buttons = input.buttons ?? [];
  let upload: Upload | undefined = input.file;

  for (const ref of [...new Set(input.to)].slice(0, 50)) {
    const link = hub.getLink(store, ref);
    if (!link) {
      result.unlinked.push(ref);
      continue;
    }
    const text = withStore(store, link.chat, input.text);
    const id = hub.reserveMessage(store, input.key ?? '', ref, link.chat, Boolean(upload), buttons);
    try {
      const markup = buttons.length ? keyboard(buttons, id) : undefined;
      let messageId: number;
      if (upload) {
        const sent = await sendFile(link.chat, upload, text, markup);
        messageId = sent.message.message_id;
        if (sent.fileId) upload = { fileId: sent.fileId, photo: sent.photo }; // بقیه بی‌آپلود دوباره
      } else {
        messageId = (await sendText(link.chat, text, markup)).message_id;
      }
      hub.confirmMessage(id, messageId);
      result.sent.push(ref);
    } catch (error) {
      hub.dropMessage(id);
      result.failed.push({ ref, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return result;
}

/** همه‌ی پیام‌های یک کلید (مثلاً یک فیش در گوشی همه‌ی کارمندها) ویرایش می‌شوند. */
export async function editByKey(store: string, key: string, text: string, buttons: hub.Button[][]) {
  const messages = hub.messagesByKey(store, key);
  hub.setMessageButtons(store, key, buttons);
  let edited = 0;
  for (const message of messages) {
    try {
      await edit(message.chat, message.messageId, message.caption, withStore(store, message.chat, text), keyboard(buttons, message.id));
      edited++;
    } catch (error) {
      console.error('[hub] ویرایش پیام', message.id, error instanceof BaleError ? error.message : error);
    }
  }
  return edited;
}

/* ---- دکمه‌ی عملیاتی ← وردپرس فروشگاه ---- */
type ActionReply = { ok?: boolean; message?: string; edit?: { text?: unknown; buttons?: unknown } };
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * عملیات را به وردپرس فروشگاه می‌فرستد و متن نتیجه را برمی‌گرداند. وردپرس
 * خودش اجازه و تکراری نبودن را چک می‌کند؛ خطای شبکه یا 5xx (مثلاً deploy) تا
 * سه بار دوباره امتحان می‌شود و بعد پیام «یک دقیقه‌ی دیگر» می‌گیرد. هیچ
 * عملیاتی نیمه‌کاره ثبت نمی‌شود: یا وردپرس انجامش داده یا نه.
 */
export async function runAction(message: hub.SentMessage, action: string, from: string, reason = ''): Promise<string> {
  const store = hub.getStore(message.store);
  const link = hub.getLink(message.store, message.ref);
  if (!store || !link || link.chat !== message.chat) return 'این حساب دیگر به این فروشگاه وصل نیست.';

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { status, json } = await callStore(store, { type: 'action', action, key: message.key, ref: message.ref, reason, from });
      const reply = (json ?? {}) as ActionReply;
      if (status >= 500 || json === null) throw new Error(`HTTP ${status}`);
      if (status === 401) return 'رمز اتصال این فروشگاه با هاب یکی نیست. به پشتیبانی خبر بدهید.';
      if (reply.edit && typeof reply.edit.text === 'string') {
        await editByKey(message.store, message.key, reply.edit.text.slice(0, 4000), cleanButtons(reply.edit.buttons));
      }
      return typeof reply.message === 'string' && reply.message ? reply.message : reply.ok ? 'انجام شد.' : 'انجام نشد.';
    } catch (error) {
      console.error(`[hub] عملیات ${action} برای ${store.id} (تلاش ${attempt}):`, error instanceof Error ? error.message : error);
      if (attempt < 3) await wait(attempt * 2000);
    }
  }
  return 'سایت فروشگاه الان جواب نمی‌دهد (شاید در حال به‌روزرسانی است). یک دقیقه‌ی دیگر دوباره بزنید.';
}
