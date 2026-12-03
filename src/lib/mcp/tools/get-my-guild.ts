import { defineTool, ToolError } from '@lovable.dev/mcp-js';
import { supabaseForUser } from '../supabase';

export default defineTool({
  name: 'get_my_guild',
  title: 'Ma guilde',
  description: 'Show the guild the signed-in player belongs to, with its members and their contributions.',
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    const db = supabaseForUser(ctx);
    const { data: me, error } = await db.from('guild_members').select('guild_id').eq('user_id', ctx.getUserId()!).maybeSingle();
    if (error) throw new ToolError('Impossible de lire la guilde.');
    if (!me) return { content: [{ type: 'text', text: 'Ce joueur n’a pas de guilde.' }] };
    const [{ data: guild }, { data: members }] = await Promise.all([
      db.from('guilds').select('name,motto,emblem').eq('id', me.guild_id).maybeSingle(),
      db.from('guild_members').select('contribution,joined_at').eq('guild_id', me.guild_id).order('contribution', { ascending: false }),
    ]);
    const result = { name: guild?.name ?? '', motto: guild?.motto ?? '', emblem: guild?.emblem ?? '', members: (members ?? []).map(m => ({ contribution: m.contribution, joinedAt: m.joined_at })) };
    return { content: [{ type: 'text', text: `Guilde « ${result.name} » · ${result.members.length} membres.` }], structuredContent: result };
  },
});
