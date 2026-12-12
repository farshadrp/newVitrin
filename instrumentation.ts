/** یک بار با بالا آمدن سرور: حلقه‌ی خواندن پیام‌های ربات بله (lib/hub/poller.ts). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return;
  if (!process.env.BALE_BOT_TOKEN) return;
  const { startPolling } = await import('./lib/hub/poller');
  startPolling(); // منتظرش نمی‌مانیم؛ سرور بی‌معطلی بالا می‌آید
}
