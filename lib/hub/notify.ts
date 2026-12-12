import { brand } from '@/content/site';
import { enabled, plain } from './bale';
import { getLinks, SELF } from './db';
import { deliver } from './messages';

type Lead = { name: string; mobile: string; message: string; estimate: string };

/**
 * خبر درخواست تازه‌ی فرم مشاوره به حساب‌های بله‌ی وصل‌شده به خود نیوویترین.
 * خروجی: دست‌کم به یک نفر رسید یا نه. اگر نه، lead-action ایمیل پشتیبان را می‌فرستد.
 */
export async function notifyLead({ name, mobile, message, estimate }: Lead) {
  if (!enabled()) return false;
  const to = getLinks(SELF).map(link => link.ref);
  if (!to.length) return false;
  const text = [`📩 *درخواست تازه*`, `${plain(name)} · ${mobile}`, plain(message), plain(estimate)].filter(Boolean).join('\n\n');
  try {
    const result = await deliver(SELF, {
      to, text,
      buttons: [[{ text: 'باز کردن پنل', url: `${brand.url}/admin` }], [{ text: 'واتساپ', url: `https://wa.me/98${mobile.slice(1)}` }]],
    });
    if (result.failed.length) console.error('[hub] خبر درخواست به بعضی حساب‌ها نرسید:', result.failed);
    return result.sent.length > 0;
  } catch (error) {
    console.error('[hub] خبر درخواست تازه:', error);
    return false;
  }
}
