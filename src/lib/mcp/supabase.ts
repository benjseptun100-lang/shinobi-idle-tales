import { createClient } from '@supabase/supabase-js';
import type { ToolContext } from '@lovable.dev/mcp-js';
import type { Database } from '@/integrations/supabase/types';

const supabaseProjectUrl = () => { const v = process.env['SUPABASE_URL']; if (!v) throw new Error('Backend not configured'); return v; };
const supabasePublishableKey = () => { const v = process.env['SUPABASE_PUBLISHABLE_KEY']; if (!v) throw new Error('Backend not configured'); return v; };

export function supabaseForUser(ctx: ToolContext) {
  const token = ctx.getToken();
  if (!token) throw new Error('supabaseForUser requires a verified OAuth token');
  return createClient<Database>(supabaseProjectUrl(), supabasePublishableKey(), {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
