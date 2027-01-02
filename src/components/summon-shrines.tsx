import { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Gem, History, Sparkles } from 'lucide-react';
import shrineCrimsonGate from '@/src/assets/images/shrine_crimson_gate_1798252152446.jpg';
import shrineJadeTemple from '@/src/assets/images/shrine_jade_temple_1798252153116.jpg';
import shrineAzureStorm from '@/src/assets/images/shrine_azure_storm_1798252152200.jpg';
import shrineLegendGateAsset from "@/src/assets/images/shrine_legend_gate_1798918914124.jpg.asset.json";
const shrineLegendGate = shrineLegendGateAsset.url;
import { Button } from '@/src/components/ui/button';
import { MULTI_SUMMON_COST, MULTI_SUMMON_COUNT, PITY_THRESHOLD, ninjaCatalog, summonPools, type SummonPoolId } from '@/src/lib/game';
import { formatRelativeSummonTime, type SummonHistoryEntry } from '@/src/lib/summon-history';
import { ninjaPortraits } from './ninja-portrait';
import { ShrineChakraCanvas, type ShrineChakraCanvasHandle } from './shrine-chakra-canvas';

const SHRINE_BACKDROPS: Record<SummonPoolId, string> = {
  leaf: shrineCrimsonGate,
  sand: shrineJadeTemple,
  shadow: shrineAzureStorm,
  legend: shrineLegendGate,
};

