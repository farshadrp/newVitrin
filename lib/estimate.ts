import type { PlanId, Pricing } from '@/content/pricing';

export type Selection = Record<string, number>;
const number = new Intl.NumberFormat('fa-IR');
export const fa = (value: number) => number.format(value);
export const million = (value: number) => `${fa(value)} میلیون تومان`;

/** هم در مرورگر و هم هنگام ثبت روی سرور همین حساب می‌شود. */
export function estimate(pricing: Pricing, planId: PlanId, selection: Selection) {
  const plan = pricing.plans.find(item => item.id === planId) ?? pricing.plans[0];
  const lines = pricing.features
    .filter(feature => feature.plan === plan?.id && !feature.included && (Number(selection[feature.id]) || 0) > 0)
    .map(feature => {
      const count = Math.min(feature.max, Math.max(1, Math.floor(Number(selection[feature.id]))));
      return { id: feature.id, title: feature.title, count, price: feature.price === null ? null : feature.price * count };
    });
  const total = plan?.price == null ? null : plan.price + lines.reduce((sum, line) => sum + (line.price ?? 0), 0);
  return { plan, lines, total, hasUnpriced: lines.some(line => line.price === null) };
}
