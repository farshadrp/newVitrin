import type { Button } from './db';

/**
 * کلاینت API ربات بله (سازگار با API ربات تلگرام): https://docs.bale.ai
 *
 * متن همه‌ی پیام‌های بله Markdown است (*پررنگ*، _کج_، [متن](لینک)). متن
 * فروشگاه‌ها پیش از رسیدن به اینجا امن شده؛ متن‌های خود هاب با `plain()`.
 */
export class BaleError extends Error {
  constructor(message: string, readonly code = 0, readonly retryAfter = 0) {
    super(message);
  }
}

export const token = () => process.env.BALE_BOT_TOKEN?.trim() ?? '';
export const enabled = () => Boolean(token());
const base = () => `${(process.env.BALE_API_URL || 'https://tapi.bale.ai').replace(/\/$/, '')}/bot${token()}/`;

export async function call<T = unknown>(method: string, params: Record<string, unknown> | FormData = {}, timeoutMs = 20_000): Promise<T> {
  if (!enabled()) throw new BaleError('BALE_BOT_TOKEN تنظیم نشده است.');
  const body = params instanceof FormData ? params : JSON.stringify(params);
  let response: Response;
  try {
    response = await fetch(base() + method, {
      method: 'POST', body, signal: AbortSignal.timeout(timeoutMs),
      headers: params instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    throw new BaleError(`ارتباط با بله برقرار نشد: ${error instanceof Error ? error.message : String(error)}`);
  }
  const json = (await response.json().catch(() => null)) as { ok?: boolean; result?: T; description?: string; error_code?: number; parameters?: { retry_after?: number } } | null;
  if (!json?.ok) throw new BaleError(json?.description || `پاسخ نامعتبر از بله (HTTP ${response.status})`, json?.error_code ?? response.status, json?.parameters?.retry_after ?? 0);
  return json.result as T;
}

/* ---- انواع لازم ---- */
export type BaleUser = { id: number; first_name?: string; last_name?: string; username?: string };
export type BaleMessage = {
  message_id: number; chat: { id: number; type: string }; from?: BaleUser; text?: string;
  photo?: { file_id: string }[]; document?: { file_id: string };
};
export type BaleUpdate = {
  update_id: number; message?: BaleMessage;
  callback_query?: { id: string; from: BaleUser; message?: BaleMessage; data?: string };
};

export const displayName = (user?: BaleUser) =>
  [user?.first_name, user?.last_name].filter(Boolean).join(' ') || (user?.username ? `@${user.username}` : 'بی‌نام');

/** نویسه‌های Markdown در متن آزاد (نام کاربر، دلیل نوشته‌شده) بی‌اثر می‌شوند. */
export const plain = (text: string) => text.replace(/[*_`[\]]/g, ' ');

/* ---- دکمه‌ها ---- */
type InlineButton = { text: string; callback_data?: string; url?: string; style?: string };
export type Keyboard = { inline_keyboard: InlineButton[][] };

/** دکمه‌ی عملیاتی callback می‌گیرد (a:<پیام>:<شماره>)، دکمه‌ی لینک همان لینک. */
export function keyboard(buttons: Button[][], messageId: number): Keyboard {
  let index = 0;
  return {
    inline_keyboard: buttons.map(row => row.map(button => {
      if ('url' in button) return { text: button.text, url: button.url };
      return { text: button.text, callback_data: `a:${messageId}:${index++}`, ...(button.style ? { style: button.style } : {}) };
    })),
  };
}
/** دکمه‌ی عملیاتی شماره‌ی n (به همان ترتیب keyboard). */
export function actionAt(buttons: Button[][], n: number) {
  return buttons.flat().filter(button => 'action' in button)[n] as Extract<Button, { action: string }> | undefined;
}

/* ---- متدها ---- */
export const sendText = (chat: number, text: string, markup?: Keyboard) =>
  call<BaleMessage>('sendMessage', { chat_id: chat, text: text.slice(0, 4096), ...(markup ? { reply_markup: markup } : {}) });

export type Upload = { name: string; type: string; data: Buffer } | { fileId: string; photo: boolean };

/** عکس یا فایل؛ با file_id بار دوم دوباره آپلود نمی‌شود. خروجی: پیام و file_id. */
export async function sendFile(chat: number, file: Upload, caption: string, markup?: Keyboard) {
  const photo = 'fileId' in file ? file.photo : /^image\/(jpeg|png|webp)$/.test(file.type);
  const field = photo ? 'photo' : 'document';
  const form = new FormData();
  form.set('chat_id', String(chat));
  form.set('caption', caption.slice(0, 4096));
  if (markup) form.set('reply_markup', JSON.stringify(markup));
  if ('fileId' in file) form.set(field, file.fileId);
  else form.set(field, new Blob([new Uint8Array(file.data)], { type: file.type }), file.name);
  const message = await call<BaleMessage>(photo ? 'sendPhoto' : 'sendDocument', form, 60_000);
  const fileId = photo ? message.photo?.at(-1)?.file_id : message.document?.file_id;
  return { message, fileId, photo };
}

/** «message is not modified» خطا حساب نمی‌شود: یعنی پیام همین حالا همان است. */
export async function edit(chat: number, messageId: number, caption: boolean, text: string, markup: Keyboard) {
  try {
    await call(caption ? 'editMessageCaption' : 'editMessageText', {
      chat_id: chat, message_id: messageId, [caption ? 'caption' : 'text']: text.slice(0, 4096), reply_markup: markup,
    });
  } catch (error) {
    if (!(error instanceof BaleError && /not modified/i.test(error.message))) throw error;
  }
}

export const answer = (id: string, text = '', alert = false) =>
  call('answerCallbackQuery', { callback_query_id: id, text: text.slice(0, 200), show_alert: alert }).catch(() => undefined);

export const remove = (chat: number, messageId: number) =>
  call('deleteMessage', { chat_id: chat, message_id: messageId }).catch(() => undefined);

let botUsername: string | undefined;
/** نام کاربری ربات برای لینک اتصال؛ BALE_BOT_USERNAME یا getMe. */
export async function username() {
  if (process.env.BALE_BOT_USERNAME) return process.env.BALE_BOT_USERNAME.replace(/^@/, '');
  botUsername ??= (await call<BaleUser>('getMe')).username;
  if (!botUsername) throw new BaleError('نام کاربری ربات از بله گرفته نشد.');
  return botUsername;
}
export const startLink = async (code: string) => `https://ble.ir/${await username()}?start=${code}`;
