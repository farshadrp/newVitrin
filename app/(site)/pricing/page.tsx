import Link from 'next/link';
import { Estimator } from '@/components/estimator';
import { getPricing, getSettings } from '@/lib/db';
import { pageMeta } from '@/lib/seo';
import './pricing.css';

export const metadata = pageMeta({
  path: '/pricing',
  title: 'تعرفه طراحی سایت فروشگاهی',
  description: 'امکانات سایت فروشگاهی را انتخاب کنید و همان لحظه برآورد هزینه را ببینید.',
});

export default async function PricingPage() {
  const [pricing, settings] = await Promise.all([getPricing(), getSettings()]);
  return (
    <main id="main" className="shell page pricing-page">
      <h1>ویترینتان را خودتان بچینید</h1>
      <p className="lead">هرچه لازم دارید انتخاب کنید. پیش‌فاکتور همان لحظه حساب می‌شود.</p>
      <p className="pricing-honest">آماده فروش اینترنتی نیستید؟ فعلاً هزینه نکنید. <Link className="text-link" href="/#selling">اول این سه مورد را ببینید</Link></p>
      <Estimator pricing={pricing} phone={settings.phone} telegram={settings.telegram} />
    </main>
  );
}
