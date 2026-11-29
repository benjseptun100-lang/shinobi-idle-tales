import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { paymentEnv, paymentFetch } from '@/lib/payments.server';
const input = z.object({ environment: z.enum(['sandbox', 'live']) });
export const resolveVipPrice = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input).handler(async ({ data }) => {
 const response = await paymentFetch(data.environment, '/prices?external_id=shinobi_vip_monthly');
 if (!response.ok) throw new Error('Le tarif VIP est indisponible.');
 const result = await response.json() as { data?: { id: string }[] }; const id = result.data?.[0]?.id;
 if (!id) throw new Error('Tarif introuvable'); return id;
});
export const customerPortal = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input).handler(async ({ data, context }) => {
 const { data: sub, error } = await context.supabase.from('subscriptions').select('paddle_customer_id,paddle_subscription_id,environment').eq('user_id',context.userId).eq('environment',data.environment).order('created_at',{ ascending:false }).limit(1).maybeSingle();
 if (error || !sub) throw new Error('Aucun abonnement trouvé.');
 const response = await paymentFetch(paymentEnv(sub.environment), `/customers/${encodeURIComponent(sub.paddle_customer_id)}/portal-sessions`, { method:'POST',body:JSON.stringify({ subscription_ids:[sub.paddle_subscription_id] }) });
 if (!response.ok) throw new Error('Gestion de l’abonnement indisponible.');
 const result = await response.json() as { data?: { urls?: { general?: { overview?: string } } } }; const url = result.data?.urls?.general?.overview;
 if (!url) throw new Error('Portail indisponible.'); return url;
});
