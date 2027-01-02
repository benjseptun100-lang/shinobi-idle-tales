import {
  BESTIARY_ENTRIES,
  computeBestiaryBonusPct,
  countUnlockedTiers,
  getBestiaryTotalKills,
  type BestiaryKills,
  type EnemyKind,
} from "@/src/lib/bestiary";
import enemyRenegadeArtAsset from "@/src/assets/images/enemy_renegade_1798824732900.jpg.asset.json";
const enemyRenegadeArt = enemyRenegadeArtAsset.url;
import enemyShadowArtAsset from "@/src/assets/images/enemy_shadow_1798824733757.jpg.asset.json";
const enemyShadowArt = enemyShadowArtAsset.url;
import enemyBossArtAsset from "@/src/assets/images/enemy_boss_1798824731282.jpg.asset.json";
const enemyBossArt = enemyBossArtAsset.url;
import enemyGoldenArtAsset from "@/src/assets/images/enemy_golden_1798824733427.jpg.asset.json";
const enemyGoldenArt = enemyGoldenArtAsset.url;
import bestiaryBannerAsset from "@/src/assets/images/bestiary_banner_1798919351970.jpg.asset.json";
const bestiaryBanner = bestiaryBannerAsset.url;

const ENEMY_PORTRAITS: Record<EnemyKind, string> = {
  renegade: enemyRenegadeArt,
  shadow: enemyShadowArt,
  boss: enemyBossArt,
  golden: enemyGoldenArt,
};

interface BestiaryPanelProps {
  kills: BestiaryKills;
}

export function BestiaryPanel({ kills }: BestiaryPanelProps) {
  const totalBonusPct = computeBestiaryBonusPct(kills);
  const totalKills = getBestiaryTotalKills(kills);
  const masteredCount = BESTIARY_ENTRIES.filter(
    (entry) => countUnlockedTiers(kills[entry.id] ?? 0, entry.milestones) === 3,
  ).length;

  return (
    <section className="bestiary-panel" aria-labelledby="bestiary-heading">
      <div className="bestiary-head">
        <div>
          <span className="section-kicker">ARCHIVES DU CLAN · 図鑑</span>
          <h3 id="bestiary-heading" className="bestiary-title">
            Bestiaire illustré
          </h3>
          <p className="bestiary-sub">
            Chaque ennemi vaincu alimente les archives et accorde un bonus passif permanent de puissance à l’escouade.
          </p>
        </div>
        <div className="bestiary-stats">
          <div className="bestiary-stat">
            <span>Vaincus</span>
            <strong>{totalKills}</strong>
          </div>
          <div className="bestiary-stat">
            <span>Maîtrisés</span>
            <strong>
              {masteredCount}/{BESTIARY_ENTRIES.length}
            </strong>
          </div>
          <div className="bestiary-stat is-accent">
            <span>Bonus actif</span>
            <strong>+{totalBonusPct}%</strong>
          </div>
        </div>
      </div>

      <div className="panel-art-banner is-crimson">
        <img src={bestiaryBanner} alt="Archives anciennes du bestiaire shinobi" loading="lazy" decoding="async" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Archives · 図鑑</span>
          <strong>Bonus permanents à chaque palier d’ennemi maîtrisé</strong>
        </div>
      </div>

      <div className="bestiary-grid">
        {BESTIARY_ENTRIES.map((entry) => {
          const count = kills[entry.id] ?? 0;
          const tiers = countUnlockedTiers(count, entry.milestones);
          const isMastered = tiers === 3;
          const nextMilestone = entry.milestones[tiers] ?? entry.milestones[2];
          const prevMilestone = tiers > 0 ? entry.milestones[tiers - 1] : 0;
          const span = Math.max(1, nextMilestone - prevMilestone);
          const pct = isMastered
            ? 100
            : Math.min(100, Math.max(0, Math.round(((count - prevMilestone) / span) * 100)));
          const activePct = tiers * entry.bonusPctPerTier;

          return (
            <article
              key={entry.id}
              className={`bestiary-card tier-${entry.id}${count === 0 ? " is-unseen" : ""}${
                isMastered ? " is-mastered" : ""
              }`}
            >
              <div className="bestiary-art-wrap">
                <img
                  src={ENEMY_PORTRAITS[entry.id]}
                  alt={count > 0 ? entry.name : "Ennemi inconnu"}
                  className="bestiary-art"
                  loading="lazy"
                />
                <span className="bestiary-kanji" aria-hidden="true">
                  {entry.kanji}
                </span>
                <span className="bestiary-rank">{entry.rank}</span>
              </div>

              <div className="bestiary-body">
                <div className="bestiary-name-row">
                  <h4>{count > 0 ? entry.name : "Silhouette inconnue"}</h4>
                  <span className="bestiary-bonus">+{activePct}% puiss.</span>
                </div>

                <p className="bestiary-meta">
                  {entry.elementHint} · {entry.habitat}
                </p>

                <p className="bestiary-lore">
                  {count > 0
                    ? entry.lore
                    : "Battez cet adversaire en combat pour révéler ses notes tactiques et débloquer son premier palier."}
                </p>

                <div className="bestiary-progress-block">
                  <div className="bestiary-progress-top">
                    <span>
                      {isMastered
                        ? `Maîtrisé · ${count} vaincus`
                        : `${count} / ${nextMilestone} vaincus`}
                    </span>
                    <span className="bestiary-pips" aria-label={`Palier ${tiers} sur 3`}>
                      {[0, 1, 2].map((i) => (
                        <i key={i} className={i < tiers ? "is-filled" : ""} />
                      ))}
                    </span>
                  </div>
                  <div className="bestiary-bar" role="presentation">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
