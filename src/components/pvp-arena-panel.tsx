import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check, Flame, Gift, History, Leaf, Lock, Moon, RefreshCw, RotateCcw, Shield, Sparkles, Swords, Trophy } from 'lucide-react';
import pvpArenaBannerAsset from "@/src/assets/images/pvp_arena_banner_1798922029791.jpg.asset.json";
const pvpArenaBanner = pvpArenaBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import { loadLeaderboard, type LeaderboardRow } from '@/src/lib/cloud-sync';
import { effectiveTeamPower, type GameState } from '@/src/lib/game';
import type { GameAction } from '@/src/lib/game-actions';
import type { SoundKind } from '@/src/lib/game-sound';
import { playerLevel } from '@/src/lib/rpg';
import {
  MAX_DAILY_PVP_ATTEMPTS,
  PVP_LEAGUES,
  buildPvpOpponents,
  estimatePvpReward,
  getCurrentPvpLeague,
  getNextPvpLeague,
  loadPvpProgress,
  resolvePvpClash,
  savePvpProgress,
  type PvpClashResult,
  type PvpLeagueId,
  type PvpMatchRecord,
  type PvpOpponent,
  type PvpProgress,
} from '@/src/lib/pvp-arena';
import { UltimateCutIn } from './combat-effects';
import { ninjaPortraits } from './ninja-portrait';
import { getShinobiLore } from '@/src/lib/shinobi-lore';

const EMBLEM_ICONS = {
  leaf: Leaf,
  flame: Flame,
  moon: Moon,
};

