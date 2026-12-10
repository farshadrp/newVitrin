import { AdminForm, ConfirmButton } from '@/components/admin/form';
import { requireAdmin } from '@/lib/auth';
import { getLeads } from '@/lib/db';
import { removeLead, saveLead } from '../actions';

const date = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Tehran' });

export default async function LeadsPage() {
  await requireAdmin();
  const leads = await getLeads();
  return (
    <>
      <h1>درخواست‌های مشاوره</h1>
      {leads.length === 0 && <p className="empty">هنوز درخواستی نرسیده. وقتی کسی فرم سایت یا پیش‌فاکتور را پر کند، اینجا می‌آید.</p>}
      <div className="leads">
        {leads.map(lead => (
          <article key={lead.id} className="lead" data-status={lead.status}>
            <header>
              <h2>{lead.name}</h2>
              <time dateTime={lead.created}>{date.format(new Date(lead.created))}</time>
              <span className="lead-links">
                <a href={`tel:${lead.mobile}`} dir="ltr">{lead.mobile}</a>
                <a href={`https://wa.me/98${lead.mobile.slice(1)}`} target="_blank" rel="noreferrer">واتساپ</a>
              </span>
            </header>
            {lead.message && <p>{lead.message}</p>}
            {lead.estimate && <pre>{lead.estimate}</pre>}
            <div className="lead-foot">
              <AdminForm action={saveLead} inline>
                <input type="hidden" name="id" value={lead.id} />
                <select name="status" defaultValue={lead.status} aria-label="وضعیت">
                  <option value="new">تازه</option><option value="called">تماس گرفتم</option>
                  <option value="won">سفارش داد</option><option value="lost">منصرف شد</option>
                </select>
                <input name="note" defaultValue={lead.note} placeholder="یادداشت خودتان" aria-label="یادداشت" maxLength={1000} />
              </AdminForm>
              <form action={removeLead}>
                <input type="hidden" name="id" value={lead.id} />
                <ConfirmButton question={`درخواست «${lead.name}» برای همیشه حذف شود؟`}>حذف</ConfirmButton>
              </form>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
