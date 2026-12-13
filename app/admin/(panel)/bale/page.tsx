import { CopyButton } from '@/components/admin/copy-button';
import { AdminForm, ConfirmButton } from '@/components/admin/form';
import { requireAdmin } from '@/lib/auth';
import { enabled, startLink, username } from '@/lib/hub/bale';
import * as hub from '@/lib/hub/db';
import { pollerState, startPolling } from '@/lib/hub/poller';
import { makeSelfLink, removeHubStore, renewHubSecret, saveHubStore, testSelf, unlinkSelf } from '../../bale-actions';

const date = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran' });
const When = ({ at }: { at: string | number }) => <time dateTime={new Date(at).toISOString()}>{date.format(new Date(at))}</time>;
const fa = (n: number) => n.toLocaleString('fa-IR');
const hubUrl = 'https://newvitrin.ir';
const envOf = (store: hub.Store) => `SHOP_HUB_URL=${hubUrl}\nSHOP_HUB_STORE=${store.id}\nSHOP_HUB_SECRET=${store.secret}`;

type Health = 'ok' | 'warn' | 'off';
const healthText: Record<Health, string> = { ok: 'ربات فعال است', warn: 'ربات مشکل دارد', off: 'ربات خاموش است' };
/** getUpdates هر ۲۵ ثانیه برمی‌گردد؛ اگر دو دقیقه خبری نشد، چیزی گیر کرده. */
const healthOf = (on: boolean, bot: string, poller: ReturnType<typeof pollerState>): Health =>
  !on ? 'off' : !bot || !poller || poller.lastError || Date.now() - poller.lastOk > 120_000 ? 'warn' : 'ok';

