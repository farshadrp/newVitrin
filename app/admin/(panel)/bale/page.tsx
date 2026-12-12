import { AdminForm, ConfirmButton } from '@/components/admin/form';
import { requireAdmin } from '@/lib/auth';
import { enabled, startLink, username } from '@/lib/hub/bale';
import * as hub from '@/lib/hub/db';
import { pollerState, startPolling } from '@/lib/hub/poller';
import { makeSelfLink, removeHubStore, renewHubSecret, saveHubStore, testSelf, unlinkSelf } from '../../bale-actions';

const date = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran' });
const When = ({ at }: { at: string | number }) => <time dateTime={new Date(at).toISOString()}>{date.format(new Date(at))}</time>;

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

  return (
    <>
      <h1>بله</h1>
      <p className="hint">
        ربات بله‌ی نیوویترین پیام سفارش، فیش و تیکت فروشگاه‌ها را برای مدیر و کارمندهایشان می‌فرستد، و درخواست‌های فرم مشاوره‌ی همین سایت را برای شما.
        کارمندها را خود هر فروشگاه از پیشخوان وردپرسش وصل می‌کند.
      </p>

      <section className="hub-box">
        <h2>وضعیت ربات</h2>
        {!on ? (
          <p data-error>BALE_BOT_TOKEN روی سرور تنظیم نشده. ربات را در بله با @botfather بسازید و توکنش را در env بگذارید.</p>
        ) : (
          <ul className="hub-facts">
            <li>ربات: {bot ? <a href={`https://ble.ir/${bot}`} target="_blank" rel="noreferrer" dir="ltr">@{bot}</a> : <span data-error>نام ربات گرفته نشد (توکن درست است؟)</span>}</li>
            <li>خواندن پیام‌ها: {poller?.lastOk ? <>آخرین بار <When at={poller.lastOk} /></> : 'هنوز نه'}</li>
            {poller?.lastError && <li data-error>آخرین خطا: {poller.lastError}</li>}
          </ul>
        )}
      </section>

      <section className="hub-box">
        <h2>حساب‌های من</h2>
        <p className="hint">درخواست‌های تازه‌ی فرم مشاوره به این حساب‌ها می‌رود. اگر به هیچ‌کدام نرسید، ایمیل پشتیبان فرستاده می‌شود.</p>
        {link && (
          <p className="hub-link">
            این لینک را روی گوشی باز کنید و Start بزنید (۲۴ ساعت اعتبار، یک بار):<br />
            <a href={link} target="_blank" rel="noreferrer" dir="ltr">{link}</a>
          </p>
        )}
        {mine.length > 0 && (
          <ul className="hub-list">
            {mine.map(item => (
              <li key={item.ref}>
                <span><b>{item.name}</b>{item.label && ` · ${item.label}`} · <When at={item.created} /></span>
                <form action={testSelf}><input type="hidden" name="ref" value={item.ref} /><button className="text-button">پیام آزمایشی</button></form>
                <form action={unlinkSelf}><input type="hidden" name="ref" value={item.ref} /><ConfirmButton question="این حساب قطع شود؟">قطع</ConfirmButton></form>
              </li>
            ))}
          </ul>
        )}
        <form action={makeSelfLink} className="form-inline">
          <input name="label" maxLength={60} placeholder="برچسب، مثلاً گوشی من" aria-label="برچسب" />
          <button className="button" disabled={!on}>ساخت لینک اتصال</button>
        </form>
      </section>

      <section className="hub-box">
        <h2>فروشگاه‌ها</h2>
        <p className="hint">
          هر فروشگاه یک شناسه و رمز دارد. این سه مقدار را در env وردپرس همان فروشگاه بگذارید:
          <code dir="ltr"> SHOP_HUB_URL=https://newvitrin.ir </code>،
          <code dir="ltr"> SHOP_HUB_STORE=&lt;شناسه&gt; </code> و
          <code dir="ltr"> SHOP_HUB_SECRET=&lt;رمز&gt;</code>.
        </p>
        {stores.length === 0 && <p className="empty">هنوز فروشگاهی ثبت نشده.</p>}
        <div className="hub-stores">
          {stores.map(store => (
            <article key={store.id}>
              <header>
                <h3>{store.name}</h3>
                <code dir="ltr">{store.id}</code>
                <span className="state" data-on={counts.get(store.id) ? '' : undefined}>{(counts.get(store.id) ?? 0).toLocaleString('fa-IR')} حساب وصل</span>
              </header>
              <AdminForm action={saveHubStore} inline label="ذخیره">
                <input type="hidden" name="id" value={store.id} />
                <input name="name" defaultValue={store.name} required maxLength={60} aria-label="نام" />
                <input name="cmsUrl" defaultValue={store.cmsUrl} required maxLength={200} dir="ltr" aria-label="نشانی وردپرس" />
                <label className="switch"><input type="checkbox" name="local" defaultChecked={store.local} /> روی همین سرور</label>
              </AdminForm>
              <details>
                <summary>رمز (SHOP_HUB_SECRET)</summary>
                <code dir="ltr" className="hub-secret">{store.secret}</code>
                <form action={renewHubSecret}>
                  <input type="hidden" name="id" value={store.id} />
                  <ConfirmButton question="رمز تازه ساخته شود؟ تا رمز تازه را در env وردپرس نگذارید، پیام‌های این فروشگاه نمی‌رسد.">ساخت رمز تازه</ConfirmButton>
                </form>
              </details>
              <form action={removeHubStore} className="hub-remove">
                <input type="hidden" name="id" value={store.id} />
                <ConfirmButton question={`«${store.name}» و همه‌ی حساب‌های وصلش حذف شود؟`}>حذف فروشگاه</ConfirmButton>
              </form>
            </article>
          ))}
        </div>
        <h3>فروشگاه تازه</h3>
        <AdminForm action={saveHubStore} label="ثبت فروشگاه">
          <div className="cols">
            <label>شناسه (لاتین)<input name="id" required maxLength={30} dir="ltr" placeholder="jacob" /></label>
            <label>نام<input name="name" required maxLength={60} placeholder="ژاکوب بوتیک" /></label>
            <label className="wide">نشانی وردپرس<input name="cmsUrl" required maxLength={200} dir="ltr" placeholder="https://wp.jacob-botik.ir" /></label>
            <label className="switch wide"><input type="checkbox" name="local" defaultChecked /> روی همین سرور Coolify است</label>
          </div>
        </AdminForm>
      </section>
    </>
  );
}
