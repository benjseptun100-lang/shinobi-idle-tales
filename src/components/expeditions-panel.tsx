import { memo, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  LockKeyhole,
  RotateCcw,
  ScrollText,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import {
  EXPEDITION_MISSIONS,
  MAX_ACTIVE_EXPEDITIONS,
  computeExpeditionBonusPct,
  formatExpeditionDuration,
  getAvailableExpeditionNinjas,
  getExpeditionMission,
  type ExpeditionMissionId,
} from '@/src/lib/expeditions';
import type { GameState, Ninja } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import { playerLevel } from '@/src/lib/rpg';
import expeditionsBannerAsset from "@/src/assets/images/expeditions_banner_1798921468212.jpg.asset.json";
const expeditionsBanner = expeditionsBannerAsset.url;
import { ninjaPortraits } from './ninja-portrait';
import type { ScrollRevealPayload, ScrollRewardLine } from './scroll-reveal';

type ExpeditionsPanelProps = {
  state: GameState;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onGoSummon: () => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
};

function ExpeditionNinjaChipInner({
  ninja,
  selected,
  favored,
  disabled,
  onToggle,
}: {
  ninja: Ninja;
  selected: boolean;
  favored: boolean;
  disabled: boolean;
  onToggle: (id: number) => void;
}) {
  return (
    <button
      type="button"
      className={`exp-ninja-chip ${selected ? 'selected' : ''} ${favored ? 'favored' : ''}`}
      disabled={disabled && !selected}
      onClick={() => onToggle(ninja.id)}
      aria-pressed={selected}
    >
      <img
        src={ninjaPortraits[ninja.portrait]}
        alt={ninja.name}
        loading="eager"
        decoding="sync"
      />
      <div className="exp-ninja-meta">
        <strong>{ninja.name}</strong>
        <small>
          {ninja.element} · Niv. {ninja.level}
          {favored ? ' · +20%' : ''}
        </small>
      </div>
    </button>
  );
}

const ExpeditionNinjaChip = memo(ExpeditionNinjaChipInner);

export function ExpeditionsPanel({
  state,
  act,
  busy,
  notify,
  onGoSummon,
  onScrollReveal,
}: ExpeditionsPanelProps) {
  const [now, setNow] = useState(() => Date.now());
  const [selectedMissionId, setSelectedMissionId] = useState<ExpeditionMissionId>('mist_trail');
  const [pickedIds, setPickedIds] = useState<number[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeExpeditions = state.expeditions ?? [];
  const availableNinjas = useMemo(() => getAvailableExpeditionNinjas(state), [state]);
  const inactiveCount = Math.max(0, state.ninjas.length - 4);
  const heroLevel = playerLevel(state.rpg.xp);
  const rareScrolls = state.items?.rareScroll ?? 0;
  const scrolls = state.items?.scroll ?? 0;

  const selectedMission = getExpeditionMission(selectedMissionId) ?? EXPEDITION_MISSIONS[0]!;
  const pickedSquad = useMemo(
    () =>
      pickedIds
        .map((id) => availableNinjas.find((n) => n.id === id))
        .filter((n): n is Ninja => Boolean(n)),
    [availableNinjas, pickedIds]
  );

  // Drop stale selections whenever ninjas are dispatched or swapped back to active team
  useEffect(() => {
    const availSet = new Set(availableNinjas.map((n) => n.id));
    setPickedIds((prev) => {
      const next = prev.filter((id) => availSet.has(id)).slice(0, selectedMission.maxNinjas);
      return next.length === prev.length ? prev : next;
    });
  }, [availableNinjas, selectedMission.maxNinjas]);

  const togglePick = (id: number) => {
    setPickedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= selectedMission.maxNinjas) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const bonusPct = computeExpeditionBonusPct(selectedMission, pickedSquad);
  const canLaunch =
    !busy &&
    activeExpeditions.length < MAX_ACTIVE_EXPEDITIONS &&
    heroLevel >= selectedMission.minHeroLevel &&
    pickedSquad.length >= selectedMission.minNinjas &&
    pickedSquad.length <= selectedMission.maxNinjas;

  return (
    <section className="expeditions-panel is-luminous" aria-label="Expéditions secondaires">
      <div className="panel-art-banner is-gold">
        <img src={expeditionsBanner} alt="Col des expéditions" loading="eager" />
        <div className="panel-art-veil" aria-hidden="true" />
        <div className="panel-art-caption">
          <span className="eyebrow">Éclaireurs · {activeExpeditions.length}/{MAX_ACTIVE_EXPEDITIONS} actives</span>
          <strong>Expéditions Shinobi</strong>
        </div>
        <div className="banner-timer-corner">
          <Compass size={12} />
          <span>{availableNinjas.length}/{inactiveCount} dispo.</span>
        </div>
      </div>

      {/* Summary Header */}
      <div className="exp-summary-grid">
        <div className="exp-stat-card accent-gold">
          <div className="exp-stat-icon">
            <ScrollText />
          </div>
          <div>
            <small>Parchemins rares</small>
            <strong>{rareScrolls}</strong>
            <span>{scrolls} parchemin(s) de sagesse</span>
          </div>
          <div className="exp-stat-actions">
            <Button
              size="sm"
              variant="secondary"
              disabled={busy || rareScrolls < 1}
              onClick={async () => {
                const beforeRare = rareScrolls;
                const res = await act({ type: 'use-item', item: 'rareScroll' });
                notify(res?.message || 'Parchemin rare utilisé !');
                if (res && (res.state.items?.rareScroll ?? 0) < beforeRare && onScrollReveal) {
                  onScrollReveal({
                    id: Date.now(),
                    kanji: '秘',
                    eyebrow: 'Parchemin rare ouvert',
                    title: 'Savoir Interdit Déployé',
                    description: 'Le sceau ancien se brise et libère une vague de chakra et de maîtrise.',
                    accent: 'epic',
                    rewards: [
                      { label: 'Expérience', value: '+750 XP', tone: 'gold' },
                      { label: 'Chakra', value: '+120', tone: 'chakra' },
                      { label: 'Éveil', value: '+1 Médaille', tone: 'success' },
                    ],
                    actionLabel: 'Refermer',
                  });
                }
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Utiliser
            </Button>
            {scrolls >= 3 && state.chakra >= 150 && (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={async () => {
                  const res = await act({ type: 'craft-rare-scroll' });
                  if (res?.message) notify(res.message);
                  if (res?.message.includes('forgé') && onScrollReveal) {
                    onScrollReveal({
                      id: Date.now(),
                      kanji: '錬',
                      eyebrow: 'Alchimie des sceaux',
                      title: 'Parchemin Rare Forgé !',
                      description: 'Vos parchemins de sagesse se fondent en une relique supérieure.',
                      accent: 'epic',
                      rewards: [
                        { label: 'Obtenu', value: '+1 Parchemin rare', tone: 'gold' },
                        { label: 'Dépensé', value: '3 sagesse · 150 chakra', tone: 'chakra' },
                      ],
                      actionLabel: 'Magnifique',
                    });
                  }
                }}
              >
                Forger +1
              </Button>
            )}
          </div>
        </div>

        <div className="exp-stat-card">
          <div className="exp-stat-icon">
            <Compass />
          </div>
          <div>
            <small>Expéditions en cours</small>
            <strong>
              {activeExpeditions.length}/{MAX_ACTIVE_EXPEDITIONS}
            </strong>
            <span>Récompenses conservées hors ligne</span>
          </div>
        </div>

        <div className="exp-stat-card">
          <div className="exp-stat-icon">
            <Users />
          </div>
          <div>
            <small>Éclaireurs disponibles</small>
            <strong>
              {availableNinjas.length}/{inactiveCount}
            </strong>
            <span>Hors équipe active (4 titulaires)</span>
          </div>
        </div>
      </div>

      {/* Active Expeditions */}
      {activeExpeditions.length > 0 && (
        <div className="exp-block">
          <div className="section-heading">
            <h2>Expéditions actives</h2>
            <span>Suivi en temps réel</span>
          </div>
          <div className="exp-active-grid">
            {activeExpeditions.map((exp) => {
              const mission = getExpeditionMission(exp.missionId);
              if (!mission) return null;
              const remainingSec = Math.max(0, Math.ceil((exp.endsAt - now) / 1000));
              const totalSec = Math.max(1, Math.round((exp.endsAt - exp.startedAt) / 1000));
              const pct = Math.min(100, Math.max(0, ((totalSec - remainingSec) / totalSec) * 100));
              const done = remainingSec <= 0;
              const squad = exp.ninjaIds
                .map((id) => state.ninjas.find((n) => n.id === id))
                .filter((n): n is Ninja => Boolean(n));

              return (
                <article key={exp.id} className={`exp-active-card ${done ? 'is-ready' : ''}`}>
                  <div className="exp-active-head">
                    <div>
                      <span className="eyebrow">{mission.zone}</span>
                      <h3>{mission.name}</h3>
                    </div>
                    <span className={`exp-timer ${done ? 'ready' : ''}`}>
                      {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      {done ? 'Terminée' : formatExpeditionDuration(remainingSec)}
                    </span>
                  </div>

                  <div className="exp-squad-row">
                    {squad.map((n) => (
                      <div key={n.id} className="exp-squad-avatar">
                        <img
                          src={ninjaPortraits[n.portrait]}
                          alt={n.name}
                          loading="eager"
                          decoding="sync"
                        />
                        <span>{n.name}</span>
                      </div>
                    ))}
                    <div className="exp-bonus-note">
                      <small>Chance bonus rare</small>
                      <strong>{exp.bonusChancePct}%</strong>
                    </div>
                  </div>

                  <Progress value={pct} />

                  <div className="exp-active-actions">
                    {done ? (
                      <Button
                        disabled={busy}
                        onClick={async () => {
                          const prevRare = state.items?.rareScroll ?? 0;
                          const prevScroll = state.items?.scroll ?? 0;
                          const prevMedals = state.items?.medal ?? 0;
                          const prevGold = state.gold;
                          const prevGems = state.gems;
                          const prevXp = state.rpg.xp;
                          const res = await act({ type: 'expedition-claim', id: exp.id });
                          notify(res?.message || 'Récompenses d’expédition récupérées !');
                          if (res && res.state.expeditions && res.state.expeditions.length < activeExpeditions.length && onScrollReveal) {
                            const gainedRare = (res.state.items?.rareScroll ?? 0) - prevRare;
                            const gainedScroll = (res.state.items?.scroll ?? 0) - prevScroll;
                            const gainedMedals = (res.state.items?.medal ?? 0) - prevMedals;
                            const gainedGold = res.state.gold - prevGold;
                            const gainedGems = res.state.gems - prevGems;
                            const gainedXp = res.state.rpg.xp - prevXp;
                            const rewards: ScrollRewardLine[] = [];
                            if (gainedRare > 0) rewards.push({ label: 'Parchemin rare', value: `+${gainedRare}`, tone: 'gold' });
                            if (gainedScroll > 0) rewards.push({ label: 'Parchemin sagesse', value: `+${gainedScroll}`, tone: 'chakra' });
                            if (gainedMedals > 0) rewards.push({ label: 'Médailles d’éveil', value: `+${gainedMedals}`, tone: 'success' });
                            if (gainedGems > 0) rewards.push({ label: 'Gemmes', value: `+${gainedGems}`, tone: 'chakra' });
                            if (gainedGold > 0) rewards.push({ label: 'Ryō', value: `+${gainedGold.toLocaleString('fr-FR')}`, tone: 'gold' });
                            if (gainedXp > 0) rewards.push({ label: 'Expérience', value: `+${gainedXp} XP`, tone: 'success' });
                            onScrollReveal({
                              id: Date.now(),
                              kanji: gainedRare > 0 ? '秘' : '報',
                              eyebrow: mission.zone,
                              title: `Rapport : ${mission.name}`,
                              description:
                                res.message.includes('(Bonus !)')
                                  ? 'Vos éclaireurs reviennent triomphants avec un parchemin rare supplémentaire !'
                                  : 'Votre escouade est de retour et vous remet le parchemin de son butin.',
                              accent: gainedRare > 0 ? 'epic' : 'gold',
                              rewards,
                              actionLabel: 'Encaisser le butin',
                            });
                          }
                        }}
                      >
                        <Sparkles className="w-4 h-4" />
                        Ouvrir le parchemin
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={async () => {
                          const res = await act({ type: 'expedition-recall', id: exp.id });
                          notify(res?.message || 'Expédition rappelée.');
                        }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Rappeler
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* No inactive ninjas yet */}
      {inactiveCount === 0 ? (
        <div className="exp-empty-box">
          <Compass className="w-10 h-10 text-primary" />
          <h3>Libérez vos premiers éclaireurs</h3>
          <p>
            Vos 4 shinobis titulaires défendent déjà la ligne de front. Invoquez au moins un 5e
            ninja pour l&apos;envoyer en expédition secondaire récolter des parchemins rares.
          </p>
          <Button onClick={onGoSummon}>
            <Sparkles className="w-4 h-4" />
            Aller à l&apos;Invocation
          </Button>
        </div>
      ) : (
        <div className="exp-layout">
          {/* Mission List */}
          <div className="exp-block">
            <div className="section-heading">
              <h2>Destinations</h2>
              <span>4 missions disponibles</span>
            </div>
            <div className="exp-missions-grid">
              {EXPEDITION_MISSIONS.map((m) => {
                const locked = heroLevel < m.minHeroLevel;
                const active = m.id === selectedMissionId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      setSelectedMissionId(m.id);
                      setPickedIds((prev) => prev.slice(0, m.maxNinjas));
                    }}
                    className={`exp-mission-card ${active ? 'selected' : ''} ${locked ? 'locked' : ''}`}
                  >
                    <div className="exp-mission-top">
                      <span className="eyebrow">{m.zone}</span>
                      <span className="exp-duration">
                        {locked ? <LockKeyhole className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {locked ? `Niv. ${m.minHeroLevel}` : formatExpeditionDuration(m.durationSec)}
                      </span>
                    </div>
                    <h3>{m.name}</h3>
                    <p>{m.description}</p>
                    <div className="exp-mission-loot">
                      {m.guaranteedRareScrolls > 0 ? (
                        <strong className="rare-loot">
                          {m.guaranteedRareScrolls}× Parchemin rare
                        </strong>
                      ) : (
                        <strong className="rare-loot">
                          {Math.round(m.bonusRareScrollChance * 100)}% Parchemin rare
                        </strong>
                      )}
                      <span>
                        {m.minNinjas === m.maxNinjas
                          ? `${m.minNinjas} ninja`
                          : `${m.minNinjas}–${m.maxNinjas} ninjas`}{' '}
                        · Affinité {m.favoredElements.join(' / ')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Squad Dispatcher */}
          <aside className="exp-dispatch-card">
            <span className="eyebrow">Ordre de mission</span>
            <h3>{selectedMission.name}</h3>
            <p className="exp-dispatch-desc">
              Sélectionnez {selectedMission.minNinjas}
              {selectedMission.maxNinjas > selectedMission.minNinjas
                ? ` à ${selectedMission.maxNinjas}`
                : ''}{' '}
              shinobi(s) hors équipe active.
            </p>

            <div className="exp-rewards-preview">
              <div>
                <small>Parchemins rares</small>
                <strong>
                  {selectedMission.guaranteedRareScrolls > 0
                    ? `${selectedMission.guaranteedRareScrolls} garanti${selectedMission.guaranteedRareScrolls > 1 ? 's' : ''}`
                    : 'Bonus possible'}
                </strong>
              </div>
              <div>
                <small>Chance +1 rare</small>
                <strong className="text-chakra">{bonusPct}%</strong>
              </div>
              <div>
                <small>Récompenses</small>
                <strong>
                  +{selectedMission.goldReward.toLocaleString('fr-FR')} ryō · +{selectedMission.gemsReward} gemmes
                </strong>
              </div>
            </div>

            <div className="exp-picker-list">
              {availableNinjas.length === 0 ? (
                <p className="text-xs text-muted-foreground py-3">
                  Tous vos ninjas inactifs sont déjà en expédition. Attendez leur retour ou rappelez
                  une équipe.
                </p>
              ) : (
                availableNinjas.map((n) => (
                  <ExpeditionNinjaChip
                    key={n.id}
                    ninja={n}
                    selected={pickedIds.includes(n.id)}
                    favored={selectedMission.favoredElements.includes(n.element)}
                    disabled={pickedIds.length >= selectedMission.maxNinjas}
                    onToggle={togglePick}
                  />
                ))
              )}
            </div>

            <Button
              className="w-full mt-2"
              disabled={!canLaunch}
              onClick={async () => {
                const res = await act({
                  type: 'expedition-start',
                  missionId: selectedMission.id,
                  ninjaIds: pickedSquad.map((n) => n.id),
                });
                if (res?.message) notify(res.message);
                setPickedIds([]);
              }}
            >
              <Flame className="w-4 h-4" />
              {activeExpeditions.length >= MAX_ACTIVE_EXPEDITIONS
                ? 'Limite (3/3) atteinte'
                : pickedSquad.length < selectedMission.minNinjas
                  ? `Choisir ${selectedMission.minNinjas - pickedSquad.length} ninja(s)`
                  : 'Lancer l’expédition'}
            </Button>
          </aside>
        </div>
      )}
    </section>
  );
}
