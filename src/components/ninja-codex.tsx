import { ninjaCatalog, type Ninja } from '@/lib/game';
import { NinjaPortrait } from './ninja-portrait';
import { Shield, Sparkles, Check, Lock } from 'lucide-react';

interface NinjaCodexProps {
  ownedNinjas: Ninja[];
}

const MILESTONES = [
  { count: 4, bonus: '+5% Dégâts d’équipe', desc: 'Genin rassemblés' },
  { count: 8, bonus: '+10% Récupération Chakra', desc: 'Section d’élite' },
  { count: 12, bonus: '+15% Butin idle', desc: 'Puissance de Konoha' },
  { count: 16, bonus: '+25% Dégâts ultimes', desc: 'Légendes immortelles' },
];

export function NinjaCodex({ ownedNinjas }: NinjaCodexProps) {
  const ownedMap = new Map(ownedNinjas.map(n => [n.id, n]));
  const ownedCount = ownedNinjas.length;

  return (
    <section className="grid gap-4 rounded-xl border border-border bg-card p-4" aria-label="Codex Shinobi">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="text-primary w-5 h-5" />
            Codex de Konoha
          </h2>
          <p className="text-xs text-muted-foreground">
            {ownedCount}/16 ninjas ralliés à votre bannière
          </p>
        </div>
        <div className="text-xs font-semibold px-2 py-1 rounded bg-primary/10 text-primary border border-primary/20">
          Palier {MILESTONES.filter(m => ownedCount >= m.count).length} / 4
        </div>
      </div>

      {/* Paliers de collection */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {MILESTONES.map(m => {
          const unlocked = ownedCount >= m.count;
          return (
            <div
              key={m.count}
              className={`p-2.5 rounded-lg border text-center transition-colors ${
                unlocked
                  ? 'border-primary/40 bg-primary/5 text-foreground'
                  : 'border-border/60 bg-muted/20 opacity-60'
              }`}
            >
              <div className="flex items-center justify-center gap-1 text-xs font-bold">
                {unlocked ? <Check className="w-3.5 h-3.5 text-primary" /> : <Lock className="w-3.5 h-3.5" />}
                {m.count} ninjas
              </div>
              <div className="text-[11px] font-medium text-primary mt-0.5">{m.bonus}</div>
              <div className="text-[10px] text-muted-foreground">{m.desc}</div>
            </div>
          );
        })}
      </div>

      {/* Grille des 16 ninjas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-2">
        {ninjaCatalog.map(ninja => {
          const owned = ownedMap.get(ninja.id);
          return (
            <div
              key={ninja.id}
              className={`flex items-center gap-2 p-2 rounded-lg border ${
                owned
                  ? 'border-border bg-background'
                  : 'border-border/40 bg-muted/10 opacity-40 grayscale'
              }`}
            >
              <div className="w-10 h-10 shrink-0">
                <NinjaPortrait index={ninja.portrait} alt={ninja.name} />
              </div>
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-semibold truncate">{ninja.name}</div>
                <div className="text-[10px] text-muted-foreground">{ninja.element} · {ninja.rarity}</div>
                {owned ? (
                  <div className="text-[10px] text-primary font-medium">Niv. {owned.level}</div>
                ) : (
                  <div className="text-[10px] text-muted-foreground italic">Non rallié</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
