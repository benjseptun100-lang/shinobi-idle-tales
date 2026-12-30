import { Check, Lock, Palette, Sparkles } from 'lucide-react';
import { ninjaCatalog, type Ninja } from '@/src/lib/game';
import {
  CLAN_SEALS,
  SEAL_RING_COLORS,
  getClanSealDef,
  getSealRingCss,
  type ClanCosmetics,
} from '@/src/lib/clan-seals';
import { ninjaPortraits } from './ninja-portrait';

export function ClanSealBadge({
  cosmetics,
  size = 'md',
}: {
  cosmetics: ClanCosmetics;
  size?: 'sm' | 'md' | 'lg';
}) {
  const seal = getClanSealDef(cosmetics.sealId);
  const ring = getSealRingCss(cosmetics.ringColor);
  return (
    <span
      className={`clan-seal-badge size-${size}`}
      style={{ '--seal-ring': ring } as React.CSSProperties}
      aria-label={`Sceau ${seal.label}`}
      title={`${seal.label} · ${seal.motto}`}
    >
      <em>{seal.kanji}</em>
    </span>
  );
}

export function PortraitGalleryPanel({
  ownedNinjas,
  cosmetics,
  onChange,
}: {
  ownedNinjas: Ninja[];
  cosmetics: ClanCosmetics;
  onChange: (next: ClanCosmetics) => void;
}) {
  const unlockedPortraits = new Set(ownedNinjas.map((n) => n.portrait));
  const selectedPortrait = cosmetics.portraitIndex;
  const seal = getClanSealDef(cosmetics.sealId);
  const ring = getSealRingCss(cosmetics.ringColor);

  return (
    <section className="gallery-panel" aria-label="Galerie de portraits et sceaux de clan">
      <div className="gallery-preview-card">
        <div
          className="gallery-avatar-frame"
          style={{ '--seal-ring': ring } as React.CSSProperties}
        >
          <img
            src={
              ninjaPortraits[
                selectedPortrait !== null ? selectedPortrait : (ownedNinjas[0]?.portrait ?? 0)
              ]
            }
            alt="Portrait actif"
          />
        </div>
        <div className="gallery-preview-meta">
          <span className="eyebrow">Identité personnalisée</span>
          <h3>
            <Sparkles size={15} className="inline mr-1.5 text-primary" />
            Sceau de {seal.label}
          </h3>
          <p>{seal.motto} · {unlockedPortraits.size}/{ninjaCatalog.length} portraits débloqués</p>
        </div>
        <ClanSealBadge cosmetics={cosmetics} size="lg" />
      </div>

      <div className="gallery-block">
        <span className="eyebrow">Galerie des portraits</span>
        <div className="gallery-portraits-grid">
          {ninjaCatalog.map((tpl) => {
            const unlocked = unlockedPortraits.has(tpl.portrait);
            const active =
              selectedPortrait === tpl.portrait ||
              (selectedPortrait === null && ownedNinjas[0]?.portrait === tpl.portrait);
            return (
              <button
                key={tpl.id}
                type="button"
                className={`gp-tile ${unlocked ? '' : 'is-locked'} ${active ? 'is-active' : ''}`}
                disabled={!unlocked}
                onClick={() => onChange({ ...cosmetics, portraitIndex: tpl.portrait })}
                aria-label={`${tpl.name}${unlocked ? (active ? ' (sélectionné)' : '') : ' (verrouillé)'}`}
              >
                <img src={ninjaPortraits[tpl.portrait]} alt={tpl.name} />
                {!unlocked && (
                  <span className="gp-lock" aria-hidden="true">
                    <Lock size={14} />
                  </span>
                )}
                {active && (
                  <span className="gp-check" aria-hidden="true">
                    <Check size={12} />
                  </span>
                )}
                <small>{tpl.name}</small>
              </button>
            );
          })}
        </div>
      </div>

      <div className="gallery-block">
        <span className="eyebrow">Sceaux de clan personnalisables</span>
        <div className="gallery-seals-grid">
          {CLAN_SEALS.map((s) => {
            const active = cosmetics.sealId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                className={`gs-tile ${active ? 'is-active' : ''}`}
                style={{ '--seal-ring': ring } as React.CSSProperties}
                onClick={() => onChange({ ...cosmetics, sealId: s.id })}
                aria-pressed={active}
              >
                <em>{s.kanji}</em>
                <strong>{s.label}</strong>
              </button>
            );
          })}
        </div>

        <div className="gallery-ring-row">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Palette size={13} />
            Couleur de l’anneau :
          </span>
          <div className="gallery-ring-swatches">
            {SEAL_RING_COLORS.map((c) => {
              const active = cosmetics.ringColor === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`gr-swatch ${active ? 'is-active' : ''}`}
                  style={{ background: c.css }}
                  onClick={() => onChange({ ...cosmetics, ringColor: c.id })}
                  aria-label={`Anneau ${c.label}`}
                  aria-pressed={active}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
