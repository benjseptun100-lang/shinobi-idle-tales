import { streamResponse, GatewayError } from '@lovable.dev/ai-gateway';
import type { Json } from '@/integrations/supabase/types';

const reasons: Record<string, string> = { 'Implausible progress': 'gains trop rapides depuis la sauvegarde précédente', 'Implausible save': 'première sauvegarde déjà trop avancée', 'Invalid ninja': 'ninja au niveau ou à la puissance impossible', 'Invalid save': 'sauvegarde mal formée' };

async function summarize(reason: string, details: Json): Promise<string> {
  const stream = await streamResponse({
    model: 'openai/gpt-6.1-sol',
    instructions: 'Tu aides l’administrateur d’un jeu idle ninja. Résume en UNE phrase courte en français pourquoi cette sauvegarde a été refusée, en citant les chiffres clés (ex. « +50 000 ryō en 10 secondes »). Pas d’introduction.',
    input: `Raison technique : ${reason} (${reasons[reason] ?? 'inconnue'}). Données : ${JSON.stringify(details)}`,
  });
  let text = '';
  for await (const event of stream) if (event.type === 'response.output_text.delta') text += event.delta;
  return text.trim();
}

export async function summarizeRefusals(rows: { id: string; reason: string; details: Json }[]) {
  const out = new Map<string, string>();
  if (!rows.length) return out;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  for (const row of rows) {
    try {
      const summary = await summarize(row.reason, row.details);
      if (!summary) continue;
      out.set(row.id, summary);
      await supabaseAdmin.from('refused_saves').update({ ai_summary: summary }).eq('id', row.id);
    } catch (error) {
      console.error('refusal summary failed', error instanceof GatewayError ? error.code : error);
      break;
    }
  }
  return out;
}
