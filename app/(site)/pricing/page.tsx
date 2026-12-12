import Link from 'next/link';
import { Estimator } from '@/components/estimator';
import { JsonLd } from '@/components/json-ld';
import { StoreLinks } from '@/components/store-links';
import { getPricing, getSettings } from '@/lib/db';
import { million } from '@/lib/estimate';
import { breadcrumb, organization, pageMeta, shopService } from '@/lib/seo';
import './pricing.css';

export async function generateMetadata() {
  const price = (await getPricing()).plans.find(plan => plan.id === 'shop')?.price;
  return pageMeta({
    path: '/pricing',
    image: '/og/pricing.jpg',
    title: 'قیمت طراحی سایت فروشگاهی',
    description: `${price ? `قیمت طراحی سایت فروشگاهی از ${million(price)}. ` : ''}امکانات را انتخاب کنید و همان لحظه برآورد هزینه سایت خودتان را ببینید.`,
  });
}

export default async function PricingPage() {
  const [pricing, settings] = await Promise.all([getPricing(), getSettings()]);
  return (
    <main id="main" className="shell page pricing-page">
      <JsonLd graph={[organization(settings.phone), shopService(pricing), breadcrumb({ name: 'تعرفه', path: '/pricing' })]} />
      <h1>قیمت طراحی سایت فروشگاهی</h1>
      <p className="lead">ویترینتان را خودتان بچینید و هرچه لازم دارید انتخاب کنید. پیش‌فاکتور همان لحظه حساب می‌شود.</p>
      <p className="pricing-honest">آماده فروش اینترنتی نیستید؟ فعلاً هزینه نکنید. <Link className="text-link" href="/#selling">اول این سه مورد را ببینید</Link></p>
      <Estimator pricing={pricing} phone={settings.phone} telegram={settings.telegram} />
      <p className="pricing-bale">برای کم کردن هزینه‌های ماهانه، پیام‌رسان بله را به سایت وصل کرده‌ایم. خبر سفارش تازه، فیش تازه و تیکت تازه به‌جای پیامکِ پولی در بله به دستتان می‌رسد و فیش را همان‌جا تأیید یا رد می‌کنید.</p>
      <StoreLinks title="برای صنف شما چه امکاناتی لازم است؟" className="quote-block" />
    </main>
  );
}
