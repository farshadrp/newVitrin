import { AdminForm } from '@/components/admin/form';
import { ListEditor } from '@/components/admin/list-editor';
import { requireAdmin } from '@/lib/auth';
import { getPricing } from '@/lib/db';
import { savePricing } from '../../actions';

export default async function PricingAdmin() {
  await requireAdmin();
  const { plans, features } = await getPricing();
  return (
    <>
      <h1>تعرفه و امکانات</h1>
      <p className="hint">قیمت‌ها به میلیون تومان است. قیمت خالی یعنی «قیمت در مشاوره».</p>
      <AdminForm action={savePricing}>
        <section>
          <h2>نوع سایت</h2>
          <ListEditor name="plans" items={plans} fixed titleKey="title" priceKey="price" fields={[
            { key: 'title', label: 'عنوان', required: true, maxLength: 80 }, { key: 'price', label: 'قیمت پایه', type: 'number' }, { key: 'text', label: 'توضیح', wide: true, maxLength: 160 },
          ]} />
        </section>
        <section>
          <h2>امکانات</h2>
          <ListEditor name="features" items={features} titleKey="title" groupKey="group" priceKey="price" addLabel="امکان تازه"
            blank={{ plan: 'shop', group: 'فروش بیشتر', title: '', text: '', included: false, ready: false, price: null, max: 1 }}
            fields={[
              { key: 'title', label: 'عنوان', required: true, maxLength: 80 }, { key: 'group', label: 'گروه', required: true, maxLength: 60 },
              { key: 'price', label: 'قیمت', type: 'number' }, { key: 'max', label: 'بیشترین تعداد', type: 'number', required: true, min: 1, max: 20, step: 1 },
              { key: 'plan', label: 'برای', type: 'select', options: [['shop', 'سایت فروشگاهی'], ['intro', 'سایت معرفی']] },
              { key: 'text', label: 'توضیح', wide: true, maxLength: 200 },
              { key: 'included', label: 'داخل قیمت پایه است', type: 'check' }, { key: 'ready', label: 'آماده است (سفارشی نیست)', type: 'check' },
            ]} />
        </section>
      </AdminForm>
    </>
  );
}
