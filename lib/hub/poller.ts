import { actionAt, answer, BaleError, call, displayName, enabled, plain, remove, sendText, type BaleUpdate, type Keyboard } from './bale';
import * as hub from './db';
import { runAction } from './messages';

/**
 * خواندن پیام‌های ربات با long polling (getUpdates)، نه webhook.
 *
 * دلیل: موقع deploy یا قطعی کوتاه هاب، پیام‌ها و دکمه‌ها تا ۲۴ ساعت روی سرور
 * بله می‌مانند و بعد از بالا آمدن خوانده می‌شوند؛ webhook در آن لحظه گم
 * می‌شد. نشانی ورودی عمومی هم لازم ندارد. از instrumentation.ts شروع می‌شود.
 */
type State = { started: number; lastOk: number; lastError: string };
const holder = globalThis as unknown as { newvitrinPoller?: State };
export const pollerState = () => holder.newvitrinPoller;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export function startPolling() {
  if (holder.newvitrinPoller || !enabled()) return;
  holder.newvitrinPoller = { started: Date.now(), lastOk: 0, lastError: '' };
  void loop(holder.newvitrinPoller).catch(error => {
    console.error('[hub] حلقه‌ی بله متوقف شد:', error);
    holder.newvitrinPoller = undefined; // با درخواست بعدی پنل یا ری‌استارت دوباره شروع می‌شود
  });
}

async function loop(state: State) {
  await call('deleteWebhook').catch(() => undefined); // با webhook فعال، getUpdates چیزی نمی‌دهد
  let offset = Number(hub.getValue('offset') ?? 0);
  let cleaned = 0;
  for (;;) {
    try {
      const updates = await call<BaleUpdate[]>('getUpdates', { offset, timeout: 25, limit: 50 }, 40_000);
      state.lastOk = Date.now();
      state.lastError = '';
      for (const update of updates) {
        offset = Math.max(offset, update.update_id + 1);
        // هم‌زمان: دکمه‌ای که منتظر وردپرس است بقیه را نگه نمی‌دارد
        if (hub.firstTime(update.update_id)) void handle(update).catch(error => console.error('[hub] پردازش پیام بله:', error));
      }
      if (updates.length) hub.setValue('offset', String(offset));
    } catch (error) {
      state.lastError = error instanceof Error ? error.message : String(error);
      console.error('[hub] getUpdates:', state.lastError);
      await sleep(error instanceof BaleError && error.retryAfter ? error.retryAfter * 1000 : 5000);
    }
    if (Date.now() - cleaned > 86_400_000) {
      hub.cleanup();
      cleaned = Date.now();
    }
  }
}

/* ---- پیام‌ها ---- */
const help = [
  'سلام! این ربات *نیوویترین* است و پیام‌های فروشگاه (سفارش، فیش، تیکت) را برای مدیر و همکاران می‌فرستد.',
  'برای وصل شدن، از مدیر فروشگاه «لینک اتصال» بگیرید و بازش کنید.',
  '/stop قطع اتصال',
].join('\n\n');

function linkedList(chat: number) {
  const links = hub.linksOfChat(chat);
  return links.length ? `وصل هستید به:\n${links.map(link => `• ${hub.storeName(link.store)}${link.label ? ` (${link.label})` : ''}`).join('\n')}` : '';
}

async function handle(update: BaleUpdate) {
  if (update.callback_query) return onButton(update.callback_query);
  const message = update.message;
  if (!message?.text || message.chat.type !== 'private') return;
  const chat = message.chat.id;
  const text = message.text.trim();

  const start = /^\/start(?:\s+(\S+))?$/.exec(text);
  if (start) {
    hub.clearPending(chat);
    if (!start[1]) return sendText(chat, [help, linkedList(chat)].filter(Boolean).join('\n\n'));
    const link = hub.useLinkCode(start[1], chat, displayName(message.from));
    if (!link) return sendText(chat, 'این لینک اتصال نامعتبر است یا منقضی شده (هر لینک ۲۴ ساعت اعتبار دارد و یک بار کار می‌کند). از مدیر فروشگاه لینک تازه بگیرید.');
    return sendText(chat, `✅ به *${hub.storeName(link.store)}* وصل شدید${link.label ? ` (${plain(link.label)})` : ''}.\nاز این پس پیام‌های فروشگاه همین‌جا می‌آید.\n\n/stop قطع اتصال`);
  }
  if (text === '/stop') return stopMenu(chat);
  if (text === '/cancel') {
    hub.clearPending(chat);
    return sendText(chat, 'لغو شد.');
  }

  // دلیل نوشته‌شده برای «رد فیش»
  const pending = text.startsWith('/') ? undefined : hub.takePending(chat);
  if (pending) {
    const sent = hub.getMessage(pending.message);
    const button = sent && actionAt(sent.buttons, pending.button);
    void remove(chat, pending.prompt);
    if (!sent || !button) return sendText(chat, 'این پیام دیگر قابل انجام نیست.');
    return sendText(chat, await runAction(sent, button.action, displayName(message.from), text.slice(0, 500)));
  }
  return sendText(chat, [help, linkedList(chat)].filter(Boolean).join('\n\n'));
}

