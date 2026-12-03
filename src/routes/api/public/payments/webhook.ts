import { createFileRoute } from '@tanstack/react-router';
import { paymentEnv, verifyPayment } from '@/lib/payments.server';
import { paymentEventSchema } from '@/lib/payment-rules';
import type { Json } from '@/integrations/supabase/types';
export const Route = createFileRoute('/api/public/payments/webhook')({ server:{handlers:{POST:async ({request})=>{
 try {
  const env = paymentEnv(new URL(request.url).searchParams.get('env'));
  const event = paymentEventSchema.parse(await verifyPayment(request,env));
  if (!['subscription.created','subscription.updated','subscription.canceled','transaction.completed','transaction.payment_failed','transaction.canceled'].includes(event.event_type)) return Response.json({received:true});
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.rpc('apply_payment_event', { e: event as Json, check_env: env });
  if(error) { console.error('Payment event persistence failed', { eventId: event.event_id, code: error.code }); return new Response('Save failed',{status:500}); }
  return Response.json({received:true});
 } catch { return new Response('Invalid webhook',{status:400}); }
}}} });
