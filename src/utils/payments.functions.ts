import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { paymentEnv, paymentFetch } from '@/lib/payments.server';
import { VIP_PRICE_ID, vipPriceSchema, subscriptionActive } from '@/lib/payment-rules';
const input = z.object({ environment: z.enum(['sandbox', 'live']) });
export const resolveVipPrice = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input).handler(async ({ data, context }) => {
 const { data: subscriptions, error } = await context.supabase.from('subscriptions').select('status,current_period_end').eq('user_id', context.userId).eq('environment', data.environment);
 if (error) throw new Error('Vérification de l’abonnement indisponible.');
 if (subscriptions?.some(sub => subscriptionActive(sub))) throw new Error('Vous avez déjà un abonnement VIP. Utilisez sa gestion.');
 const response = await paymentFetch(data.environment, `/prices?external_id=${VIP_PRICE_ID}`);
 if (!response.ok) throw new Error('Le tarif VIP est indisponible.');
 const result = z.object({ data: z.array(vipPriceSchema).length(1) }).safeParse(await response.json());
 if (!result.success) throw new Error('Le tarif ne correspond pas à l’offre VIP annoncée.');
 const price = result.data.data[0];
 if (!price) throw new Error('Tarif introuvable'); return { priceId: price.id, userId: context.userId };
});
export const customerPortal = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input).handler(async ({ data, context }) => {
 const { data: sub, error } = await context.supabase.from('subscriptions').select('paddle_customer_id,paddle_subscription_id,environment').eq('user_id',context.userId).eq('environment',data.environment).order('created_at',{ ascending:false }).limit(1).maybeSingle();
 if (error || !sub) throw new Error('Aucun abonnement trouvé.');
 const response = await paymentFetch(paymentEnv(sub.environment), `/customers/${encodeURIComponent(sub.paddle_customer_id)}/portal-sessions`, { method:'POST',body:JSON.stringify({ subscription_ids:[sub.paddle_subscription_id] }) });
 if (!response.ok) throw new Error('Gestion de l’abonnement indisponible.');
 const result = await response.json() as { data?: { urls?: { general?: { overview?: string } } } }; const url = result.data?.urls?.general?.overview;
 if (!url) throw new Error('Portail indisponible.'); return url;
});
export const getVipAccount = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input).handler(async ({ data, context }) => {
 const db = context.supabase;
 const [subs, wallet, items, listings, claims, paid] = await Promise.all([
  db.from('subscriptions').select('*').eq('user_id', context.userId).eq('environment', data.environment).order('created_at', { ascending: false }),
  db.from('market_wallets').select('balance').eq('user_id', context.userId).eq('environment', data.environment).maybeSingle(),
  db.from('market_items').select('*').eq('owner_id', context.userId).eq('environment', data.environment),
  db.from('market_listings').select('*').eq('environment', data.environment).order('created_at', { ascending: false }).limit(100),
  db.from('vip_reward_claims').select('*').eq('user_id', context.userId).eq('environment', data.environment),
  db.from('vip_payments').select('*').eq('user_id', context.userId).eq('environment', data.environment).order('period_start', { ascending: false }),
 ]);
 if ([subs, wallet, items, listings, claims, paid].some(result => result.error)) throw new Error('Compte VIP indisponible.');
 const subscription = subs.data?.find(sub => subscriptionActive(sub)) ?? subs.data?.[0] ?? null;
 const payment = paid.data?.find(p => p.status === 'completed' && p.subscription_id === subscription?.paddle_subscription_id && p.period_start === subscription?.current_period_start);
 return { subscription, balance: wallet.data?.balance ?? null, items: items.data ?? [], listings: listings.data ?? [],
  canClaim: Boolean(subscriptionActive(subscription) && payment && !claims.data?.some(c => c.subscription_id === payment.subscription_id && c.period_start === payment.period_start)),
  paid: Boolean(payment),
 };
});