async function stopMenu(chat: number) {
  const links = hub.linksOfChat(chat);
  if (!links.length) return sendText(chat, 'به هیچ فروشگاهی وصل نیستید.');
  const markup: Keyboard = {
    inline_keyboard: [
      ...links.map(link => [{ text: `قطع از ${hub.storeName(link.store)}${link.label ? ` (${link.label})` : ''}`, callback_data: `u:${link.store}:${link.ref}`, style: 'danger' }]),
      [{ text: 'انصراف', callback_data: 'x' }],
    ],
  };
  return sendText(chat, 'از کدام فروشگاه قطع شوید؟', markup);
}

/* ---- دکمه‌ها ---- */
type Callback = NonNullable<BaleUpdate['callback_query']>;

async function onButton(query: Callback) {
  const chat = query.message?.chat.id;
  const data = query.data ?? '';
  if (!chat) return answer(query.id);
  const from = displayName(query.from);

  if (data === 'x') {
    hub.clearPending(chat);
    await answer(query.id, 'لغو شد.');
    return remove(chat, query.message!.message_id);
  }

  const unlink = /^u:([^:]+):(.+)$/.exec(data);
  if (unlink) {
    const link = hub.getLink(unlink[1]!, unlink[2]!);
    if (link?.chat === chat) hub.removeLink(link.store, link.ref);
    await answer(query.id, 'قطع شد.');
    return remove(chat, query.message!.message_id).then(() => sendText(chat, `از ${hub.storeName(unlink[1]!)} قطع شدید. دیگر پیامی از آن نمی‌گیرید.`));
  }

  // a:<پیام>:<دکمه>  r:<پیام>:<دکمه>:<گزینه>  o:<پیام>:<دکمه>
  const match = /^([aro]):(\d+):(\d+)(?::(\d+))?$/.exec(data);
  const sent = match ? hub.getMessage(Number(match[2])) : undefined;
  const button = sent && actionAt(sent.buttons, Number(match![3]));
  if (!match || !sent || !button || sent.chat !== chat) return answer(query.id, 'این دکمه دیگر فعال نیست؛ پیام به‌روز شده است.', true);

  const [, kind, messageId, buttonIndex, option] = match;
  if (kind === 'a' && button.ask) {
    // اول دلیل: گزینه‌های آماده + «دلیل دیگر»
    await answer(query.id);
    const markup: Keyboard = {
      inline_keyboard: [
        ...button.ask.options.map((text, index) => [{ text, callback_data: `r:${messageId}:${buttonIndex}:${index}` }]),
        ...(button.ask.other ? [[{ text: button.ask.other, callback_data: `o:${messageId}:${buttonIndex}` }]] : []),
        [{ text: 'انصراف', callback_data: 'x' }],
      ],
    };
    return sendText(chat, button.ask.prompt, markup);
  }
  if (kind === 'o') {
    hub.setPending({ chat, message: sent.id, button: Number(buttonIndex), prompt: query.message!.message_id });
    await answer(query.id);
    return call('editMessageText', {
      chat_id: chat, message_id: query.message!.message_id, text: 'دلیل را بنویسید و بفرستید.',
      reply_markup: { inline_keyboard: [[{ text: 'انصراف', callback_data: 'x' }]] },
    }).catch(() => undefined);
  }

  const reason = kind === 'r' ? button.ask?.options[Number(option)] ?? '' : '';
  if (kind === 'r') void remove(chat, query.message!.message_id);
  const result = await runAction(sent, button.action, from, reason);
  return answer(query.id, result, result.length > 60);
}
