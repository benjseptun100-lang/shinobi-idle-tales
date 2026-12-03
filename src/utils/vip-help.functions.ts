import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { vipHistorySchema } from '@/lib/vip-help';

export const askVipHelp = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => vipHistorySchema.parse(input))
  .handler(async ({ data, context }) => {
    const { answerVipQuestion } = await import('@/lib/vip-help.server');
    return answerVipQuestion(context.userId, data.messages);
  });