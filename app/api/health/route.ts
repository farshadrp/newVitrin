import { getPricing } from '@/lib/db';
import { startPolling } from '@/lib/hub/poller';

/** برای HEALTHCHECK داکر: سرور بالاست و دیتابیس باز می‌شود. */
export async function GET() {
  startPolling(); // اگر حلقه‌ی بله افتاده باشد، با healthcheck بعدی (هر ۱۵ ثانیه) دوباره راه می‌افتد
  try {
    await getPricing();
  } catch (error) {
    console.error('health', error);
    return new Response('database', { status: 503 });
  }
  return new Response('ok', { headers: { 'Cache-Control': 'no-store' } });
}
