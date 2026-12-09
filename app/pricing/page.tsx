import type { Metadata } from 'next';
import { Estimator } from '../../components/estimator';

export const metadata: Metadata = {
  title: 'تعرفهٔ طراحی سایت',
  description: 'برآورد هزینهٔ طراحی و توسعهٔ سایت بر اساس نوع پروژه و امکانات انتخابی.',
};

export default function PricingPage() {
  return (
    <main id="main" className="shell pricing">
      <p className="kicker">تعرفهٔ طراحی و توسعه</p>
      <h1>هزینهٔ پروژه را برآورد کنید</h1>
      <p className="subtext">نوع وب‌سایت و امکانات موردنیاز را انتخاب کنید.</p>
      <Estimator />
    </main>
  );
}
