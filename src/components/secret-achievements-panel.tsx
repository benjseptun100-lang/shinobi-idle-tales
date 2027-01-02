import { Check, EyeOff, Gem, Sparkles } from 'lucide-react';
import artifactsCodexBannerAsset from "@/src/assets/images/artifacts_codex_banner_1798922276547.jpg.asset.json";
const artifactsCodexBanner = artifactsCodexBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import type { SoundKind } from '@/src/lib/game-sound';
import {
  SECRET_ACHIEVEMENTS,
  saveSecretAchState,
  type SecretAchContext,
  type SecretAchState,
} from '@/src/lib/secret-achievements';

export function SecretAchievementsPanel({
  ctx,
  secretState,
  onSecretStateChange,
  act,
  busy,
  notify,
  onSound,
}: {
  ctx: SecretAchContext;
  secretState: SecretAchState;
  onSecretStateChange: (next: SecretAchState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
}) {
  const unlockedCount = SECRET_ACHIEVEMENTS.filter(
    (a) => secretState.claimedIds.includes(a.id) || a.check(ctx)
  ).length;

  const handleClaim = async (id: string, gems: number) => {
    if (busy || secretState.claimedIds.includes(id)) return;
    const res = await act({ type: 'secret-claim', id, gems });
    if (!res) return;
    const next: SecretAchState = {
      ...secretState,
      claimedIds: [...secretState.claimedIds, id],
    };
    onSecretStateChange(next);
    saveSecretAchState(next);
    onSound?.('victory');
    if (res.message) notify(res.message);
  };

  return (
    <section className="secret-ach-panel" aria-label="Succès secrets cachés">
      <div className="panel-art-banner is-chakra">
        <img src={artifactsCodexBanner} alt="" className="panel-art-banner-img" loading="lazy" decoding="async" aria-hidden="true" />
        <div className="panel-art-banner-scrim" aria-hidden="true" />
        <div className="panel-art-banner-content">
          <div>
            <span className="eyebrow">
              <EyeOff size={12} /> Parchemins dissimulés
            </span>
            <h2>Succès secrets</h2>
            <p className="panel-art-banner-sub">
              Découvrez leurs conditions cachées en explorant toutes les facettes du jeu.
            </p>
          </div>
          <span className="secret-ach-chip">
            <Sparkles size={13} />
            {unlockedCount}/{SECRET_ACHIEVEMENTS.length} révélés
          </span>
        </div>
      </div>

      <div className="secret-ach-grid">
        {SECRET_ACHIEVEMENTS.map((ach) => {
          const claimed = secretState.claimedIds.includes(ach.id);
          const unlocked = claimed || ach.check(ctx);
          return (
            <article
              key={ach.id}
              className={`secret-ach-card ${claimed ? 'is-claimed' : unlocked ? 'is-ready' : 'is-hidden'}`}
            >
              <span className="secret-ach-kanji" aria-hidden="true">
                {unlocked ? ach.kanji : '？'}
              </span>
              <div className="secret-ach-body">
                <strong>{unlocked ? ach.title : 'Succès mystère'}</strong>
                <small>{unlocked ? ach.requirement : ach.hint}</small>
                <span className="secret-ach-reward">
                  <Gem size={11} /> +{ach.gems} gemmes
                </span>
              </div>
              {claimed ? (
                <Check className="secret-ach-check" size={16} aria-label="Réclamé" />
              ) : unlocked ? (
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={() => void handleClaim(ach.id, ach.gems)}
                >
                  Réclamer
                </Button>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
