import { useMemo } from 'react';
import { Check, Heart, Lock, Sparkles } from 'lucide-react';
import type { Ninja } from '@/src/lib/game';
import { evaluateDuoBonds } from '@/src/lib/bonds';
import { ninjaPortraits } from './ninja-portrait';

export function BondsPanel({
  allNinjas,
  activeTeam,
}: {
  allNinjas: Ninja[];
  activeTeam: Ninja[];
}) {
  const info = useMemo(
    () => evaluateDuoBonds(allNinjas, activeTeam),
    [allNinjas, activeTeam]
  );

  return (
    <section className="bonds-panel" aria-label="Liens et affinités entre duos">
      <div className="bonds-head">
        <div>
          <span className="eyebrow">
            <Heart size={12} /> Affinités d’escouade
          </span>
          <h2>Liens de Duos</h2>
          <small>
            Alignez deux shinobis liés dans votre équipe active pour déclencher leurs bonus passifs.
          </small>
        </div>
        <div className="bonds-summary-chip">
          <Sparkles size={13} />
          <span>
            {info.activeCount} actif{info.activeCount > 1 ? 's' : ''} · +{info.totalPowerPct} % puiss.
          </span>
        </div>
      </div>

      <div className="bonds-grid">
        {info.statuses.map(({ bond, owned, active }) => (
          <article
            key={bond.id}
            className={`bond-card ${active ? 'is-active' : owned ? 'is-owned' : 'is-locked'}`}
          >
            <div className="bond-top">
              <div className="bond-portraits" aria-hidden="true">
                <img src={ninjaPortraits[bond.portraits[0]]} alt="" />
                <span className="bond-kanji">{bond.kanji}</span>
                <img src={ninjaPortraits[bond.portraits[1]]} alt="" />
              </div>
              <div className="bond-status">
                {active ? (
                  <span className="bond-flag is-active">
                    <Check size={11} /> Actif
                  </span>
                ) : owned ? (
                  <span className="bond-flag is-owned">Prêt</span>
                ) : (
                  <span className="bond-flag is-locked">
                    <Lock size={11} /> Verrouillé
                  </span>
                )}
              </div>
            </div>
            <strong>{bond.name}</strong>
            <small className="bond-pair">{bond.pairLabel} · {bond.bonusSummary}</small>
            <p className="bond-lore">« {bond.lore} »</p>
          </article>
        ))}
      </div>
    </section>
  );
}
