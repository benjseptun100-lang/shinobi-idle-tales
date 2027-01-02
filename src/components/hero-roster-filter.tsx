import { useMemo, useState } from 'react';
import { Filter, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ninjaPortraits } from '@/src/components/ninja-portrait';
import { getTranscendenceBonuses, type Ninja } from '@/src/lib/game';

const ELEMENTS = ['all', 'Feu', 'Foudre', 'Terre', 'Vent', 'Taijutsu'] as const;
const RARITIES = ['all', 'R', 'SR', 'SSR', 'UR'] as const;
const RARITY_RANK: Record<string, number> = { R: 1, SR: 2, SSR: 3, UR: 4 };

export type HeroSortKey = 'level-desc' | 'level-asc' | 'power-desc' | 'rarity-desc';

export function HeroRosterFilter({
  ninjas,
  onSelectNinja,
}: {
  ninjas: Ninja[];
  onSelectNinja: (id: number) => void;
}) {
  const [element, setElement] = useState<(typeof ELEMENTS)[number]>('all');
  const [rarity, setRarity] = useState<(typeof RARITIES)[number]>('all');
  const [sortBy, setSortBy] = useState<HeroSortKey>('level-desc');

  const filtered = useMemo(() => {
    let list = ninjas;
    if (element !== 'all') list = list.filter((n) => n.element === element);
    if (rarity !== 'all') list = list.filter((n) => n.rarity === rarity);

    return [...list].sort((a, b) => {
      if (sortBy === 'level-desc') return b.level - a.level || b.power - a.power;
      if (sortBy === 'level-asc') return a.level - b.level || a.power - b.power;
      if (sortBy === 'rarity-desc') {
        return (
          (RARITY_RANK[b.rarity] ?? 0) - (RARITY_RANK[a.rarity] ?? 0) ||
          b.level - a.level
        );
      }
      const pa = Math.round(a.power * (1 + getTranscendenceBonuses(a).powerPct / 100));
      const pb = Math.round(b.power * (1 + getTranscendenceBonuses(b).powerPct / 100));
      return pb - pa;
    });
  }, [ninjas, element, rarity, sortBy]);

  const hasFilters = element !== 'all' || rarity !== 'all' || sortBy !== 'level-desc';

  return (
    <section className="hero-roster-filter" aria-label="Filtres et tri rapides des shinobis">
      <div className="hrf-head">
        <div>
          <span className="hrf-kicker">
            <Filter size={12} />
            Aperçu rapide du clan
          </span>
          <h3>Shinobis par élément, rareté &amp; niveau</h3>
        </div>
        <div className="hrf-head-right">
          <span className="hrf-count">
            {filtered.length}/{ninjas.length}
          </span>
          {hasFilters && (
            <button
              type="button"
              className="hrf-reset"
              onClick={() => {
                setElement('all');
                setRarity('all');
                setSortBy('level-desc');
              }}
            >
              <RotateCcw size={11} />
              Réinit.
            </button>
          )}
        </div>
      </div>

      <div className="hrf-controls">
        <div className="hrf-chips" role="group" aria-label="Filtrer par élément">
          {ELEMENTS.map((el) => (
            <button
              key={el}
              type="button"
              className={`hrf-chip ${element === el ? 'is-active' : ''}`}
              onClick={() => setElement(el)}
            >
              {el === 'all' ? 'Tous élém.' : el}
            </button>
          ))}
        </div>

        <div className="hrf-subrow">
          <div className="hrf-chips" role="group" aria-label="Filtrer par rareté">
            {RARITIES.map((rar) => (
              <button
                key={rar}
                type="button"
                className={`hrf-chip rarity-${rar.toLowerCase()} ${rarity === rar ? 'is-active' : ''}`}
                onClick={() => setRarity(rar)}
              >
                {rar === 'all' ? 'Toutes raretés' : rar}
              </button>
            ))}
          </div>

          <label className="hrf-sort">
            <SlidersHorizontal size={12} aria-hidden="true" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as HeroSortKey)}
              aria-label="Trier les shinobis"
            >
              <option value="level-desc">Niveau ↓</option>
              <option value="level-asc">Niveau ↑</option>
              <option value="power-desc">Puissance ↓</option>
              <option value="rarity-desc">Rareté ↓</option>
            </select>
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="hrf-empty">Aucun shinobi ne correspond à ces filtres.</p>
      ) : (
        <div className="hrf-strip">
          {filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`hrf-mini-card rarity-${n.rarity.toLowerCase()}`}
              onClick={() => onSelectNinja(n.id)}
            >
              <img src={ninjaPortraits[n.portrait]} alt="" />
              <div className="hrf-mini-info">
                <strong>{n.name}</strong>
                <small>
                  <span className={`hrf-rar r-${n.rarity.toLowerCase()}`}>{n.rarity}</span>
                  <span>{n.element}</span>
                  <span>Niv. {n.level}</span>
                </small>
              </div>
              <em className="hrf-mini-pwr">{n.power.toLocaleString('fr-FR')}</em>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
