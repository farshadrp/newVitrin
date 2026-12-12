import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * دیتابیس هاب بله، جدا از دیتابیس محتوای سایت (data/hub.db).
 *
 * جدا است چون حلقه‌ی خواندن پیام‌های بله بیرون از درخواست اجرا می‌شود و
 * `connection()` دیتابیس محتوا آنجا کار نمی‌کند. هاب فقط نشانی و شناسه نگه
 * می‌دارد، نه سفارش و اطلاعات مشتری: متن پیام‌ها ذخیره نمی‌شود.
 */
const dataDir = process.env.DATA_DIR || join(/* turbopackIgnore: true */ process.cwd(), 'data');

/** فروشگاه خود نیوویترین (خبر فرم مشاوره)؛ در جدول store نیست. */
export const SELF = 'newvitrin';
export const selfName = 'نیوویترین';

const schema = 1;
const holder = globalThis as unknown as { newvitrinHub?: { schema: number; database: DatabaseSync } };

function db() {
  if (holder.newvitrinHub?.schema === schema) return holder.newvitrinHub.database;
  mkdirSync(dataDir, { recursive: true });
  const database = new DatabaseSync(join(dataDir, 'hub.db'));
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 4000;
    CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS store (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, secret TEXT NOT NULL, cms_url TEXT NOT NULL,
      local INTEGER NOT NULL DEFAULT 1, created TEXT NOT NULL
    );
    -- لینک یک‌بارمصرف اتصال: ble.ir/<bot>?start=<code>
    CREATE TABLE IF NOT EXISTS link_code (
      code TEXT PRIMARY KEY, store TEXT NOT NULL, ref TEXT NOT NULL, label TEXT NOT NULL DEFAULT '', expires INTEGER NOT NULL
    );
    -- ref = شناسه‌ی آن شخص در خود فروشگاه؛ هر شخص یک حساب بله
    CREATE TABLE IF NOT EXISTS link (
      store TEXT NOT NULL, ref TEXT NOT NULL, chat INTEGER NOT NULL, name TEXT NOT NULL DEFAULT '',
      label TEXT NOT NULL DEFAULT '', created TEXT NOT NULL, PRIMARY KEY (store, ref)
    );
    CREATE INDEX IF NOT EXISTS link_chat ON link (chat);
    -- پیام‌های فرستاده‌شده، برای ویرایش بعدی (مثلاً «تأیید شد» روی فیش) و دکمه‌هایشان
    CREATE TABLE IF NOT EXISTS message (
      id INTEGER PRIMARY KEY, store TEXT NOT NULL, key TEXT NOT NULL DEFAULT '', ref TEXT NOT NULL,
      chat INTEGER NOT NULL, message_id INTEGER NOT NULL, caption INTEGER NOT NULL DEFAULT 0,
      buttons TEXT NOT NULL DEFAULT '[]', created INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS message_key ON message (store, key);
    -- گفتگوی نیمه‌کاره: «دلیل رد را بنویسید»
    CREATE TABLE IF NOT EXISTS pending (
      chat INTEGER PRIMARY KEY, message INTEGER NOT NULL, button INTEGER NOT NULL, prompt INTEGER NOT NULL, expires INTEGER NOT NULL
    );
    -- آپدیت‌های پردازش‌شده؛ موقع deploy دو نسخه کوتاه‌مدت با هم می‌خوانند
    CREATE TABLE IF NOT EXISTS seen (id INTEGER PRIMARY KEY, at INTEGER NOT NULL);
  `);
  holder.newvitrinHub = { schema, database };
  return database;
}

type Row = Record<string, unknown>;
const now = () => Math.floor(Date.now() / 1000);

/* ---- تنظیمات کوچک ---- */
export function getValue(key: string) {
  const row = db().prepare('SELECT value FROM kv WHERE key = ?').get(key);
  return row ? String(row.value) : undefined;
}
export function setValue(key: string, value: string) {
  db().prepare('INSERT INTO kv VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value').run(key, value);
}

/* ---- فروشگاه‌ها ---- */
export type Store = { id: string; name: string; secret: string; cmsUrl: string; local: boolean; created: string };
const toStore = (row: Row): Store => ({
  id: String(row.id), name: String(row.name), secret: String(row.secret), cmsUrl: String(row.cms_url),
  local: Boolean(row.local), created: String(row.created),
});
export const newSecret = () => randomBytes(32).toString('hex');

export function getStore(id: string): Store | undefined {
  const row = db().prepare('SELECT * FROM store WHERE id = ?').get(id);
  return row && toStore(row);
}
export function getStores() {
  return db().prepare('SELECT * FROM store ORDER BY created').all().map(toStore);
}
/** فروشگاه تازه یا ویرایش؛ رمز فقط برای فروشگاه تازه ساخته می‌شود. */
export function saveStore(store: Omit<Store, 'secret' | 'created'>) {
  db().prepare(`INSERT INTO store (id, name, secret, cms_url, local, created) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT (id) DO UPDATE SET name = excluded.name, cms_url = excluded.cms_url, local = excluded.local`)
    .run(store.id, store.name, newSecret(), store.cmsUrl, Number(store.local), new Date().toISOString());
}
export function renewSecret(id: string) {
  db().prepare('UPDATE store SET secret = ? WHERE id = ?').run(newSecret(), id);
}
export function deleteStore(id: string) {
  const database = db();
  for (const table of ['link_code', 'link', 'message']) database.prepare(`DELETE FROM ${table} WHERE store = ?`).run(id);
  database.prepare('DELETE FROM store WHERE id = ?').run(id);
}
export function storeName(id: string) {
  return id === SELF ? selfName : getStore(id)?.name ?? id;
}

/* ---- اتصال حساب‌ها ---- */
export type Link = { store: string; ref: string; chat: number; name: string; label: string; created: string };
const toLink = (row: Row): Link => ({
  store: String(row.store), ref: String(row.ref), chat: Number(row.chat), name: String(row.name), label: String(row.label), created: String(row.created),
});

/** کد ۲۰ نویسه‌ای لاتین؛ کد قبلی همین شخص باطل می‌شود. */
export function createLinkCode(store: string, ref: string, label: string, hours = 24) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const code = Array.from(randomBytes(20), byte => alphabet[byte % alphabet.length]).join('');
  const database = db();
  database.prepare('DELETE FROM link_code WHERE (store = ? AND ref = ?) OR expires < ?').run(store, ref, now());
  database.prepare('INSERT INTO link_code VALUES (?, ?, ?, ?, ?)').run(code, store, ref, label, now() + hours * 3600);
  return { code, expires: now() + hours * 3600 };
}
/** کد را مصرف می‌کند و حساب را وصل می‌کند؛ کد نامعتبر یا منقضی = undefined. */
export function useLinkCode(code: string, chat: number, name: string): Link | undefined {
  const database = db();
  const row = database.prepare('SELECT * FROM link_code WHERE code = ? AND expires >= ?').get(code, now());
  if (!row) return undefined;
  database.prepare('DELETE FROM link_code WHERE code = ?').run(code);
  const link: Link = { store: String(row.store), ref: String(row.ref), chat, name, label: String(row.label), created: new Date().toISOString() };
  if (link.store !== SELF && !getStore(link.store)) return undefined;
  database.prepare(`INSERT INTO link VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT (store, ref) DO UPDATE SET chat = excluded.chat, name = excluded.name, label = excluded.label, created = excluded.created`)
    .run(link.store, link.ref, link.chat, link.name, link.label, link.created);
  return link;
}
export function getLink(store: string, ref: string): Link | undefined {
  const row = db().prepare('SELECT * FROM link WHERE store = ? AND ref = ?').get(store, ref);
  return row && toLink(row);
}
export function getLinks(store: string) {
  return db().prepare('SELECT * FROM link WHERE store = ? ORDER BY created').all(store).map(toLink);
}
export function linksOfChat(chat: number) {
  return db().prepare('SELECT * FROM link WHERE chat = ? ORDER BY created').all(chat).map(toLink);
}
export function countLinks() {
  const counts = new Map<string, number>();
  for (const row of db().prepare('SELECT store, COUNT(*) AS n FROM link GROUP BY store').all()) counts.set(String(row.store), Number(row.n));
  return counts;
}
export function removeLink(store: string, ref: string) {
  const database = db();
  const link = getLink(store, ref);
  database.prepare('DELETE FROM link WHERE store = ? AND ref = ?').run(store, ref);
  database.prepare('DELETE FROM link_code WHERE store = ? AND ref = ?').run(store, ref);
  return link;
}

/* ---- پیام‌ها ---- */
export type ActionButton = { text: string; action: string; style?: 'primary' | 'success' | 'danger'; ask?: { prompt: string; options: string[]; other?: string } };
export type UrlButton = { text: string; url: string };
export type Button = ActionButton | UrlButton;
export type SentMessage = { id: number; store: string; key: string; ref: string; chat: number; messageId: number; caption: boolean; buttons: Button[][] };
const toMessage = (row: Row): SentMessage => ({
  id: Number(row.id), store: String(row.store), key: String(row.key), ref: String(row.ref), chat: Number(row.chat),
  messageId: Number(row.message_id), caption: Boolean(row.caption), buttons: JSON.parse(String(row.buttons)) as Button[][],
});

/** پیش از فرستادن ثبت می‌شود تا شناسه‌اش در callback دکمه‌ها برود؛ message_id بعد از ارسال پر می‌شود. */
export function reserveMessage(store: string, key: string, ref: string, chat: number, caption: boolean, buttons: Button[][]) {
  const result = db().prepare('INSERT INTO message (store, key, ref, chat, message_id, caption, buttons, created) VALUES (?, ?, ?, ?, 0, ?, ?, ?)')
    .run(store, key, ref, chat, Number(caption), JSON.stringify(buttons), now());
  return Number(result.lastInsertRowid);
}
export function confirmMessage(id: number, messageId: number) {
  db().prepare('UPDATE message SET message_id = ? WHERE id = ?').run(messageId, id);
}
export function dropMessage(id: number) {
  db().prepare('DELETE FROM message WHERE id = ?').run(id);
}
export function getMessage(id: number): SentMessage | undefined {
  const row = db().prepare('SELECT * FROM message WHERE id = ? AND message_id > 0').get(id);
  return row && toMessage(row);
}
export function messagesByKey(store: string, key: string) {
  return db().prepare('SELECT * FROM message WHERE store = ? AND key = ? AND message_id > 0').all(store, key).map(toMessage);
}
export function setMessageButtons(store: string, key: string, buttons: Button[][]) {
  db().prepare('UPDATE message SET buttons = ? WHERE store = ? AND key = ?').run(JSON.stringify(buttons), store, key);
}

/* ---- گفتگوی نیمه‌کاره ---- */
export type Pending = { chat: number; message: number; button: number; prompt: number };
export function setPending(pending: Pending, minutes = 15) {
  db().prepare('INSERT OR REPLACE INTO pending VALUES (?, ?, ?, ?, ?)')
    .run(pending.chat, pending.message, pending.button, pending.prompt, now() + minutes * 60);
}
export function takePending(chat: number): Pending | undefined {
  const database = db();
  const row = database.prepare('SELECT * FROM pending WHERE chat = ? AND expires >= ?').get(chat, now());
  database.prepare('DELETE FROM pending WHERE chat = ?').run(chat);
  return row && { chat: Number(row.chat), message: Number(row.message), button: Number(row.button), prompt: Number(row.prompt) };
}
export function clearPending(chat: number) {
  db().prepare('DELETE FROM pending WHERE chat = ?').run(chat);
}

/** هر آپدیت فقط یک بار پردازش می‌شود، حتی اگر دو نسخه‌ی سرور هم‌زمان بخوانند. */
export function firstTime(updateId: number) {
  return db().prepare('INSERT OR IGNORE INTO seen VALUES (?, ?)').run(updateId, now()).changes > 0;
}

/** پاک‌سازی روزانه: پیام‌های بیش از ۶۰ روز، آپدیت‌های بیش از ۳ روز، کدها و گفتگوهای منقضی. */
export function cleanup() {
  const database = db();
  database.prepare('DELETE FROM message WHERE created < ?').run(now() - 60 * 86400);
  database.prepare('DELETE FROM seen WHERE at < ?').run(now() - 3 * 86400);
  database.prepare('DELETE FROM link_code WHERE expires < ?').run(now());
  database.prepare('DELETE FROM pending WHERE expires < ?').run(now());
}
