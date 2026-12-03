import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { ActivitySample } from '@/lib/database-monitoring';

export type RefusedSave = { id: string; user_id: string; reason: string; ai_summary: string | null; created_at: string };

export const isAdmin = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  return data === true;
});

export const listDatabaseActivity = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<ActivitySample[]> => {
  const { data: admin, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (roleError || admin !== true) throw new Error('Accès réservé aux administrateurs.');
  const { data, error } = await context.supabase.from('database_activity_samples').select('*').order('captured_at', { ascending: false }).limit(31);
  if (error) throw new Error('Impossible de charger le suivi de la base.');
  return data ?? [];
});

export const listRefusedSaves = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<RefusedSave[]> => {
  const { data: admin } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (admin !== true) throw new Error('Accès réservé aux administrateurs.');
  const { data, error } = await context.supabase.from('refused_saves').select('id,user_id,reason,details,ai_summary,created_at').order('created_at', { ascending: false }).limit(50);
  if (error) throw new Error('Impossible de charger les refus.');
  const { summarizeRefusals } = await import('@/lib/refusals.server');
  const summaries = await summarizeRefusals(data.filter(r => !r.ai_summary).slice(0, 10));
  return data.map(r => ({ id: r.id, user_id: r.user_id, reason: r.reason, created_at: r.created_at, ai_summary: r.ai_summary ?? summaries.get(r.id) ?? null }));
});