export function PvpArenaPanel({
  state,
  act,
  busy,
  notify,
  userId,
  onSound,
}: {
  state: GameState;
  act: (action: GameAction) => Promise<{ message: string } | null>;
  busy: boolean;
  notify: (message: string) => void;
  userId?: string | null;
  onSound?: (kind: SoundKind) => void;
}) {
  const [progress, setProgress] = useState<PvpProgress>(() => loadPvpProgress());
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [fightingId, setFightingId] = useState<string | null>(null);
  const [activeClash, setActiveClash] = useState<{
    opponent: PvpOpponent;
    phase: 'cutin' | 'impact' | 'done';
    result?: PvpClashResult;
  } | null>(null);
  const [refreshSeed, setRefreshSeed] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setLoading(true);
    loadLeaderboard()
      .then((list) => {
        if (!cancelled) setRows(list);
      })
      .catch(() => {
        // Keep rival fallbacks when offline
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, refreshSeed]);

  const myPower = useMemo(() => effectiveTeamPower(state), [state]);
  const myLevel = useMemo(() => playerLevel(state.rpg.xp), [state.rpg.xp]);
  const captain = state.ninjas[0];
  const captainLore = getShinobiLore(captain?.portrait ?? 0);
  const captainSrc = ninjaPortraits[captain?.portrait ?? 0] ?? ninjaPortraits[0];
  const isCaptainUR = captain?.rarity === 'UR';

  const opponents = useMemo(() => {
    const base = buildPvpOpponents(rows, userId ?? null, myPower, myLevel, state.stage);
    if (refreshSeed === 0 || base.length <= 1) return base;
    const shift = refreshSeed % base.length;
    return [...base.slice(shift), ...base.slice(0, shift)];
  }, [rows, userId, myPower, myLevel, state.stage, refreshSeed]);

  const remaining = Math.max(0, MAX_DAILY_PVP_ATTEMPTS - progress.attemptsUsed);
  const rewardPreview = estimatePvpReward(state.stage, progress.streak);
  const currentLeague = useMemo(() => getCurrentPvpLeague(progress.score), [progress.score]);
  const nextLeague = useMemo(() => getNextPvpLeague(progress.score), [progress.score]);
  const leaguePct = nextLeague
    ? Math.max(0, Math.min(100, Math.round(((progress.score - currentLeague.minScore) / Math.max(1, nextLeague.minScore - currentLeague.minScore)) * 100)))
    : 100;

  const claimLeagueChest = (leagueId: PvpLeagueId) => {
    if (busy || progress.claimedLeagues.includes(leagueId)) return;
    const def = PVP_LEAGUES.find((l) => l.id === leagueId);
    if (!def || progress.score < def.minScore) return;
    void act({ type: 'pvp-league-chest', leagueId }).then((res) => {
      if (res) {
        const nextProgress: PvpProgress = {
          ...progress,
          claimedLeagues: [...progress.claimedLeagues, leagueId],
        };
        setProgress(nextProgress);
        savePvpProgress(nextProgress);
        onSound?.('victory');
        if (res.message) notify(res.message);
      }
    });
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const launchDuel = (opponent: PvpOpponent) => {
    if (busy || fightingId || remaining <= 0) return;
    setFightingId(opponent.id);
    onSound?.('skill');
    setActiveClash({ opponent, phase: 'cutin' });

    const result = resolvePvpClash(myPower, opponent, progress.streak);

    schedule(() => {
      setActiveClash({ opponent, phase: 'impact', result });
      onSound?.(result.won ? 'ultimate' : 'hurt');
    }, 520);

    schedule(() => {
      setActiveClash({ opponent, phase: 'done', result });
      const nextStreak = result.won ? progress.streak + 1 : 0;
      const entry: PvpMatchRecord = {
        id: `m-${Date.now()}`,
        opponentId: opponent.id,
        codename: opponent.codename,
        power: opponent.power,
        won: result.won,
        scoreDelta: result.scoreGain,
        at: Date.now(),
        emblem: opponent.emblem,
        isCloudPlayer: opponent.isCloudPlayer,
        portraitHint: opponent.portraitHint,
      };
      const nextProgress: PvpProgress = {
        ...progress,
        attemptsUsed: Math.min(MAX_DAILY_PVP_ATTEMPTS, progress.attemptsUsed + 1),
        wins: progress.wins + (result.won ? 1 : 0),
        losses: progress.losses + (result.won ? 0 : 1),
        streak: nextStreak,
        bestStreak: Math.max(progress.bestStreak, nextStreak),
        score: Math.max(0, progress.score + result.scoreGain),
        history: [entry, ...progress.history].slice(0, 10),
      };
      setProgress(nextProgress);
      savePvpProgress(nextProgress);
      onSound?.(result.won ? 'victory' : 'ui');

      void act({
        type: 'pvp-arena-claim',
        won: result.won,
        streak: result.won ? nextStreak : 0,
        rivalPower: opponent.power,
      }).then((res) => {
        if (res?.message) notify(res.message);
      });

      setFightingId(null);
    }, 1050);
  };

  const EmblemPlayer = EMBLEM_ICONS[state.profile.emblem] ?? Leaf;
  const activeRivalPortrait = activeClash
    ? (ninjaPortraits[activeClash.opponent.portraitHint] ?? ninjaPortraits[18])
    : undefined;

  return (
    <section className="pvp-arena-panel" aria-label="Arène PvP du classement">
      <div className="panel-art-banner is-crimson">
        <img src={pvpArenaBanner} alt="" className="panel-art-banner-img" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div>
            <span className="eyebrow">Arène PvP · Duels quotidiens</span>
            <h2>Défiez les shinobis du classement</h2>
            <p className="panel-art-banner-sub">
              {userId
                ? `${rows.filter((r) => r.uid !== userId).length} adversaires cloud trouvés · Affrontements courts avec cut-in et score`
                : 'Connectez-vous pour affronter le classement cloud ou défiez les rivaux d’entraînement'}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={loading || Boolean(fightingId)}
            onClick={() => setRefreshSeed((s) => s + 1)}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Actualiser
          </Button>
        </div>
      </div>

      <div className="pvp-stats-strip">
        <div className="pvp-stat-card">
          <Trophy size={15} />
          <div>
            <small>Score Arène</small>
            <strong>{progress.score.toLocaleString('fr-FR')}</strong>
          </div>
        </div>
        <div className="pvp-stat-card is-accent">
          <Swords size={15} />
          <div>
            <small>Défis restants</small>
            <strong>{remaining} / {MAX_DAILY_PVP_ATTEMPTS}</strong>
          </div>
        </div>
        <div className="pvp-stat-card">
          <Flame size={15} />
          <div>
            <small>Série actuelle</small>
            <strong>{progress.streak} · Record {progress.bestStreak}</strong>
          </div>
        </div>
        <div className="pvp-stat-card">
          <Award size={15} />
          <div>
            <small>Victoire estimée</small>
            <strong>
              +{rewardPreview.gold.toLocaleString('fr-FR')} ryō · +{rewardPreview.gems} g · +{rewardPreview.medals} méd.
            </strong>
          </div>
        </div>
      </div>

      <div className={`pvp-league-panel tone-${currentLeague.tone}`} aria-label="Progression des ligues PvP">
        <div className="pvp-league-head">
          <div className="pvp-league-badge">
            <span className="pvp-league-kanji" aria-hidden="true">{currentLeague.kanji}</span>
            <div>
              <small>Ligue actuelle</small>
              <strong>{currentLeague.name}</strong>
            </div>
          </div>
          <div className="pvp-league-meter">
            <div className="pvp-league-meter-labels">
              <span>
                {nextLeague
                  ? `Prochain palier : ${nextLeague.name} (${nextLeague.minScore.toLocaleString('fr-FR')} pts)`
                  : 'Sommet atteint · Légende Kage !'}
              </span>
              <strong>{leaguePct} %</strong>
            </div>
            <Progress value={leaguePct} />
          </div>
        </div>
        <div className="pvp-league-chests">
          {PVP_LEAGUES.map((league) => {
            const reached = progress.score >= league.minScore;
            const claimed = progress.claimedLeagues.includes(league.id);
            return (
              <article
                key={league.id}
                className={`pvp-chest-card tone-${league.tone} ${claimed ? 'is-claimed' : reached ? 'is-ready' : 'is-locked'}`}
              >
                <div className="pvp-chest-top">
                  <span className="pvp-chest-kanji" aria-hidden="true">{league.kanji}</span>
                  <div>
                    <strong>{league.name}</strong>
                    <small>{league.minScore.toLocaleString('fr-FR')} pts</small>
                  </div>
                </div>
                <p className="pvp-chest-loot">
                  +{league.gems} g · +{league.medals} méd.{league.rareScrolls ? ` · +${league.rareScrolls} rare` : league.scrolls ? ` · +${league.scrolls} parch.` : ''}
                </p>
                {claimed ? (
                  <span className="pvp-chest-status is-done">
                    <Check size={12} /> Ouvert
                  </span>
                ) : reached ? (
                  <Button
                    size="sm"
                    className="pvp-chest-btn btn-luminous is-gold"
                    disabled={busy}
                    onClick={() => claimLeagueChest(league.id)}
                  >
                    <Gift size={12} /> Coffre
                  </Button>
                ) : (
                  <span className="pvp-chest-status">
                    <Lock size={11} /> Verrouillé
                  </span>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {activeClash && (
        <div
          className={`pvp-clash-stage is-${activeClash.phase} ${
            activeClash.result ? (activeClash.result.won ? 'is-win' : 'is-loss') : ''
          }`}
          role="status"
          aria-live="polite"
        >
          {activeClash.phase === 'cutin' && (
            <UltimateCutIn
              {...(captainSrc ? { portraitSrc: captainSrc } : {})}
              name={captain?.name ?? state.profile.codename}
              technique={captainLore.signature.toUpperCase()}
              kanji={captainLore.kanji}
              variant={isCaptainUR ? 'ultimate' : 'Feu'}
              isUR={isCaptainUR}
            />
          )}

          <div className="pvp-clash-fighters">
            <div className="pvp-fighter is-player">
              <div className="pvp-fighter-frame">
                <img src={captainSrc} alt={captain?.name ?? 'Vous'} />
              </div>
              <strong>{state.profile.codename}</strong>
              <small>
                <EmblemPlayer size={11} /> {myPower.toLocaleString('fr-FR')}
              </small>
            </div>

            <div className="pvp-clash-center">
              <span className="pvp-vs-glyph" aria-hidden="true">VS</span>
              {activeClash.result && activeClash.phase !== 'cutin' && (
                <div className={`pvp-score-pop ${activeClash.result.won ? 'is-win' : 'is-loss'}`}>
                  <strong>{activeClash.result.won ? 'VICTOIRE !' : 'DÉFAITE'}</strong>
                  <small>
                    {activeClash.result.scoreGain >= 0 ? '+' : ''}
                    {activeClash.result.scoreGain} pts · {activeClash.result.playerDmg.toLocaleString('fr-FR')} dmg
                  </small>
                </div>
              )}
            </div>

            <div className="pvp-fighter is-rival">
              <div className="pvp-fighter-frame">
                {activeRivalPortrait ? (
                  <img src={activeRivalPortrait} alt={activeClash.opponent.codename} />
                ) : (
                  <Shield size={26} />
                )}
              </div>
              <strong>{activeClash.opponent.codename}</strong>
              <small>{activeClash.opponent.power.toLocaleString('fr-FR')}</small>
            </div>
          </div>

          {activeClash.phase === 'done' && (
            <div className="pvp-clash-dismiss">
              <Button size="sm" variant="ghost" onClick={() => setActiveClash(null)}>
                Fermer le résumé
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="pvp-rivals-grid">
        {opponents.map((opp) => {
          const Icon = EMBLEM_ICONS[opp.emblem] ?? Leaf;
          const portraitSrc = ninjaPortraits[opp.portraitHint] ?? ninjaPortraits[18];
          const isFighting = fightingId === opp.id;
          const diffClass =
            opp.difficulty === 'Accessible'
              ? 'is-easy'
              : opp.difficulty === 'Équilibré'
                ? 'is-mid'
                : 'is-hard';
          return (
            <article key={opp.id} className={`pvp-rival-card ${diffClass}`}>
              <div className="pvp-rival-head">
                <div className="pvp-rival-avatar">
                  <img src={portraitSrc} alt="" />
                </div>
                <div className="pvp-rival-meta">
                  <strong>{opp.codename}</strong>
                  <small>
                    <Icon size={11} /> {opp.isCloudPlayer ? 'Classement cloud' : 'Rival IA'} · Niv. {opp.level}
                  </small>
                </div>
              </div>
              <div className="pvp-rival-stats">
                <span>Puissance <b>{opp.power.toLocaleString('fr-FR')}</b></span>
                <span>{opp.difficulty} · +{opp.scoreReward} pts</span>
              </div>
              <Button
                className="pvp-challenge-btn"
                size="sm"
                disabled={busy || Boolean(fightingId) || remaining <= 0}
                onClick={() => launchDuel(opp)}
              >
                <Sparkles size={13} />
                {remaining <= 0
                  ? 'Limite atteinte'
                  : isFighting
                    ? 'Duel en cours…'
                    : 'Défier'}
              </Button>
            </article>
          );
        })}
      </div>

      {remaining === 0 && (
        <p className="pvp-exhausted-note">
          Vos 5 défis quotidiens sont accomplis. Revenez demain pour prolonger votre série ({progress.bestStreak} record).
        </p>
      )}

      {progress.history.length > 0 && (
        <div className="pvp-history-panel" aria-label="Historique des 10 derniers duels PvP">
          <div className="pvp-history-head">
            <History size={14} />
            <strong>Derniers duels ({progress.history.length}/10)</strong>
          </div>
          <div className="pvp-history-list">
            {progress.history.map((h) => {
              const Icon = EMBLEM_ICONS[h.emblem] ?? Leaf;
              const rematchOpp: PvpOpponent = {
                id: h.opponentId,
                codename: h.codename,
                title: h.isCloudPlayer ? 'Classement cloud' : 'Rival IA',
                level: Math.max(1, myLevel),
                stage: state.stage,
                power: h.power,
                wins: 0,
                emblem: h.emblem,
                isCloudPlayer: h.isCloudPlayer,
                difficulty: h.power > myPower * 1.12 ? 'Redoutable' : h.power < myPower * 0.92 ? 'Accessible' : 'Équilibré',
                scoreReward: h.power > myPower * 1.12 ? 56 : h.power < myPower * 0.92 ? 24 : 38,
                portraitHint: h.portraitHint,
              };
              return (
                <article key={h.id} className={`pvp-history-row ${h.won ? 'is-win' : 'is-loss'}`}>
                  <span className="pvp-hist-dot" aria-hidden="true" />
                  <Icon size={13} />
                  <div className="pvp-hist-main">
                    <strong>{h.codename}</strong>
                    <small>
                      {h.won ? 'Victoire' : 'Défaite'} · {h.scoreDelta >= 0 ? '+' : ''}
                      {h.scoreDelta} pts · {h.power.toLocaleString('fr-FR')} puiss.
                    </small>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="pvp-revenge-btn"
                    disabled={busy || Boolean(fightingId) || remaining <= 0}
                    onClick={() => launchDuel(rematchOpp)}
                  >
                    <RotateCcw size={12} />
                    Revanche
                  </Button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
