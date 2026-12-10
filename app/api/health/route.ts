import { getPricing } from '@/lib/db';

/** برای HEALTHCHECK داکر: سرور بالاست و دیتابیس باز می‌شود. */
export async function GET() {
  try {
    await getPricing();
  } catch (error) {
    console.error('health', error);
    return new Response('database', { status: 503 });
  }
  return new Response('ok', { headers: { 'Cache-Control': 'no-store' } });
}
