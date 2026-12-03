import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { createActionRuntime, executeGameAction, gameActionSchema, type ActionRuntime } from '@/lib/game-actions';
import { createGameState } from '@/lib/game';
import { parseSave } from '@/lib/game-save';
import type { Json } from '@/integrations/supabase/types';

export const gameAction = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ action: gameActionSchema, requestId: z.string().uuid(), environment: z.enum(['sandbox', 'live']) }).strict())
  .handler(async ({ data, context }) => {
    // Privileged commit only, after verified authentication; all reads use RLS.
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    for (let attempt = 0; attempt < 5; attempt++) {
      const [progress, clock, equipment] = await Promise.all([
        context.supabase.from('game_progress').select('progress').eq('user_id', context.userId).maybeSingle(),
        context.supabase.from('game_runtime').select('revision,runtime').eq('user_id', context.userId).maybeSingle(),
        context.supabase.rpc('market_equipment_power', { check_env: data.environment }),
      ]);
      if (progress.error || clock.error || equipment.error) throw new Error('Progression indisponible. Réessayez.');
      const saved = parseSave(progress.data?.progress);
      if (progress.data && !saved) throw new Error('Sauvegarde ancienne illisible. Aucun changement effectué.');
      const now = Date.now();
      const state = saved?.state ?? createGameState();
      const runtime = clock.data ? clock.data.runtime as unknown as ActionRuntime : createActionRuntime(now);
      if (runtime.requests.includes(data.requestId)) return { state, runtime, message: '', serverNow: now };
      const random = () => { const bytes = new Uint32Array(1); crypto.getRandomValues(bytes); return (bytes[0] ?? 0) / 4294967296; };
      const result = executeGameAction(state, runtime, data.action, now, random, equipment.data ?? 0);
      result.runtime.requests = [...runtime.requests, data.requestId].slice(-64);
      const { data: committed, error } = await supabaseAdmin.rpc('commit_game_action', {
        player: context.userId, expected_revision: clock.data?.revision ?? 0,
        expected_progress: progress.data?.progress ?? null,
        next_progress: { version: 1, savedAt: now, state: result.state } as unknown as Json,
        next_runtime: result.runtime as unknown as Json,
      });
      if (error) throw new Error('Action non enregistrée. Réessayez.');
      if (committed) return result;
    }
    throw new Error('Une autre action est en cours. Réessayez.');
  });