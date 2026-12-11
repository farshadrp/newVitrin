import { orderDay } from '@/content/site';

/** طرح کوچک هر مرحله؛ فقط تزئینی است و متن کنارش همان را می‌گوید. */
function Sketch({ id }: { id: (typeof orderDay)[number]['id'] }) {
  switch (id) {
    case 'price':
      return <div className="sketch"><b>قهوه‌ساز خانگی</b><span>۱۲٬۴۰۰٬۰۰۰ تومان</span><em>موجود</em></div>;
    case 'order':
      return <div className="sketch"><b>سفارش جدید از مشهد</b><span>قهوه‌ساز خانگی</span><em>پرداخت شد</em></div>;
    case 'label':
      return <div className="sketch sketch-label"><b>گیرنده: مشهد</b><span>قهوه‌ساز، یک عدد</span><i /></div>;
    case 'sms':
      return <div className="sketch sketch-sms"><span>سفارشتان ارسال شد. کد رهگیری را در سایت ببینید.</span></div>;
  }
}

export function OrderDay() {
  return (
    <section className="shell section order-day" aria-labelledby="order-day-title">
      <h2 id="order-day-title">سفارش‌های سایت وقت مغازه را نمی‌گیرد</h2>
      <p className="lead">از هر ۴ کار یک سفارش، <strong>فقط یکی با شماست:</strong> بستن و فرستادن بسته. بقیه روز به مشتری حضوری می‌رسید.</p>
      <ol>
        {orderDay.map(step => (
          <li key={step.id} data-step={step.id}>
            <p className="order-time">{step.time}</p>
            <div className="sketch-wrap" aria-hidden="true"><Sketch id={step.id} /></div>
            <p className="order-who">{step.who}</p>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
