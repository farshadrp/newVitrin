import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { connection } from 'next/server';
import { defaultPricing, type Pricing } from '@/content/pricing';
import { defaultFaq, defaultSettings, type FaqItem, type Settings } from '@/content/site';
import { jacobOld, jacobProblem, jacobSolution, seedProjects, type Project } from '@/content/work';

/** همه محتوای پنل اینجاست: data/newvitrin.db و data/uploads. روی سرور این پوشه باید volume باشد. */
export const dataDir = process.env.DATA_DIR || join(/* turbopackIgnore: true */ process.cwd(), 'data');
export const uploadsDir = join(dataDir, 'uploads');

/** با عوض شدن جدول‌ها این عدد را بالا ببرید تا dev server بدون راه‌اندازی دوباره، دیتابیس را از نو باز کند. */
const schema = 8;
const store = globalThis as unknown as { newvitrin?: { schema: number; database: DatabaseSync } };

async function db() {
  await connection(); // در زمان build به دیتابیس دست نمی‌زنیم
  if (store.newvitrin?.schema === schema) return store.newvitrin.database;
  mkdirSync(uploadsDir, { recursive: true });
  const database = new DatabaseSync(join(dataDir, 'newvitrin.db'));
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 4000;
    CREATE TABLE IF NOT EXISTS doc (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS project (
      id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, sort INTEGER NOT NULL,
      published INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS lead (
      id INTEGER PRIMARY KEY, created TEXT NOT NULL, name TEXT NOT NULL, mobile TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '', estimate TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new', note TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS lead_log (
      id INTEGER PRIMARY KEY, lead INTEGER NOT NULL REFERENCES lead (id) ON DELETE CASCADE,
      created TEXT NOT NULL, status TEXT NOT NULL, text TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS lead_log_lead ON lead_log (lead);
    -- یادداشت‌های قدیمی (ستون note) به سابقه پیگیری منتقل می‌شوند
    BEGIN;
    INSERT INTO lead_log (lead, created, status, text) SELECT id, created, status, note FROM lead WHERE note <> '';
    UPDATE lead SET note = '' WHERE note <> '';
    COMMIT;
  `);
  if (!database.prepare("SELECT 1 FROM doc WHERE key = 'seeded'").get()) {
    const insert = database.prepare('INSERT OR IGNORE INTO project (slug, sort, published, data) VALUES (?, ?, ?, ?)');
    seedProjects.forEach(({ slug, published, ...data }, index) => insert.run(slug, index, Number(published), JSON.stringify(data)));
    database.exec("INSERT OR REPLACE INTO doc VALUES ('seeded', '1')");
  }
  // یک بار: دیتابیسی که با seed قدیمی ساخته شده، نمونه‌کار تازه و عکس‌ها را هم می‌گیرد؛ عکسی که از پنل گذاشته شده عوض نمی‌شود
  if (!database.prepare("SELECT 1 FROM doc WHERE key = 'seedCovers'").get()) {
    const insert = database.prepare('INSERT OR IGNORE INTO project (slug, sort, published, data) VALUES (?, ?, ?, ?)');
    const reorder = database.prepare('UPDATE project SET sort = ? WHERE slug = ?');
    const cover = database.prepare(`UPDATE project SET data = json_set(data, '$.cover', ?, '$.mobileCover', ?)
      WHERE slug = ? AND COALESCE(data ->> '$.cover', '') = '' AND COALESCE(data ->> '$.mobileCover', '') = ''`);
    let added = false;
    seedProjects.forEach(({ slug, published, ...data }, index) => {
      if (insert.run(slug, index, Number(published), JSON.stringify(data)).changes) added = true;
      cover.run(data.cover, data.mobileCover, slug);
    });
    if (added) seedProjects.forEach(({ slug }, index) => reorder.run(index, slug));
    database.exec("INSERT OR REPLACE INTO doc VALUES ('seedCovers', '1')");
  }
  // یک بار: مهردارو به دیتابیس‌های قبلی هم، آخر فهرست، اضافه می‌شود
  if (!database.prepare("SELECT 1 FROM doc WHERE key = 'seedMehrdaro'").get()) {
    const { slug, published, ...data } = seedProjects.find(project => project.slug === 'mehrdaro')!;
    database.prepare('INSERT OR IGNORE INTO project (slug, sort, published, data) SELECT ?, COALESCE(MAX(sort), -1) + 1, ?, ? FROM project')
      .run(slug, Number(published), JSON.stringify(data));
    database.exec("INSERT OR REPLACE INTO doc VALUES ('seedMehrdaro', '1')");
  }
  // یک بار: Jacob روی jacobbotik.ir بالا آمد (۲۰۲۶-۱۲-۱۴)؛ اگر از پنل نشانی‌ای گذاشته شده، دست نمی‌خورد
  if (!database.prepare("SELECT 1 FROM doc WHERE key = 'jacobLive'").get()) {
    database.exec(`UPDATE project SET data = json_set(data, '$.status', 'live', '$.url', 'https://jacobbotik.ir')
      WHERE slug = 'jacob-botik' AND COALESCE(data ->> '$.url', '') = ''`);
    database.exec("INSERT OR REPLACE INTO doc VALUES ('jacobLive', '1')");
  }
  // یک بار: متن کامل‌تر Jacob (۲۰۲۶-۱۲-۱۴)؛ هر بخشی که از پنل عوض شده دست نمی‌خورد
  if (!database.prepare("SELECT 1 FROM doc WHERE key = 'jacobStory'").get()) {
    const row = database.prepare("SELECT data FROM project WHERE slug = 'jacob-botik'").get();
    if (row) {
      const data = JSON.parse(String(row.data)) as Partial<Project>;
      if (data.problem === jacobOld.problem) data.problem = jacobProblem;
      if (JSON.stringify(data.solution) === JSON.stringify(jacobOld.solution)) data.solution = jacobSolution;
      database.prepare("UPDATE project SET data = ? WHERE slug = 'jacob-botik'").run(JSON.stringify(data));
    }
    database.exec("INSERT OR REPLACE INTO doc VALUES ('jacobStory', '1')");
  }
  // یک بار: لوکس لاین (۲۰۲۶-۱۲-۱۴) بعد از ساعت سرخانی می‌آید، نه آخر فهرست
  if (!database.prepare("SELECT 1 FROM doc WHERE key = 'seedLuxeline'").get()) {
    const { slug, published, ...data } = seedProjects.find(project => project.slug === 'luxeline')!;
    if (!database.prepare('SELECT 1 FROM project WHERE slug = ?').get(slug)) {
      const after = database.prepare("SELECT sort FROM project WHERE slug = 'sarkhani-watch'").get()
        ?? database.prepare('SELECT MIN(sort) AS sort FROM project').get();
      const sort = after?.sort == null ? 0 : Number(after.sort) + 1;
      database.prepare('UPDATE project SET sort = sort + 1 WHERE sort >= ?').run(sort);
      database.prepare('INSERT INTO project (slug, sort, published, data) VALUES (?, ?, ?, ?)')
        .run(slug, sort, Number(published), JSON.stringify(data));
    }
    database.exec("INSERT OR REPLACE INTO doc VALUES ('seedLuxeline', '1')");
  }
  // نمونه‌کار پیش‌فرض صفحه اول؛ بعد از آن از پنل انتخاب می‌شود
  database.exec("INSERT OR IGNORE INTO doc SELECT 'homeProject', id FROM project WHERE slug = 'jacob-botik'");
  store.newvitrin = { schema, database };
  return database;
}

/* ---- سندها: تنظیمات، سؤالات، تعرفه ---- */
async function getDoc<T>(key: string): Promise<T | undefined> {
  const row = (await db()).prepare('SELECT value FROM doc WHERE key = ?').get(key);
  return row ? (JSON.parse(String(row.value)) as T) : undefined;
}
export async function setDoc(key: 'settings' | 'faq' | 'pricing' | 'homeProject', value: unknown) {
  (await db()).prepare('INSERT INTO doc VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value));
}
export const getSettings = async (): Promise<Settings> => ({ ...defaultSettings, ...(await getDoc<Partial<Settings>>('settings')) });
export const getFaq = async () => (await getDoc<FaqItem[]>('faq')) ?? defaultFaq;
export const getPricing = async () => (await getDoc<Pricing>('pricing')) ?? defaultPricing;

/* ---- نمونه‌کارها ---- */
type Row = Record<string, unknown>;
const toProject = (row: Row): Project => ({
  ...JSON.parse(String(row.data)), id: Number(row.id), slug: String(row.slug), published: Boolean(row.published),
});
export async function getProjects({ all = false } = {}) {
  return (await db()).prepare(`SELECT * FROM project ${all ? '' : 'WHERE published = 1'} ORDER BY sort, id`).all().map(toProject);
}
export async function getProject(slug: string) {
  const row = (await db()).prepare('SELECT * FROM project WHERE slug = ? AND published = 1').get(slug);
  return row && toProject(row);
}
export async function getProjectById(id: number) {
  const row = (await db()).prepare('SELECT * FROM project WHERE id = ?').get(id);
  return row && toProject(row);
}
/** نمونه‌کاری که در پنل برای صفحه اول انتخاب شده؛ اگر منتشر نباشد، اولین نمونه‌کار منتشرشده. */
export async function getHomeProject(): Promise<Project | undefined> {
  const [projects, chosen] = await Promise.all([getProjects(), getDoc<number>('homeProject')]);
  return projects.find(project => project.id === chosen) ?? projects[0];
}
export async function slugTaken(slug: string, exceptId?: number) {
  return Boolean((await db()).prepare('SELECT 1 FROM project WHERE slug = ? AND id <> ?').get(slug, exceptId ?? 0));
}
export async function saveProject({ id, slug, published, ...data }: Omit<Project, 'id'> & { id?: number }) {
  const database = await db();
  const json = JSON.stringify(data);
  if (id) database.prepare('UPDATE project SET slug = ?, published = ?, data = ? WHERE id = ?').run(slug, Number(published), json, id);
  else {
    const next = Number(database.prepare('SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM project').get()?.n);
    database.prepare('INSERT INTO project (slug, sort, published, data) VALUES (?, ?, ?, ?)').run(slug, next, Number(published), json);
  }
}
export async function deleteProject(id: number) {
  const database = await db();
  database.prepare('DELETE FROM project WHERE id = ?').run(id);
  database.prepare("DELETE FROM doc WHERE key = 'homeProject' AND value = ?").run(String(id));
}
export async function moveProject(id: number, step: -1 | 1) {
  const database = await db();
  const ids = database.prepare('SELECT id FROM project ORDER BY sort, id').all().map(row => Number(row.id));
  const from = ids.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to]!, ids[from]!];
  const update = database.prepare('UPDATE project SET sort = ? WHERE id = ?');
  ids.forEach((value, index) => update.run(index, value));
}

/* ---- درخواست‌ها ---- */
export const leadStatuses = {
  new: 'تازه', called: 'تماس گرفتم', noanswer: 'جواب نداد', follow: 'باید پیگیری کنم', won: 'سفارش داد', lost: 'منصرف شد',
} as const;
export type LeadStatus = keyof typeof leadStatuses;
export type LeadLog = { id: number; lead: number; created: string; status: LeadStatus; text: string };
export type Lead = { id: number; created: string; name: string; mobile: string; message: string; estimate: string; status: LeadStatus; log: LeadLog[] };
export async function addLead(lead: Pick<Lead, 'name' | 'mobile' | 'message' | 'estimate'>) {
  (await db()).prepare('INSERT INTO lead (created, name, mobile, message, estimate) VALUES (?, ?, ?, ?, ?)')
    .run(new Date().toISOString(), lead.name, lead.mobile, lead.message, lead.estimate);
}
/** log از تازه به قدیم است. */
export async function getLeads(): Promise<Lead[]> {
  const database = await db();
  const logs = database.prepare('SELECT * FROM lead_log ORDER BY id DESC').all().map(row => ({ ...row }) as unknown as LeadLog);
  return database.prepare('SELECT * FROM lead ORDER BY id DESC LIMIT 500').all()
    .map(row => ({ ...row, log: logs.filter(entry => entry.lead === row.id) }) as unknown as Lead);
}
export async function countNewLeads() {
  return Number((await db()).prepare("SELECT COUNT(*) AS n FROM lead WHERE status = 'new'").get()?.n);
}
/** وضعیت را عوض می‌کند و در سابقه می‌نویسد. اگر نه وضعیت عوض شده باشد نه متنی باشد، false. */
export async function followLead(id: number, status: LeadStatus, text: string) {
  const database = await db();
  const lead = database.prepare('SELECT status FROM lead WHERE id = ?').get(id);
  if (!lead || (lead.status === status && !text)) return false;
  database.prepare('UPDATE lead SET status = ? WHERE id = ?').run(status, id);
  database.prepare('INSERT INTO lead_log (lead, created, status, text) VALUES (?, ?, ?, ?)').run(id, new Date().toISOString(), status, text);
  return true;
}
export async function deleteLeadLog(id: number) {
  (await db()).prepare('DELETE FROM lead_log WHERE id = ?').run(id);
}
export async function deleteLead(id: number) {
  const database = await db();
  database.prepare('DELETE FROM lead_log WHERE lead = ?').run(id);
  database.prepare('DELETE FROM lead WHERE id = ?').run(id);
}
