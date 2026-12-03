import { z } from 'zod';

export const VIP_PRICE_ID = 'shinobi_vip_monthly';
export const VIP_PRODUCT_ID = 'shinobi_vip';
export const VIP_PRICE_CENTS = 699;
export const paymentEnvironmentSchema = z.enum(['sandbox', 'live']);
export type PaymentEnvironment = z.infer<typeof paymentEnvironmentSchema>;
export const vipPriceSchema = z.object({
  id: z.string().startsWith('pri_'), status: z.literal('active'),
  import_meta: z.object({ external_id: z.literal(VIP_PRICE_ID) }),
  billing_cycle: z.object({ interval: z.literal('month'), frequency: z.literal(1) }),
  unit_price: z.object({ amount: z.literal('699'), currency_code: z.literal('EUR') }),
  quantity: z.object({ minimum: z.literal(1), maximum: z.literal(1) }),
});
export const paymentEventSchema = z.object({
  event_id: z.string().min(1), event_type: z.string(), occurred_at: z.string().datetime(),
  data: z.object({ id: z.string().min(1) }).passthrough(),
}).passthrough();
export function subscriptionActive(sub: { status: string; current_period_end: string | null } | null, now = Date.now()) {
  if (!sub) return false;
  const future = sub.current_period_end !== null && Date.parse(sub.current_period_end) > now;
  return ['active', 'trialing', 'past_due', 'canceled'].includes(sub.status) && future;
}
export function safeReturnPath(value: string | undefined) {
  return value?.startsWith('/') && !value.startsWith('//') && !value.includes('\\') ? value : '/';
}