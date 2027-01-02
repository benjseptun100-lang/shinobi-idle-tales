import { useState } from 'react';
import { BookOpen, Check, Lock, Palette, Sparkles } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { ninjaCatalog, type Ninja } from '@/src/lib/game';
import {
  CLAN_SEALS,
  SEAL_RING_COLORS,
  getClanSealDef,
  getSealRingCss,
  type ClanCosmetics,
} from '@/src/lib/clan-seals';
import { getCaptainPassive } from '@/src/lib/captain-passives';
import { getShinobiLore } from '@/src/lib/shinobi-lore';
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
  const [dossierNinja, setDossierNinja] = useState<Ninja | null>(null);
  const unlockedPortraits = new Set(ownedNinjas.map((n) => n.portrait));
  const selectedPortrait = cosmetics.portraitIndex;
  const seal = getClanSealDef(cosmetics.sealId);
  const ring = getSealRingCss(cosmetics.ringColor);

  const dossierLore = dossierNinja ? getShinobiLore(dossierNinja.portrait) : null;
  const dossierPassive = dossierNinja ? getCaptainPassive(dossierNinja) : null;
  const dossierUnlocked = dossierNinja ? unlockedPortraits.has(dossierNinja.portrait) : false;
  const dossierActive = dossierNinja
    ? selectedPortrait === dossierNinja.portrait ||
      (selectedPortrait === null && ownedNinjas[0]?.portrait === dossierNinja.portrait)
    : false;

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
          <span className="eyebrow">Sceau actif</span>
          <h3>
            <Sparkles size={15} className="inline mr-1.5 text-primary" />
            {seal.label}
          </h3>
          <p>{unlockedPortraits.size}/{ninjaCatalog.length} shinobis débloqués</p>
        </div>
        <ClanSealBadge cosmetics={cosmetics} size="lg" />
      </div>

      <div className="gallery-block">
        <span className="eyebrow">Galerie & fiches shinobi</span>
        <div className="gallery-portraits-grid">
          {ninjaCatalog.map((tpl) => {
            const unlocked = unlockedPortraits.has(tpl.portrait);
            const active =
              selectedPortrait === tpl.portrait ||
              (selectedPortrait === null && ownedNinjas[0]?.portrait === tpl.portrait);
            return (
              <div
                key={tpl.id}
                className={`gp-tile-wrap rarity-frame-${tpl.rarity.toLowerCase()}`}
              >
                <button
                  type="button"
                  className={`gp-tile ${unlocked ? '' : 'is-locked'} ${active ? 'is-active' : ''}`}
                  onClick={() => setDossierNinja(tpl)}
                  aria-label={`Ouvrir la fiche de ${tpl.name}${unlocked ? (active ? ' (actif)' : '') : ' (verrouillé)'}`}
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
                  <span className="gp-rarity-dot">{tpl.rarity}</span>
                  <small>{tpl.name}</small>
                </button>
                <button
                  type="button"
                  className="gp-info-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDossierNinja(tpl);
                  }}
                  aria-label={`Fiche ${tpl.name}`}
                >
                  <BookOpen size={11} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="gallery-block">
        <span className="eyebrow">Sceaux de clan</span>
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
            Anneau :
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

      <Dialog open={Boolean(dossierNinja)} onOpenChange={(open) => { if (!open) setDossierNinja(null); }}>
        <DialogContent className="game-modal shinobi-dossier-dialog">
          {dossierNinja && dossierLore && dossierPassive && (
            <>
              <DialogHeader>
                <DialogTitle className="modal-title flex items-center gap-2 flex-wrap">
                  <span className={`dossier-rarity rarity-${dossierNinja.rarity.toLowerCase()}`}>
                    {dossierNinja.rarity}
                  </span>
                  <span>{dossierNinja.name}</span>
                  <span className="dossier-kanji-pill">{dossierLore.kanji}</span>
                </DialogTitle>
                <DialogDescription>
                  {dossierLore.title} · {dossierLore.origin} · {dossierNinja.element}
                </DialogDescription>
              </DialogHeader>

              <div className="dossier-body">
                <div className={`dossier-portrait-frame rarity-${dossierNinja.rarity.toLowerCase()} ${dossierUnlocked ? '' : 'is-locked'}`}>
                  <img src={ninjaPortraits[dossierNinja.portrait]} alt={dossierNinja.name} />
                  {!dossierUnlocked && (
                    <span className="dossier-lock-pill">
                      <Lock size={12} /> À invoquer
                    </span>
                  )}
                </div>

                <div className="dossier-meta">
                  <p className="dossier-lore">{dossierLore.lore}</p>

                  <div className="dossier-stats-grid">
                    <div>
                      <small>Technique</small>
                      <strong>{dossierLore.signature}</strong>
                    </div>
                    <div>
                      <small>Rôle</small>
                      <strong>{dossierNinja.role}</strong>
                    </div>
                    <div>
                      <small>Aura capitaine</small>
                      <strong>{dossierPassive.title}</strong>
                    </div>
                    <div>
                      <small>Bonus</small>
                      <strong>{dossierPassive.shortDesc}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="dossier-footer">
                <Button variant="ghost" onClick={() => setDossierNinja(null)}>
                  Fermer
                </Button>
                <Button
                  disabled={!dossierUnlocked || dossierActive}
                  onClick={() => {
                    if (!dossierNinja) return;
                    onChange({ ...cosmetics, portraitIndex: dossierNinja.portrait });
                    setDossierNinja(null);
                  }}
                >
                  {dossierActive ? (
                    <>
                      <Check size={14} /> Portrait actif
                    </>
                  ) : dossierUnlocked ? (
                    'Équiper ce portrait'
                  ) : (
                    <>
                      <Lock size={14} /> Verrouillé
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
