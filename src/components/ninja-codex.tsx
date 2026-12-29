import { ninjaCatalog, type Ninja } from '@/lib/game';
import { NinjaPortrait } from './ninja-portrait';
import { Sparkles, Check, Lock, Zap } from 'lucide-react';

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
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
          <Zap className="w-3.5 h-3.5" />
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
              className={`p-2.5 rounded-lg border text-xs flex flex-col justify-between gap-1 transition-colors ${
                unlocked
                  ? 'border-primary/40 bg-primary/5 text-foreground'
                  : 'border-border/60 bg-muted/20 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{m.count} Ninjas</span>
                {unlocked ? (
                  <Check className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                )}
              </div>
              <strong className={unlocked ? 'text-primary' : 'text-muted-foreground'}>
                {m.bonus}
              </strong>
              <span className="text-[10px] text-muted-foreground">{m.desc}</span>
            </div>
          );
        })}
      </div>

      <div>
        <h3 className="text-xs font-semibold text-muted-foreground mb-2">Galerie des 16 shinobis</h3>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {ninjaCatalog.map(catalogNinja => {
            const owned = ownedMap.get(catalogNinja.id);
            return (
              <div
                key={catalogNinja.id}
                className={`relative flex flex-col items-center p-1.5 rounded-lg border text-center transition-all ${
                  owned
                    ? 'border-border bg-background'
                    : 'border-dashed border-border/40 bg-muted/10 opacity-40 grayscale'
                }`}
              >
                <div className="w-10 h-10 overflow-hidden rounded">
                  <NinjaPortrait ninja={owned ?? catalogNinja} className="w-full h-full object-cover" />
                </div>
                <span className="text-[10px] font-medium truncate w-full mt-1">
                  {catalogNinja.name}
                </span>
                <span className="text-[9px] text-muted-foreground">{catalogNinja.rarity}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
