import { NotFoundContent } from '@/components/not-found-content';
import SiteLayout from './(site)/layout';

export const metadata = { title: 'صفحه پیدا نشد' };

/** آدرس‌هایی که اصلاً وجود ندارند؛ بیرون از (site) هستند، پس هدر و فوتر را خودمان می‌آوریم. */
export default function NotFound() {
  return <SiteLayout><NotFoundContent /></SiteLayout>;
}
