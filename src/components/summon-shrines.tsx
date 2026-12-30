import { useState } from 'react';
import { ChevronDown, ChevronUp, Gem, History, Sparkles } from 'lucide-react';
import shrineCrimsonGate from '@/src/assets/images/shrine_crimson_gate_1798252152446.jpg';
import shrineJadeTemple from '@/src/assets/images/shrine_jade_temple_1798252153116.jpg';
import shrineAzureStorm from '@/src/assets/images/shrine_azure_storm_1798252152200.jpg';
import { Button } from '@/src/components/ui/button';
import { MULTI_SUMMON_COST, MULTI_SUMMON_COUNT, PITY_THRESHOLD, ninjaCatalog, summonPools, type SummonPoolId } from '@/src/lib/game';
import { formatRelativeSummonTime, type SummonHistoryEntry } from '@/src/lib/summon-history';
import { ninjaPortraits } from './ninja-portrait';

const SHRINE_BACKDROPS: Record<SummonPoolId, string> = {
  leaf: shrineCrimsonGate,
  sand: shrineJadeTemple,
  shadow: shrineAzureStorm,
};

const SHRINE_KANJI: Record<SummonPoolId, string> = {
  leaf: '炎',
  sand: '風',
  shadow: '雷',
};

export function SummonShrines({
  gems,
  pity = 0,
  history = [],
  onSummon,
  onSummonTen,
}: {
  gems: number;
  pity?: number;
  history?: SummonHistoryEntry[];
  onSummon: (pool: SummonPoolId) => void;
  onSummonTen: (pool: SummonPoolId) => void;
}) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const pityPct = Math.min(100, (pity / PITY_THRESHOLD) * 100);
  return (
    <>
      <div className="summon-shrines stagger-grid">
        {summonPools.map((pool) => (
          <section className={`summon-shrine shrine-${pool.id}`} key={pool.id}>
            <img
              className="shrine-backdrop"
              src={SHRINE_BACKDROPS[pool.id]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
            <div className="shrine-light-veil" aria-hidden="true" />
            <img
              className="shrine-art"
              src={ninjaPortraits[pool.featured]}
              alt={ninjaCatalog.find((n) => n.portrait === pool.featured)?.name}
              loading="lazy"
              decoding="async"
            />
            <em className="shrine-seal-kanji" aria-hidden="true">
              {SHRINE_KANJI[pool.id]}
            </em>
            <div className="shrine-content">
              <span className="eyebrow">
                Parchemin sacré · {pool.portraits.length} shinobis
              </span>
              <h2>{pool.name}</h2>
              <p>{pool.subtitle}</p>
              <div className="summon-candidates">
                {pool.portraits.map((id) => (
                  <img
                    key={id}
                    src={ninjaPortraits[id]}
                    alt={ninjaCatalog.find((n) => n.portrait === id)?.name}
                    title={ninjaCatalog.find((n) => n.portrait === id)?.name}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
              <div className="shrine-cta-row">
                <Button
                  className="shrine-cta"
                  variant="secondary"
                  disabled={gems < 150}
                  onClick={() => onSummon(pool.id)}
                >
                  <Sparkles />
                  ×1 · 150 <Gem />
                </Button>
                <Button
                  className="shrine-cta is-multi"
                  disabled={gems < MULTI_SUMMON_COST}
                  onClick={() => onSummonTen(pool.id)}
                >
                  <Sparkles />
                  ×{MULTI_SUMMON_COUNT} · {MULTI_SUMMON_COST.toLocaleString('fr-FR')} <Gem />
                  <em className="shrine-discount-tag">-10 %</em>
                </Button>
              </div>
              <div className="shrine-pity">
                <div className="shrine-pity-track">
                  <i style={{ width: `${pityPct}%` }} />
                </div>
                <small>
                  Pitié {pity}/{PITY_THRESHOLD} ·{' '}
                  {(100 / pool.portraits.length).toLocaleString('fr-FR', {
                    maximumFractionDigits: 1,
                  })}{' '}
                  % par ninja
                </small>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Compact Recent Summon History */}
      <section className="summon-history-panel" aria-label="Historique des invocations">
        <button
          type="button"
          className="shist-toggle"
          aria-expanded={historyOpen}
          onClick={() => setHistoryOpen((v) => !v)}
        >
          <span>
            <History size={15} />
            <strong>Dernières invocations ({history.length})</strong>
          </span>
          {historyOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {historyOpen && (
          history.length === 0 ? (
            <p className="shist-empty">
              Vos tirages ×1 et ×10 apparaîtront ici pour suivre vos éveils et vos coups de chance.
            </p>
          ) : (
            <div className="shist-grid">
              {history.map((entry) => (
                <article key={entry.id} className={`shist-item rarity-${entry.rarity.toLowerCase()}`}>
                  <img src={ninjaPortraits[entry.portrait]} alt={entry.name} loading="lazy" />
                  <div className="shist-info">
                    <strong>{entry.name}</strong>
                    <small>
                      {entry.rarity} · {entry.isPity ? 'Pitié' : entry.isNew ? 'Nouveau' : `Éveil +${entry.newGrade ?? 1}`}
                    </small>
                  </div>
                  <span className="shist-time">{formatRelativeSummonTime(entry.at)}</span>
                </article>
              ))}
            </div>
          )
        )}
      </section>
    </>
  );
}