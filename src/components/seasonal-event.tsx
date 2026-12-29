import { Check, Sparkles, Trophy } from 'lucide-react';
import type { GameState } from '@/lib/game';

interface SeasonalEventProps {
  state: GameState;
}

const EVENT_TIERS = [
  { id: 'spring-1', title: 'Éveil printanier', desc: 'Remporter 20 combats en exploration', progress: (s: GameState) => Math.min(20, s.wins), target: 20, reward: '+1 000 Ryō & +100 Chakra' },
  { id: 'spring-2', title: 'Artisanat des fleurs', desc: 'Forger ou posséder un parchemin rare', progress: (s: GameState) => (s.items?.rareScroll ?? 0) > 0 ? 1 : 0, target: 1, reward: '+50 Gemmes' },
  { id: 'spring-3', title: 'Maîtrise du dojo', desc: 'Remporter 10 victoires aux mini-jeux', progress: (s: GameState) => Math.min(10, s.rpg.gamesWon), target: 10, reward: '+100 Gemmes & +2 Médailles' },
  { id: 'spring-4', title: 'Bannière de Konoha', desc: 'Rallier 8 shinobis au Codex', progress: (s: GameState) => Math.min(8, s.ninjas.length), target: 8, reward: '+250 Gemmes' },
];

export function SeasonalEvent({ state }: SeasonalEventProps) {
  const completedCount = EVENT_TIERS.filter(t => t.progress(state) >= t.target).length;

  return (
    <section className="grid gap-3.5 rounded-xl border border-primary/30 bg-card/90 p-4 mt-4" aria-label="Événement saisonnier">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Événement Spécial
          </span>
          <h2 className="text-base font-bold">Fête des Cerisiers de Konoha</h2>
          <p className="text-xs text-muted-foreground">Accomplissez les défis printaniers pour remporter des trésors de clan</p>
        </div>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
          <Trophy className="w-3.5 h-3.5" /> {completedCount}/4 Réussis
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {EVENT_TIERS.map(tier => {
          const prog = tier.progress(state);
          const done = prog >= tier.target;
          return (
            <div
              key={tier.id}
              className={`flex items-start justify-between p-3 rounded-lg border text-xs transition-colors ${
                done ? 'border-primary/40 bg-primary/5' : 'border-border bg-background'
              }`}
            >
              <div>
                <strong className="block text-xs font-semibold">{tier.title}</strong>
                <p className="text-[11px] text-muted-foreground mt-0.5">{tier.desc}</p>
                <span className="inline-block mt-1.5 text-[10px] font-semibold text-primary">
                  {tier.reward}
                </span>
              </div>
              <div className="text-right shrink-0 ml-2">
                {done ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/20 text-[10px] font-bold text-primary">
                    <Check className="w-3 h-3" /> Validé
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {prog}/{tier.target}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
