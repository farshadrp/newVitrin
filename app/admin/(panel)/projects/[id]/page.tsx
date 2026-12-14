import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileField } from '@/components/admin/file-field';
import { AdminForm } from '@/components/admin/form';
import { emptyProject } from '@/content/work';
import { requireAdmin } from '@/lib/auth';
import { getProjectById, getProjects } from '@/lib/db';
import { saveProject } from '../../../actions';

export default async function ProjectEditor({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === 'new';
  const project = isNew ? { id: 0, ...emptyProject } : await getProjectById(Number(id) || 0);
  if (!project) notFound();
  const guilds = [...new Set((await getProjects({ all: true })).map(item => item.guild))];

  return (
    <>
      <div className="panel-head">
        <h1>{isNew ? 'نمونه‌کار تازه' : project.name}</h1>
        {!isNew && project.published && <a href={`/work/${project.slug}`} target="_blank" className="text-link">دیدن در سایت</a>}
      </div>
      <AdminForm action={saveProject} key={project.id}>
        <input type="hidden" name="id" value={project.id} />
        <label className="switch"><input type="checkbox" name="published" defaultChecked={project.published} />در سایت نمایش داده شود</label>
        <section>
          <h2>معرفی</h2>
          <div className="cols">
            <label>نام فروشگاه<input name="name" defaultValue={project.name} required maxLength={80} /></label>
            <label>صنف<input name="guild" defaultValue={project.guild} list="guilds" maxLength={40} /></label>
            <datalist id="guilds">{guilds.map(guild => <option key={guild} value={guild} />)}</datalist>
            <label>نشانی صفحه (انگلیسی)<input name="slug" data-check="slug" defaultValue={project.slug} dir="ltr" required placeholder="sarkhani-watch" maxLength={60} /></label>
            <label>لینک سایت<input name="url" type="url" data-check="url" defaultValue={project.url} dir="ltr" placeholder="https://" maxLength={300} /></label>
            <label>وضعیت<select name="status" defaultValue={project.status}><option value="live">راه افتاده</option><option value="building">در حال راه‌اندازی</option></select></label>
            <label>رنگ برند<input name="color" type="color" defaultValue={project.color} /></label>
          </div>
          <label>معرفی در یک جمله<textarea name="summary" rows={2} defaultValue={project.summary} maxLength={300} /></label>
        </section>
        <section>
          <h2>عکس و ویدیو</h2>
          <div className="files">
            <FileField name="cover" label="عکس سایت در کامپیوتر" value={project.cover} />
            <FileField name="mobileCover" label="عکس سایت در گوشی" value={project.mobileCover} />
            <FileField name="video" label="ویدیوی کوتاه (mp4)" value={project.video} video />
          </div>
        </section>
        <section>
          <h2>داستان کار</h2>
          <label>مشکل مشتری چه بود؟<textarea name="problem" rows={3} maxLength={1500} defaultValue={project.problem} /></label>
          <label>چه ساختیم؟ (هر خط یک مورد؛ «عنوان: توضیح» عنوان را پررنگ می‌کند)<textarea name="solution" rows={5} maxLength={3000} defaultValue={project.solution.join('\n')} /></label>
          <label>نتیجه (فقط عدد واقعی)<textarea name="result" rows={2} maxLength={1000} defaultValue={project.result} /></label>
          <div className="cols">
            <label>حرف مشتری<textarea name="quote" rows={2} maxLength={1000} defaultValue={project.quote} /></label>
            <label>از زبان چه کسی؟<input name="quoteBy" maxLength={100} defaultValue={project.quoteBy} /></label>
          </div>
        </section>
        <Link href="/admin/projects" className="text-link">برگشت بدون ذخیره</Link>
      </AdminForm>
    </>
  );
}
