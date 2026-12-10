import { AdminForm } from '@/components/admin/form';
import { ListEditor } from '@/components/admin/list-editor';
import { requireAdmin } from '@/lib/auth';
import { getFaq, getSettings } from '@/lib/db';
import { saveTexts } from '../../actions';

export default async function TextsAdmin() {
  await requireAdmin();
  const [settings, faq] = await Promise.all([getSettings(), getFaq()]);
  return (
    <>
      <h1>متن‌ها و تماس</h1>
      <AdminForm action={saveTexts}>
        <section>
          <h2>راه‌های تماس</h2>
          <div className="cols">
            <label>تلفن<input name="phone" type="tel" data-check="phone" maxLength={20} defaultValue={settings.phone} dir="ltr" /></label>
            <label>واتساپ<input name="whatsapp" type="tel" data-check="whatsapp" maxLength={20} defaultValue={settings.whatsapp} dir="ltr" /></label>
          </div>
        </section>
        <section>
          <h2>صحنه اول سایت</h2>
          <div className="cols">
            <label>تیتر، قسمت سفید<input name="heroTitleA" defaultValue={settings.heroTitleA} required maxLength={80} /></label>
            <label>تیتر، قسمت زرد<input name="heroTitleB" defaultValue={settings.heroTitleB} maxLength={80} /></label>
          </div>
          <label>توضیح زیر تیتر<textarea name="heroLead" rows={2} defaultValue={settings.heroLead} maxLength={300} /></label>
          <label>دست‌نویس کنار مغازه<input name="heroNote" defaultValue={settings.heroNote} maxLength={40} /></label>
        </section>
        <section>
          <h2>صحنه نقشه</h2>
          <div className="cols">
            <label>دست‌نویس<input name="mapNote" defaultValue={settings.mapNote} maxLength={60} /></label>
            <label>تیتر<input name="mapTitle" defaultValue={settings.mapTitle} maxLength={120} /></label>
          </div>
          <label>توضیح<textarea name="mapLead" rows={2} defaultValue={settings.mapLead} maxLength={300} /></label>
        </section>
        <section>
          <h2>درباره سازنده</h2>
          <label>تیتر<input name="aboutTitle" defaultValue={settings.aboutTitle} maxLength={120} /></label>
          <label>توضیح<textarea name="aboutText" rows={4} defaultValue={settings.aboutText} maxLength={800} /></label>
          <ListEditor name="experience" items={settings.experience} titleKey="name" addLabel="سابقه تازه" blank={{ name: '', text: '' }}
            fields={[{ key: 'name', label: 'نام', required: true, maxLength: 80 }, { key: 'text', label: 'توضیح', maxLength: 160 }]} />
        </section>
        <section>
          <h2>سؤالات پرتکرار</h2>
          <ListEditor name="faq" items={faq} titleKey="q" addLabel="سؤال تازه" blank={{ q: '', a: '' }}
            fields={[{ key: 'q', label: 'سؤال', wide: true, required: true, maxLength: 200 }, { key: 'a', label: 'جواب', type: 'area', wide: true, required: true, maxLength: 1500 }]} />
        </section>
      </AdminForm>
    </>
  );
}
