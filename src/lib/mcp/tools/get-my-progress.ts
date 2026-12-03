import { defineTool, ToolError } from '@lovable.dev/mcp-js';
import { supabaseForUser } from '../supabase';

const num = (v: unknown) => (typeof v === 'number' ? v : 0);

export default defineTool({
  name: 'get_my_progress',
  title: 'Ma progression',
  description: 'Read the signed-in player\'s saved Shinobi progress: resources, stage, level XP, stats, buildings and ninjas.',
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    const { data, error } = await supabaseForUser(ctx).from('game_progress').select('progress,saved_at').eq('user_id', ctx.getUserId()!).maybeSingle();
    if (error) throw new ToolError('Impossible de lire la sauvegarde.');
    if (!data) return { content: [{ type: 'text', text: 'Aucune sauvegarde en ligne pour ce compte.' }] };
    const p = data.progress as { state?: Record<string, unknown> } | null;
    const s = (p?.state ?? {}) as Record<string, any>;
    const rpg = (s['rpg'] ?? {}) as Record<string, any>;
    const ninjas = Array.isArray(s['ninjas']) ? s['ninjas'] : [];
    const summary = {
      savedAt: data.saved_at,
      gold: num(s['gold']), gems: num(s['gems']), chakra: num(s['chakra']), stage: num(s['stage']), wins: num(s['wins']),
      xp: num(rpg['xp']),
      stats: { strength: num(rpg['stats']?.strength), agility: num(rpg['stats']?.agility), spirit: num(rpg['stats']?.spirit) },
      buildings: { dojo: num(rpg['buildings']?.dojo), forge: num(rpg['buildings']?.forge), tower: num(rpg['buildings']?.tower) },
      ninjas: ninjas.slice(0, 50).map((n: any) => ({ name: String(n?.name ?? ''), level: num(n?.level), power: num(n?.power), rarity: String(n?.rarity ?? '') })),
    };
    return { content: [{ type: 'text', text: `Étape ${summary.stage}, ${summary.gold} ryō, ${summary.gems} gemmes, ${summary.ninjas.length} ninjas.` }], structuredContent: summary };
  },
});
