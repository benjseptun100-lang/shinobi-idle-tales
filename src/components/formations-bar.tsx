import { Bookmark, Layers } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { Ninja } from '@/src/lib/game';
import {
  FORMATION_SLOTS,
  type FormationSlotId,
  type FormationStore,
} from '@/src/lib/formations';
import { ninjaPortraits } from './ninja-portrait';

export function FormationsBar({
  formations,
  allNinjas,
  activeTeam,
  busy,
  onSave,
  onLoad,
}: {
  formations: FormationStore;
  allNinjas: Ninja[];
  activeTeam: Ninja[];
  busy: boolean;
  onSave: (slot: FormationSlotId) => void;
  onLoad: (slot: FormationSlotId, ids: number[]) => void;
}) {
  const activeIdsKey = activeTeam
    .slice(0, 4)
    .map((n) => n.id)
    .join(',');

  return (
    <div className="formations-bar" aria-label="Formations d'équipe sauvegardées">
      <div className="form-bar-label">
        <Layers size={14} className="text-primary" />
        <span>Formations</span>
      </div>
      <div className="form-slots-grid">
        {FORMATION_SLOTS.map((slot) => {
          const saved = formations[slot.id];
          const members = saved
            ? saved.ids
                .map((id) => allNinjas.find((n) => n.id === id))
                .filter((n): n is Ninja => Boolean(n))
            : [];
          const isCurrent =
            saved && members.length === 4 && saved.ids.join(',') === activeIdsKey;

          return (
            <div
              key={slot.id}
              className={`form-slot-card ${isCurrent ? 'is-current' : ''}`}
            >
              <div className="form-slot-top">
                <span className="form-slot-kanji" aria-hidden="true">
                  {slot.kanji}
                </span>
                <div className="form-slot-meta">
                  <strong>{slot.label}</strong>
                  <small>{saved ? `${members.length}/4 prêts` : slot.hint}</small>
                </div>
                {members.length > 0 && (
                  <div className="form-mini-avatars" aria-hidden="true">
                    {members.map((m) => (
                      <img key={m.id} src={ninjaPortraits[m.portrait]} alt="" />
                    ))}
                  </div>
                )}
              </div>
              <div className="form-slot-actions">
                <Button
                  size="sm"
                  variant={isCurrent ? 'secondary' : 'default'}
                  disabled={busy || !saved || members.length < 4 || Boolean(isCurrent)}
                  onClick={() => saved && onLoad(slot.id, saved.ids)}
                >
                  {isCurrent ? 'Active' : 'Charger'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy || activeTeam.length < 4}
                  onClick={() => onSave(slot.id)}
                  title={`Enregistrer l'escouade actuelle dans ${slot.label}`}
                >
                  <Bookmark size={12} />
                  Sauver
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
