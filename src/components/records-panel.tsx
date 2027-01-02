import { useMemo } from 'react';
import { Award, Crown, Flame, Shield, Sparkles, Swords, Trophy, Zap } from 'lucide-react';
import chroniclesBannerAsset from "@/src/assets/images/chronicles_banner_1798921828650.jpg.asset.json";
const chroniclesBanner = chroniclesBannerAsset.url;
import type { GameState } from '@/src/lib/game';
import { getPrestigeStats } from '@/src/lib/prestige';
import { loadStoryProgress, totalStoryEndings } from '@/src/lib/story-chronicles';
import { RIVAL_LADDER, computePlayerScore, computeRecordSnapshot } from '@/src/lib/records';

export function RecordsPanel({
  state,
  totalPower,
  maxCombo,
}: {
  state: GameState;
  totalPower: number;
  maxCombo: number;
}) {
  const records = useMemo(
    () => computeRecordSnapshot(state, totalPower, maxCombo),
    [state.stage, state.wins, totalPower, maxCombo]
  );

  const summary = useMemo(() => computePlayerScore(state, records), [state, records]);
  const endingsDone = useMemo(() => loadStoryProgress().claimedEndings.length, []);
  const endingsTotal = useMemo(() => totalStoryEndings(), []);
  const seals = getPrestigeStats(state).seals;

  const sortedLadder = useMemo(() => {
    const playerEntry = {
      id: 'player',
      name: state.profile.codename || 'Shinobi',
      title: summary.rankTitle,
      power: records.bestPower,
      stage: records.bestStage,
      kanji: '忍',
      isPlayer: true,
    };
    const rivals = RIVAL_LADDER.map((r) => ({ ...r, isPlayer: false }));
    return [...rivals, playerEntry].sort((a, b) => b.power - a.power);
  }, [state.profile.codename, summary.rankTitle, records.bestPower, records.bestStage]);

  return (
    <section className="records-panel">
      <div className="panel-art-banner is-gold">
        <img src={chroniclesBanner} alt="" className="panel-art-banner-img" loading="lazy" decoding="async" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div className="records-rank-badge">
              <Crown size={18} />
              <strong>#{summary.rankNumber}</strong>
            </div>
            <div>
              <span className="eyebrow">Palmarès personnel (local)</span>
              <h2>
                <Trophy size={17} /> Classement de défis &amp; records
              </h2>
              <p className="panel-art-banner-sub">
                {summary.rankTitle} · Score {summary.score.toLocaleString('fr-FR')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="records-kpi-grid">
        <div className="rec-kpi">
          <Swords size={14} />
          <strong>{records.bestPower.toLocaleString('fr-FR')}</strong>
          <small>Puissance max</small>
        </div>
        <div className="rec-kpi">
          <Flame size={14} />
          <strong>{records.bestStage}</strong>
          <small>Meilleure étape</small>
        </div>
        <div className="rec-kpi">
          <Zap size={14} />
          <strong>×{records.bestCombo}</strong>
          <small>Combo record</small>
        </div>
        <div className="rec-kpi">
          <Shield size={14} />
          <strong>{records.bestTowerFloor}/10</strong>
          <small>Tour des Ombres</small>
        </div>
        <div className="rec-kpi">
          <Award size={14} />
          <strong>
            {endingsDone}/{endingsTotal}
          </strong>
          <small>Fins Chroniques</small>
        </div>
        <div className="rec-kpi">
          <Sparkles size={14} />
          <strong>{seals}</strong>
          <small>Sceaux de Clan</small>
        </div>
      </div>

      {summary.nextRival && (
        <div className="records-next-rival">
          <div className="records-next-top">
            <span>
              Prochain rival : <strong>{summary.nextRival.name}</strong> ({summary.nextRival.title})
            </span>
            <small>
              {records.bestPower.toLocaleString('fr-FR')} /{' '}
              {summary.nextRival.power.toLocaleString('fr-FR')} puiss.
            </small>
          </div>
          <div className="records-progress-track">
            <i
              style={{
                width: `${Math.min(100, Math.round((records.bestPower / summary.nextRival.power) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="records-ladder">
        {sortedLadder.map((entry, idx) => {
          const pos = idx + 1;
          const beaten = !entry.isPlayer && records.bestPower >= entry.power;
          return (
            <div
              key={entry.id}
              className={`ladder-row ${entry.isPlayer ? 'is-player' : ''} ${beaten ? 'is-beaten' : ''}`}
            >
              <span className="ladder-pos">#{pos}</span>
              <em className="ladder-kanji" aria-hidden="true">
                {entry.kanji}
              </em>
              <div className="ladder-meta">
                <strong>
                  {entry.name}
                  {entry.isPlayer ? ' (Vous)' : ''}
                </strong>
                <small>{entry.title}</small>
              </div>
              <div className="ladder-power">
                <strong>{entry.power.toLocaleString('fr-FR')}</strong>
                <small>étape {entry.stage}</small>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
