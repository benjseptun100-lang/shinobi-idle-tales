import { useState } from 'react';
import { ArrowLeftRight, ArrowUp, Crown, Scale, Shield, Sparkles, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { ELEMENT_WEAKNESS, getTranscendenceBonuses, type ElementName, type Ninja } from '@/src/lib/game';
import { getNinjaTalentBonuses } from '@/src/lib/talents';
import { NinjaPortrait as Portrait } from './ninja-portrait';

function effectiveNinjaPower(n: Ninja): number {
  const t = getNinjaTalentBonuses(n).powerPct;
  const tr = getTranscendenceBonuses(n).powerPct;
  return Math.round(n.power * (1 + (t + tr) / 100));
}

export function NinjaCompareModal({
  open,
  ninjas,
  onClose,
}: {
  open: boolean;
  ninjas: Ninja[];
  onClose: () => void;
}) {
  const [leftId, setLeftId] = useState<number>(() => ninjas[0]?.id ?? 0);
  const [rightId, setRightId] = useState<number>(() => ninjas[1]?.id ?? ninjas[0]?.id ?? 0);

  if (!open || ninjas.length === 0) return null;

  const left = ninjas.find((n) => n.id === leftId) ?? ninjas[0];
  const right = ninjas.find((n) => n.id === rightId) ?? ninjas[1] ?? ninjas[0];

  const leftPow = effectiveNinjaPower(left);
  const rightPow = effectiveNinjaPower(right);
  const powDiff = leftPow - rightPow;
  const leftTr = getTranscendenceBonuses(left);
  const rightTr = getTranscendenceBonuses(right);
  const leftTal = getNinjaTalentBonuses(left);
  const rightTal = getNinjaTalentBonuses(right);

  const leftBeatsRight = ELEMENT_WEAKNESS[right.element as ElementName] === left.element;
  const rightBeatsLeft = ELEMENT_WEAKNESS[left.element as ElementName] === right.element;

  const rows: { label: string; a: string | number; b: string | number; win: 'a' | 'b' | 'tie' }[] = [
    {
      label: 'Puissance effective',
      a: leftPow.toLocaleString('fr-FR'),
      b: rightPow.toLocaleString('fr-FR'),
      win: leftPow > rightPow ? 'a' : rightPow > leftPow ? 'b' : 'tie',
    },
    {
      label: 'Puissance de base',
      a: left.power.toLocaleString('fr-FR'),
      b: right.power.toLocaleString('fr-FR'),
      win: left.power > right.power ? 'a' : right.power > left.power ? 'b' : 'tie',
    },
    {
      label: 'Niveau',
      a: left.level,
      b: right.level,
      win: left.level > right.level ? 'a' : right.level > left.level ? 'b' : 'tie',
    },
    {
      label: 'Éveils (doublons)',
      a: left.grade ?? 0,
      b: right.grade ?? 0,
      win: (left.grade ?? 0) > (right.grade ?? 0) ? 'a' : (right.grade ?? 0) > (left.grade ?? 0) ? 'b' : 'tie',
    },
    {
      label: 'Bonus talents',
      a: `+${leftTal.powerPct} %`,
      b: `+${rightTal.powerPct} %`,
      win: leftTal.powerPct > rightTal.powerPct ? 'a' : rightTal.powerPct > leftTal.powerPct ? 'b' : 'tie',
    },
    {
      label: 'Transcendance UR',
      a: leftTr.rank > 0 ? `${leftTr.crest} (+${leftTr.powerPct} %)` : '—',
      b: rightTr.rank > 0 ? `${rightTr.crest} (+${rightTr.powerPct} %)` : '—',
      win: leftTr.rank > rightTr.rank ? 'a' : rightTr.rank > leftTr.rank ? 'b' : 'tie',
    },
  ];

  return (
    <div className="sg-backdrop" role="dialog" aria-modal="true" aria-label="Comparateur de shinobis" onClick={onClose}>
      <div className="sg-modal ncmp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sg-head">
          <div>
            <span className="eyebrow">
              <Scale size={12} /> Analyse côte à côte
            </span>
            <h2>Comparateur de shinobis</h2>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Fermer le comparateur">
            <X size={16} />
          </Button>
        </div>

        <div className="ncmp-pickers">
          <select
            aria-label="Premier shinobi"
            value={left.id}
            onChange={(e) => setLeftId(Number(e.target.value))}
          >
            {ninjas.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name} ({n.rarity} · Niv. {n.level})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="ncmp-swap-btn"
            onClick={() => {
              const a = left.id;
              setLeftId(right.id);
              setRightId(a);
            }}
            aria-label="Inverser les deux shinobis"
          >
            <ArrowLeftRight size={15} />
          </button>
          <select
            aria-label="Second shinobi"
            value={right.id}
            onChange={(e) => setRightId(Number(e.target.value))}
          >
            {ninjas.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name} ({n.rarity} · Niv. {n.level})
              </option>
            ))}
          </select>
        </div>

        <div className="ncmp-cards">
          <div className={`ncmp-hero ${powDiff > 0 ? 'is-lead' : ''}`}>
            <Portrait ninja={left} />
            <strong>{left.name} {powDiff > 0 && <Crown size={13} className="inline text-primary" />}</strong>
            <small>{left.rarity} · {left.element} · {left.role}</small>
          </div>
          <div className="ncmp-vs">
            <strong>VS</strong>
            {leftBeatsRight ? (
              <small className="is-a">{left.element} bat {right.element}</small>
            ) : rightBeatsLeft ? (
              <small className="is-b">{right.element} bat {left.element}</small>
            ) : (
              <small>Neutre</small>
            )}
          </div>
          <div className={`ncmp-hero ${powDiff < 0 ? 'is-lead' : ''}`}>
            <Portrait ninja={right} />
            <strong>{right.name} {powDiff < 0 && <Crown size={13} className="inline text-primary" />}</strong>
            <small>{right.rarity} · {right.element} · {right.role}</small>
          </div>
        </div>

        <div className="ncmp-table">
          {rows.map((r) => (
            <div key={r.label} className="ncmp-row">
              <strong className={r.win === 'a' ? 'is-win' : ''}>{r.a}</strong>
              <span>{r.label}</span>
              <strong className={r.win === 'b' ? 'is-win' : ''}>{r.b}</strong>
            </div>
          ))}
        </div>

        <div className="ncmp-verdict">
          {powDiff === 0 ? (
            <>
              <Shield size={14} /> Égalité parfaite en puissance effective !
            </>
          ) : (
            <>
              {powDiff > 0 ? <ArrowUp size={14} /> : <Sparkles size={14} />}
              <strong>{powDiff > 0 ? left.name : right.name}</strong> mène de{' '}
              <strong>+{Math.abs(powDiff).toLocaleString('fr-FR')}</strong> puissance effective.
            </>
          )}
        </div>
      </div>
    </div>
  );
}