export default async function BaleAdmin({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  await requireAdmin();
  startPolling();
  const { code } = await searchParams;
  const on = enabled();
  const [bot, link] = on
    ? await Promise.all([username().catch(() => ''), code && /^\w{20}$/.test(code) ? startLink(code).catch(() => '') : ''])
    : ['', ''];
  const poller = pollerState();
  const stores = hub.getStores();
  const counts = hub.countLinks();
  const mine = hub.getLinks(hub.SELF);
  const staff = stores.reduce((sum, store) => sum + (counts.get(store.id) ?? 0), 0);
  const health = healthOf(on, bot, poller);

  return (
    <>
      <header className="panel-head hub-head">
        <div>
          <h1>بله</h1>
          <p className="hint">
            ربات بله‌ی نیوویترین پیام سفارش، فیش و تیکت فروشگاه‌ها را برای مدیر و کارمندهایشان می‌فرستد، و درخواست‌های فرم مشاوره‌ی همین سایت را برای شما.
          </p>
        </div>
        <span className="pulse" data-state={health}>{healthText[health]}</span>
      </header>

      {!on && (
        <div className="alert" role="alert">
          <b>توکن ربات تنظیم نشده.</b>
          <p>ربات را در بله با <code dir="ltr">@botfather</code> بسازید و توکنش را در env سرور با نام <code dir="ltr">BALE_BOT_TOKEN</code> بگذارید.</p>
        </div>
      )}
      {on && !bot && (
        <div className="alert" role="alert"><b>نام ربات گرفته نشد.</b><p>توکن <code dir="ltr">BALE_BOT_TOKEN</code> را دوباره بررسی کنید.</p></div>
      )}
      {poller?.lastError && (
        <div className="alert" role="alert"><b>آخرین خطای خواندن پیام‌ها</b><p dir="auto">{poller.lastError}</p></div>
      )}

      <dl className="hub-stats">
        <div>
          <dt>ربات</dt>
          <dd>{bot ? <a href={`https://ble.ir/${bot}`} target="_blank" rel="noreferrer" dir="ltr">@{bot}</a> : '—'}</dd>
          <small>{poller?.lastOk ? <>آخرین تماس <When at={poller.lastOk} /></> : 'هنوز پیامی خوانده نشده'}</small>
        </div>
        <div>
          <dt>حساب‌های من</dt>
          <dd>{fa(mine.length)}</dd>
          <small>خبر فرم مشاوره</small>
        </div>
        <div>
          <dt>فروشگاه‌ها</dt>
          <dd>{fa(stores.length)}</dd>
          <small>وصل به هاب</small>
        </div>
        <div>
          <dt>حساب کارمندها</dt>
          <dd>{fa(staff)}</dd>
          <small>در همه‌ی فروشگاه‌ها</small>
        </div>
      </dl>

      <section className="hub-box">
        <div className="hub-box-head">
          <h2>حساب‌های من</h2>
          <p className="hint">درخواست‌های تازه‌ی فرم مشاوره به این حساب‌ها می‌رود. اگر به هیچ‌کدام نرسید، ایمیل پشتیبان فرستاده می‌شود.</p>
        </div>

        {link && (
          <div className="hub-link">
            <b>لینک اتصال آماده است</b>
            <p>این لینک را روی گوشی باز کنید و Start بزنید. ۲۴ ساعت اعتبار دارد و یک بار کار می‌کند.</p>
            <div className="hub-code">
              <a href={link} target="_blank" rel="noreferrer" dir="ltr">{link}</a>
              <CopyButton text={link} />
            </div>
          </div>
        )}

        {mine.length === 0 ? (
          <p className="hub-empty">هنوز حسابی وصل نشده. با دکمه‌ی پایین لینک بسازید.</p>
        ) : (
          <ul className="hub-list">
            {mine.map(item => (
              <li key={item.ref}>
                <span className="avatar" aria-hidden>{item.name.trim().charAt(0) || '؟'}</span>
                <span className="hub-who">
                  <b>{item.name}</b>
                  <small>{item.label && <>{item.label} · </>}وصل از <When at={item.created} /></small>
                </span>
                <form action={testSelf}><input type="hidden" name="ref" value={item.ref} /><button className="text-button">پیام آزمایشی</button></form>
                <form action={unlinkSelf}><input type="hidden" name="ref" value={item.ref} /><ConfirmButton question="این حساب قطع شود؟">قطع</ConfirmButton></form>
              </li>
            ))}
          </ul>
        )}

        <form action={makeSelfLink} className="form-inline hub-add">
          <input name="label" maxLength={60} placeholder="برچسب، مثلاً گوشی من" aria-label="برچسب" />
          <button className="button" disabled={!on}>ساخت لینک اتصال</button>
        </form>
      </section>

      <section className="hub-box">
        <div className="hub-box-head">
          <h2>فروشگاه‌ها</h2>
          <p className="hint">
            هر فروشگاه یک شناسه و رمز دارد که باید در env وردپرس همان فروشگاه بنشیند. کارمندها را خود فروشگاه از پیشخوان وردپرسش وصل می‌کند.
          </p>
        </div>

        {stores.length === 0 && <p className="hub-empty">هنوز فروشگاهی ثبت نشده.</p>}
        <div className="hub-stores">
          {stores.map(store => {
            const count = counts.get(store.id) ?? 0;
            return (
              <article key={store.id}>
                <header>
                  <span className="avatar" aria-hidden>{store.name.trim().charAt(0) || '؟'}</span>
                  <div className="hub-who">
                    <h3>{store.name}</h3>
                    <small><code dir="ltr">{store.id}</code> · {store.local ? 'روی همین سرور' : 'سرور جدا'}</small>
                  </div>
                  <span className="state" data-on={count ? '' : undefined}>{fa(count)} حساب وصل</span>
                </header>

                <AdminForm action={saveHubStore} label="ذخیره">
                  <input type="hidden" name="id" value={store.id} />
                  <div className="cols">
                    <label>نام<input name="name" defaultValue={store.name} required maxLength={60} /></label>
                    <label>نشانی وردپرس<input name="cmsUrl" defaultValue={store.cmsUrl} required maxLength={200} dir="ltr" /></label>
                    <label className="switch wide"><input type="checkbox" name="local" defaultChecked={store.local} /> روی همین سرور Coolify است</label>
                  </div>
                </AdminForm>

                <details className="hub-env">
                  <summary>تنظیمات env وردپرس</summary>
                  <p className="hint">این سه خط را در env وردپرس «{store.name}» بگذارید.</p>
                  <div className="hub-code">
                    <pre dir="ltr">{envOf(store)}</pre>
                    <CopyButton text={envOf(store)} label="کپی هر سه خط" />
                  </div>
                  <div className="hub-env-foot">
                    <form action={renewHubSecret}>
                      <input type="hidden" name="id" value={store.id} />
                      <ConfirmButton question="رمز تازه ساخته شود؟ تا رمز تازه را در env وردپرس نگذارید، پیام‌های این فروشگاه نمی‌رسد.">ساخت رمز تازه</ConfirmButton>
                    </form>
                    <form action={removeHubStore}>
                      <input type="hidden" name="id" value={store.id} />
                      <ConfirmButton question={`«${store.name}» و همه‌ی حساب‌های وصلش حذف شود؟`}>حذف فروشگاه</ConfirmButton>
                    </form>
                  </div>
                </details>
              </article>
            );
          })}
        </div>

        <details className="hub-new" open={stores.length === 0}>
          <summary>+ فروشگاه تازه</summary>
          <AdminForm action={saveHubStore} label="ثبت فروشگاه">
            <div className="cols">
              <label>شناسه (لاتین)<input name="id" required maxLength={30} dir="ltr" placeholder="jacob" /></label>
              <label>نام<input name="name" required maxLength={60} placeholder="ژاکوب بوتیک" /></label>
              <label className="wide">نشانی وردپرس<input name="cmsUrl" required maxLength={200} dir="ltr" placeholder="https://wp.jacob-botik.ir" /></label>
              <label className="switch wide"><input type="checkbox" name="local" defaultChecked /> روی همین سرور Coolify است</label>
            </div>
          </AdminForm>
        </details>
      </section>
    </>
  );
}
