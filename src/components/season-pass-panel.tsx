import { useMemo } from 'react';
import { Award, Check, Crown, Trophy } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import type { GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  SEASON_PASS_TIERS,
  computeSeasonTrophies,
  saveSeasonPass,
  type SeasonPassState,
  type SeasonTierDef,
} from '@/src/lib/season-pass';
import type { SoundKind } from '@/src/lib/game-sound';
import type { ScrollRevealPayload } from './scroll-reveal';

function summarizeTier(t: SeasonTierDef): string {
  const parts: string[] = [];
  if (t.gems > 0) parts.push(`${t.gems} gem.`);
  if (t.gold > 0) parts.push(`${t.gold.toLocaleString('fr-FR')} ryō`);
  if (t.medals > 0) parts.push(`${t.medals} méd.`);
  if (t.rareScrolls > 0) parts.push(`${t.rareScrolls} rare`);
  else if (t.scrolls > 0) parts.push(`${t.scrolls} parch.`);
  else if (t.chakra > 0) parts.push(`${t.chakra} ch.`);
  return parts.join(' · ');
}

export function SeasonPassPanel({
  state,
  pass,
  onPassChange,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  state: GameState;
  pass: SeasonPassState;
  onPassChange: (next: SeasonPassState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
}) {
  const trophies = useMemo(() => computeSeasonTrophies(state), [state]);
  const maxTrophies = SEASON_PASS_TIERS[SEASON_PASS_TIERS.length - 1]?.trophies ?? 1000;
  const pct = Math.min(100, Math.round((trophies / maxTrophies) * 100));

  const claimTier = async (def: SeasonTierDef) => {
    if (busy || pass.claimedTiers.includes(def.tier) || trophies < def.trophies) return;
    const res = await act({ type: 'season-pass-claim', tier: def.tier });
    if (!res) return;
    const next: SeasonPassState = {
      ...pass,
      claimedTiers: [...pass.claimedTiers, def.tier],
    };
    onPassChange(next);
    saveSeasonPass(next);
    onSound?.('victory');
    onScrollReveal?.({
      id: Date.now(),
      kanji: def.kanji,
      eyebrow: `Passe de saison · Palier ${def.tier}`,
      title: def.label,
      description: 'Votre constance au combat débloque cette récompense saisonnière gratuite.',
      accent: def.isGrand ? 'epic' : 'gold',
      rewards: [
        ...(def.gems > 0 ? [{ label: 'Gemmes', value: `+${def.gems}`, tone: 'chakra' as const }] : []),
        ...(def.gold > 0 ? [{ label: 'Ryō', value: `+${def.gold.toLocaleString('fr-FR')}`, tone: 'gold' as const }] : []),
        ...(def.rareScrolls > 0 ? [{ label: 'Relique', value: `+${def.rareScrolls} parchemin rare`, tone: 'success' as const }] : []),
      ],
      actionLabel: 'Parfait',
    });
    if (res.message) notify(res.message);
  };

  return (
    <section className="spass-panel" aria-label="Passe de saison gratuit">
      <div className="spass-head">
        <div>
          <span className="eyebrow">
            <Award size={12} /> Saison {pass.seasonKey} · 100 % gratuit
          </span>
          <h2>Passe de Saison</h2>
          <small>
            Gagnez des trophées via vos combats, améliorations, invocations et quêtes.
          </small>
        </div>
        <div className="spass-trophy-chip">
          <Trophy size={13} />
          <span>{trophies.toLocaleString('fr-FR')} / {maxTrophies}</span>
        </div>
      </div>

      <Progress value={pct} className="h-2" />

      <div className="spass-track">
        {SEASON_PASS_TIERS.map((def) => {
          const claimed = pass.claimedTiers.includes(def.tier);
          const ready = !claimed && trophies >= def.trophies;
          return (
            <article
              key={def.tier}
              className={`spass-tier ${def.isGrand ? 'is-grand' : ''} ${claimed ? 'is-claimed' : ready ? 'is-ready' : ''}`}
            >
              <div className="spass-tier-top">
                <span className="spass-kanji" aria-hidden="true">
                  {def.isGrand ? <Crown size={14} /> : def.kanji}
                </span>
                <div>
                  <strong>Palier {def.tier} · {def.label}</strong>
                  <small>{def.trophies} trophées · {summarizeTier(def)}</small>
                </div>
              </div>
              <Button
                size="sm"
                variant={claimed ? 'secondary' : ready ? 'default' : 'outline'}
                disabled={busy || !ready}
                onClick={() => void claimTier(def)}
              >
                {claimed ? (
                  <>
                    <Check size={12} /> Reçu
                  </>
                ) : ready ? (
                  'Réclamer'
                ) : (
                  `${Math.min(trophies, def.trophies)}/${def.trophies}`
                )}
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
