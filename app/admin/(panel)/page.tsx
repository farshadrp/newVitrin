import Link from 'next/link';
import { AdminForm, ConfirmButton } from '@/components/admin/form';
import { requireAdmin } from '@/lib/auth';
import { getLeads, leadStatuses, type LeadStatus } from '@/lib/db';
import { removeLead, removeLeadLog, saveLead } from '../actions';

const date = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Tehran' });
const When = ({ at }: { at: string }) => <time dateTime={at}>{date.format(new Date(at))}</time>;
const statusList = Object.entries(leadStatuses) as [LeadStatus, string][];

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string | string[] }> }) {
  await requireAdmin();
  const [leads, query] = await Promise.all([getLeads(), searchParams]);
  const current = statusList.find(([status]) => status === query.status)?.[0];
  const shown = current ? leads.filter(lead => lead.status === current) : leads;
  const tabs = statusList.map(([status, label]) => ({ status, label, count: leads.filter(lead => lead.status === status).length }));

  return (
    <>
      <h1>پیگیری درخواست‌ها</h1>
      {leads.length === 0 ? (
        <p className="empty">هنوز درخواستی نرسیده. وقتی کسی فرم سایت یا پیش‌فاکتور را پر کند، اینجا می‌آید.</p>
      ) : (
        <nav className="lead-tabs" aria-label="فیلتر وضعیت">
          <Link href="/admin" aria-current={current ? undefined : 'page'}>همه <b>{leads.length.toLocaleString('fa-IR')}</b></Link>
          {tabs.map(({ status, label, count }) => (
            <Link key={status} href={`/admin?status=${status}`} aria-current={current === status ? 'page' : undefined}>
              {label} <b>{count.toLocaleString('fa-IR')}</b>
            </Link>
          ))}
        </nav>
      )}
      {leads.length > 0 && shown.length === 0 && <p className="empty">درخواستی با این وضعیت نیست.</p>}
      <div className="leads">
        {shown.map(lead => (
          <article key={lead.id} className="lead" data-status={lead.status}>
            <header>
              <h2>{lead.name}</h2>
              <span className="state">{leadStatuses[lead.status]}</span>
              <When at={lead.created} />
              <span className="lead-links">
                <a href={`tel:${lead.mobile}`} dir="ltr">{lead.mobile}</a>
                <a href={`https://wa.me/98${lead.mobile.slice(1)}`} target="_blank" rel="noreferrer">واتساپ</a>
              </span>
            </header>
            {lead.message && <p>{lead.message}</p>}
            {lead.estimate && <pre>{lead.estimate}</pre>}

            {lead.log.length > 0 && (
              <ol className="lead-log" aria-label="سابقه پیگیری">
                {lead.log.map(entry => (
                  <li key={entry.id}>
                    <div><strong>{leadStatuses[entry.status]}</strong> <When at={entry.created} /></div>
                    {entry.text && <p>{entry.text}</p>}
                    <form action={removeLeadLog}>
                      <input type="hidden" name="id" value={entry.id} />
                      <ConfirmButton question="این یادداشت حذف شود؟">حذف یادداشت</ConfirmButton>
                    </form>
                  </li>
                ))}
              </ol>
            )}

            {/* با هر ثبت، فرم از نو ساخته می‌شود تا خالی شود */}
            <AdminForm key={`${lead.log[0]?.id}-${lead.status}`} action={saveLead} label="ثبت پیگیری">
              <input type="hidden" name="id" value={lead.id} />
              <div className="lead-entry">
                <label>چه شد؟<textarea name="note" rows={2} maxLength={1000} placeholder="مثلاً تماس گرفتم، قرار شد شنبه نمونه‌کار بفرستم" /></label>
                <label>وضعیت
                  <select name="status" defaultValue={lead.status === 'new' ? 'called' : lead.status}>
                    {statusList.map(([status, label]) => <option key={status} value={status}>{label}</option>)}
                  </select>
                </label>
              </div>
            </AdminForm>
            <form action={removeLead} className="lead-remove">
              <input type="hidden" name="id" value={lead.id} />
              <ConfirmButton question={`درخواست «${lead.name}» و سابقه پیگیری‌اش برای همیشه حذف شود؟`}>حذف درخواست</ConfirmButton>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
