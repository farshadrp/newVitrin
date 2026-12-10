import type { Metadata } from 'next';
import { Estimator } from '@/components/estimator';
import { getPricing, getSettings } from '@/lib/db';
import './pricing.css';

export const metadata: Metadata = {
  title: 'تعرفهٔ طراحی سایت فروشگاهی',
  description: 'امکانات سایت فروشگاهی را انتخاب کنید و همان لحظه برآورد هزینه را ببینید.',
};

export default async function PricingPage() {
  const [pricing, settings] = await Promise.all([getPricing(), getSettings()]);
  return (
    <main id="main" className="shell page pricing-page">
      <h1>ویترینتان را خودتان بچینید</h1>
      <p className="lead">هرچه لازم دارید انتخاب کنید؛ پیش‌فاکتور همان لحظه حساب می‌شود.</p>
      <Estimator pricing={pricing} phone={settings.phone} whatsapp={settings.whatsapp} />
    </main>
  );
}