const SHRINE_KANJI: Record<SummonPoolId, string> = {
  leaf: '炎',
  sand: '風',
  shadow: '雷',
  legend: '極',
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
  const [ratesPool, setRatesPool] = useState<SummonPoolId | null>(null);
  const [hoveredPool, setHoveredPool] = useState<SummonPoolId | null>(null);
  const [burstFlash, setBurstFlash] = useState<{ pool: SummonPoolId; key: number } | null>(null);
  const fxRefs = useRef<Partial<Record<SummonPoolId, ShrineChakraCanvasHandle | null>>>({});
  const pityPct = Math.min(100, (pity / PITY_THRESHOLD) * 100);
  const pityHigh = pityPct >= 75;

  const triggerPull = (pool: SummonPoolId, multi: boolean) => {
    fxRefs.current[pool]?.burst(multi ? 1.85 : 1.05);
    setBurstFlash({ pool, key: Date.now() });
    if (multi) onSummonTen(pool);
    else onSummon(pool);
  };

  return (
    <>
      <div className="summon-shrines stagger-grid">
        {summonPools.map((pool) => {
          const isHovered = hoveredPool === pool.id;
          const showBurst = burstFlash?.pool === pool.id;
          const featuredNinja = ninjaCatalog.find((n) => n.portrait === pool.featured);
          const featuredRarity = featuredNinja?.rarity ?? 'SSR';
          const urCount = pool.portraits.filter(
            (id) => ninjaCatalog.find((n) => n.portrait === id)?.rarity === 'UR'
          ).length;
          const ssrCount = pool.portraits.filter(
            (id) => ninjaCatalog.find((n) => n.portrait === id)?.rarity === 'SSR'
          ).length;
          const srCount = Math.max(0, pool.portraits.length - urCount - ssrCount);
          const urPct = Math.round((urCount / pool.portraits.length) * 100);
          const ssrPct = Math.round((ssrCount / pool.portraits.length) * 100);
          const srPct = Math.round((srCount / pool.portraits.length) * 100);
          const showRates = ratesPool === pool.id;
          return (
            <section
              className={`summon-shrine shrine-${pool.id} ${isHovered ? 'is-energized' : ''} ${pityHigh ? 'is-pity-high' : ''} ${featuredRarity === 'UR' ? 'has-ur-featured' : ''}`}
              key={pool.id}
              onMouseEnter={() => setHoveredPool(pool.id)}
              onMouseLeave={() => setHoveredPool((cur) => (cur === pool.id ? null : cur))}
              onFocus={() => setHoveredPool(pool.id)}
              onBlur={() => setHoveredPool((cur) => (cur === pool.id ? null : cur))}
            >
              <div className="shrine-visual-stage">
                <img
                  className="shrine-backdrop"
                  src={SHRINE_BACKDROPS[pool.id]}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                />
                <div className="shrine-light-veil" aria-hidden="true" />
                <div className="shrine-energy-sweep" aria-hidden="true" />
                <ShrineChakraCanvas
                  ref={(handle) => {
                    fxRefs.current[pool.id] = handle;
                  }}
                  pool={pool.id}
                  hovered={isHovered}
                />
                {showBurst && (
                  <div
                    key={`shrine-burst-${burstFlash.key}`}
                    className="shrine-burst-flash"
                    aria-hidden="true"
                  />
                )}
                <span className="shrine-seal-ring" aria-hidden="true" />
                <em className="shrine-seal-kanji" aria-hidden="true">
                  {SHRINE_KANJI[pool.id]}
                </em>
                <div className="shrine-stage-info">
                  <span className="eyebrow">
                    Parchemin sacré · {pool.portraits.length} shinobis
                  </span>
                  <h2>{pool.name}</h2>
                  <p>{pool.subtitle}</p>
                  {featuredNinja && (
                    <span className={`shrine-featured-tag rarity-${featuredRarity.toLowerCase()}`}>
                      Vedette · {featuredNinja.name} ({featuredRarity})
                    </span>
                  )}
                </div>
                <div className={`shrine-featured-frame rarity-${featuredRarity.toLowerCase()}`}>
                  <img
                    className="shrine-featured-img"
                    src={ninjaPortraits[pool.featured]}
                    alt={featuredNinja?.name ?? pool.name}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className={`shrine-featured-badge rarity-${featuredRarity.toLowerCase()}`}>
                    {featuredRarity}
                  </span>
                </div>
              </div>

              <div className="shrine-content">
                <div className="shrine-odds-row" aria-label="Taux indicatifs par rareté">
                  {urPct > 0 && <span className="odds-ur">UR {urPct}%</span>}
                  {ssrPct > 0 && <span className="odds-ssr">SSR {ssrPct}%</span>}
                  {srPct > 0 && <span className="odds-sr">SR {srPct}%</span>}
                  <button
                    type="button"
                    className="shrine-rates-toggle"
                    aria-expanded={showRates}
                    onClick={() => setRatesPool((cur) => (cur === pool.id ? null : pool.id))}
                  >
                    {showRates ? 'Masquer taux' : 'Détails taux'}
                  </button>
                </div>
                {showRates && (
                  <div className="shrine-rates-drawer">
                    <div>
                      <span>Chaque shinobi du sanctuaire</span>
                      <strong>
                        {(100 / pool.portraits.length).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %
                      </strong>
                    </div>
                    <div>
                      <span>Pitié garantie ({PITY_THRESHOLD} tirages)</span>
                      <strong>
                        {featuredNinja?.name ?? 'Vedette'} ({Math.max(0, PITY_THRESHOLD - pity)} restants)
                      </strong>
                    </div>
                    <div>
                      <span>Composition</span>
                      <strong>
                        {urCount} UR · {ssrCount} SSR · {srCount} SR
                      </strong>
                    </div>
                  </div>
                )}
                <div className="summon-candidates">
                  {pool.portraits.map((id) => {
                    const cand = ninjaCatalog.find((n) => n.portrait === id);
                    const isUr = cand?.rarity === 'UR';
                    const isFeat = id === pool.featured;
                    return (
                      <img
                        key={id}
                        src={ninjaPortraits[id]}
                        alt={cand?.name}
                        title={cand ? `${cand.name} (${cand.rarity})` : undefined}
                        className={[isUr ? 'is-ur-cand' : '', isFeat ? 'is-feat-cand' : ''].filter(Boolean).join(' ') || undefined}
                        loading="lazy"
                        decoding="async"
                      />
                    );
                  })}
                </div>
                <div className="shrine-cta-row">
                  <Button
                    className="shrine-cta"
                    variant="secondary"
                    disabled={gems < 150}
                    onClick={() => triggerPull(pool.id, false)}
                  >
                    <Sparkles />
                    ×1 · 150 <Gem />
                  </Button>
                  <Button
                    className="shrine-cta is-multi"
                    disabled={gems < MULTI_SUMMON_COST}
                    onClick={() => triggerPull(pool.id, true)}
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
          );
        })}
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