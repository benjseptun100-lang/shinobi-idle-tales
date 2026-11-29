import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { paymentEnv, verifyPayment } from '@/lib/payments.server';
const eventSchema = z.object({ event_type:z.string(), occurred_at:z.string().datetime(), data:z.object({ id:z.string(), customer_id:z.string().optional(), status:z.string().optional(), custom_data:z.object({userId:z.string().uuid()}).passthrough().nullish(), current_billing_period:z.object({starts_at:z.string(),ends_at:z.string()}).nullish(), scheduled_change:z.object({action:z.string()}).nullish(), items:z.array(z.object({price:z.object({import_meta:z.object({external_id:z.string()}).nullish()}),product:z.object({import_meta:z.object({external_id:z.string()}).nullish()}).optional()})).optional() }).passthrough() });
export const Route = createFileRoute('/api/public/payments/webhook')({ server:{handlers:{POST:async ({request})=>{
 try {
  const env = paymentEnv(new URL(request.url).searchParams.get('env'));
  const event = eventSchema.parse(await verifyPayment(request,env));
  if (!['subscription.created','subscription.updated','subscription.canceled'].includes(event.event_type)) return Response.json({received:true});
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const d=event.data;
  const {data:existing,error:readError} = await supabaseAdmin.from('subscriptions').select('event_at,user_id,product_id,price_id,paddle_customer_id,current_period_start,current_period_end').eq('paddle_subscription_id',d.id).eq('environment',env).maybeSingle();
  if(readError) return new Response('Read failed',{status:500});
  if(existing && Date.parse(existing.event_at)>=Date.parse(event.occurred_at)) return Response.json({received:true});
  const item=d.items?.[0]; const userId=existing?.user_id ?? d.custom_data?.userId;
  const product=item?.product?.import_meta?.external_id ?? existing?.product_id;
  const price=item?.price.import_meta?.external_id ?? existing?.price_id;
  const customer=d.customer_id ?? existing?.paddle_customer_id;
  if(!userId || product!=='shinobi_vip' || price!=='shinobi_vip_monthly' || !customer) return new Response('Subscription details missing',{status:422});
  const {error}=await supabaseAdmin.from('subscriptions').upsert({user_id:userId,paddle_subscription_id:d.id,paddle_customer_id:customer,product_id:product,price_id:price,status:event.event_type==='subscription.canceled'?'canceled':d.status??'active',current_period_start:d.current_billing_period?.starts_at??existing?.current_period_start??null,current_period_end:d.current_billing_period?.ends_at??existing?.current_period_end??null,cancel_at_period_end:d.scheduled_change?.action==='cancel',environment:env,event_at:event.occurred_at},{onConflict:'paddle_subscription_id'});
  if(error) return new Response('Save failed',{status:500});
  return Response.json({received:true});
 } catch { return new Response('Invalid webhook',{status:400}); }
}}} });
