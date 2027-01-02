import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/src/components/ui/tooltip';

export type ImpactVariant = 'normal' | 'Feu' | 'Foudre' | 'Terre' | 'Vent' | 'Taijutsu' | 'ultimate';

const VARIANT_KANJI: Record<ImpactVariant, string> = {
  normal: '斬',
  Feu: '炎',
  Foudre: '雷',
  Terre: '岩',
  Vent: '風',
  Taijutsu: '拳',
  ultimate: '螺旋',
};

export type FloatingHit = {
  id: number;
  amount: number;
  label?: string;
  crit?: boolean;
  superCrit?: boolean;
  weakness?: boolean;
  tilt?: number;
  variant: ImpactVariant;
  x: number;
  y: number;
};

export function SoundToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  const label = enabled ? 'Couper les effets sonores' : 'Activer les effets sonores';
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="sound-toggle"
            onClick={onToggle}
            aria-label={label}
            aria-pressed={enabled}
          >
            {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function ClickImpact({ variant = 'normal' }: { variant?: ImpactVariant }) {
  return (
    <div className={`click-impact impact-${variant.toLowerCase()}`} aria-hidden="true">
      <span className="impact-flash" />
      <span className="impact-ring" />
      <span className="impact-ring ring-outer" />
      <span className="impact-kanji">{VARIANT_KANJI[variant]}</span>
      <i className="impact-slash" />
      <i className="impact-slash impact-cross" />
      <span className="impact-spark spark-one" />
      <span className="impact-spark spark-two" />
      <span className="impact-spark spark-three" />
      <span className="impact-spark spark-four" />
      <span className="impact-spark spark-five" />
      <span className="impact-spark spark-six" />
    </div>
  );
}

export function FloatingDamageLayer({ hits }: { hits: FloatingHit[] }) {
  return (
    <div className="floating-damage-layer" aria-hidden="true">
      {hits.map((hit) => {
        const tierClass = hit.superCrit
          ? 'is-super-crit'
          : hit.crit
            ? 'is-crit'
            : hit.weakness
              ? 'is-weak'
              : '';
        const rot = typeof hit.tilt === 'number' ? hit.tilt : hit.crit ? -4 : 0;
        return (
          <div
            key={hit.id}
            className={`floating-hit hit-${hit.variant.toLowerCase()} ${tierClass}`}
            style={{
              left: `${hit.x}%`,
              top: `${hit.y}%`,
              ['--hit-tilt' as string]: `${rot}deg`,
            }}
          >
            {(hit.crit || hit.superCrit) && <span className="hit-burst-halo" />}
            {hit.label ? (
              <small className="hit-label">
                {hit.superCrit ? '✦ ' : hit.crit ? '★ ' : ''}
                {hit.label}
              </small>
            ) : null}
            <strong className="hit-amount">−{hit.amount.toLocaleString('fr-FR')}</strong>
            {hit.weakness && !hit.label ? (
              <em className="hit-weak-tag">FAIBLESSE</em>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function StageBanner({
  stage,
  biomeTitle,
  kanji = '勝',
  rewardGold,
}: {
  stage: number;
  biomeTitle?: string;
  kanji?: string;
  rewardGold?: number;
}) {
  return (
    <div className="stage-transition-layer is-refined" role="status" aria-live="polite">
      <div className="stage-wipe-veil" aria-hidden="true" />
      <div className="stage-clear-banner scroll-stage-banner stage-victory-cartridge">
        <i className="banner-rod left" aria-hidden="true" />
        <div className="banner-sheet">
          <em className="banner-kanji" aria-hidden="true">{kanji}</em>
          <div className="svc-copy">
            <small>
              {biomeTitle ? `${biomeTitle} · ` : ''}Étape {Math.max(1, stage - 1)} franchie
            </small>
            <strong>
              Étape {stage}
              {typeof rewardGold === 'number' && rewardGold > 0
                ? ` · +${rewardGold.toLocaleString('fr-FR')} ryō`
                : ''}
            </strong>
          </div>
        </div>
        <i className="banner-rod right" aria-hidden="true" />
      </div>
    </div>
  );
}

export function UltimateCutIn({
  portraitSrc,
  name,
  technique = 'RASENGAN',
  kanji = '螺旋',
  variant = 'ultimate',
  isUR = false,
}: {
  portraitSrc?: string;
  name: string;
  technique?: string;
  kanji?: string;
  variant?: ImpactVariant;
  isUR?: boolean;
}) {
  return (
    <div
      className={`ultimate-cutin cutin-${variant.toLowerCase()} ${isUR ? 'is-ur-fullscreen' : ''}`}
      aria-hidden="true"
    >
      <div className="cutin-backdrop" />
      {isUR && (
        <>
          <div className="cutin-ur-beams" />
          <div className="cutin-ur-kanji-burst">{kanji}</div>
        </>
      )}
      <div className="cutin-band">
        <div className="cutin-speedlines" />
        {portraitSrc ? (
          <img
            src={portraitSrc}
            alt=""
            className="cutin-portrait"
            decoding="sync"
          />
        ) : null}
        <div className="cutin-copy">
          {isUR && <span className="cutin-ur-badge">★ TECHNIQUE MYTHIQUE UR ★</span>}
          <small>{name}</small>
          <strong>{technique}</strong>
        </div>
        <em className="cutin-kanji">{kanji}</em>
      </div>
      <div className="cutin-slash-edge top" />
      <div className="cutin-slash-edge bottom" />
    </div>
  );
}