import { useState } from 'react';
import { ArrowRight, Check, Sparkles, Swords } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import {
  ELEMENT_WEAKNESS,
  SKILLS,
  getTeamSynergies,
  type ElementName,
  type Ninja,
} from '@/src/lib/game';

const ELEMENTS: ElementName[] = ['Feu', 'Vent', 'Foudre', 'Terre', 'Taijutsu'];

const ALL_SYNERGIES = [
  { label: 'Ardeur Écarlate', rule: '2+ shinobis Feu', bonusPct: 6 },
  { label: 'Célérité d’Éclair', rule: '2+ shinobis Foudre', bonusPct: 6 },
  { label: 'Bastion Tellurique', rule: '2+ shinobis Terre', bonusPct: 5 },
  { label: 'Courant d’Azur', rule: '2+ shinobis Vent', bonusPct: 6 },
  { label: 'Corps d’Acier', rule: '2+ shinobis Taijutsu', bonusPct: 6 },
  { label: 'Harmonie des 4 Voies', rule: '4 éléments distincts', bonusPct: 12 },
  { label: 'Élite du Village', rule: '3+ shinobis SSR / UR', bonusPct: 8 },
  { label: 'Formation Équilibrée', rule: '3+ rôles distincts', bonusPct: 5 },
];

export function SynergyGuideModal({
  open,
  onOpenChange,
  activeTeam,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeTeam: Ninja[];
}) {
  const [selectedEl, setSelectedEl] = useState<ElementName>('Feu');
  const activeSynergies = getTeamSynergies(activeTeam);
  const activeNames = new Set(activeSynergies.map((s) => s.label));
  const totalBonus = activeSynergies.reduce((sum, s) => sum + s.bonusPct, 0);

  const beats = ELEMENTS.find((el) => ELEMENT_WEAKNESS[el] === selectedEl) ?? 'Vent';
  const weakTo = ELEMENT_WEAKNESS[selectedEl];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="game-modal synergy-guide-modal">
        <DialogHeader>
          <DialogTitle className="modal-title">Guide des synergies & faiblesses</DialogTitle>
          <DialogDescription>
            Touchez un élément pour voir ses avantages (+25 % dégâts jutsu) et suivez vos bonus d’équipe.
          </DialogDescription>
        </DialogHeader>

        <div className="sg-section">
          <span className="eyebrow">Cycle élémentaire</span>
          <div className="sg-elements-row" role="tablist" aria-label="Sélection d'élément">
            {ELEMENTS.map((el) => {
              const active = selectedEl === el;
              return (
                <button
                  key={el}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-element={el}
                  className={`sg-el-btn ${active ? 'is-active' : ''}`}
                  onClick={() => setSelectedEl(el)}
                >
                  <em>{SKILLS[el]?.kanji}</em>
                  <span>{el}</span>
                </button>
              );
            })}
          </div>

          <div className="sg-matchup-card" data-element={selectedEl}>
            <div className="sg-match-pill win">
              <small>Fort contre (+25 %)</small>
              <strong>
                {SKILLS[beats]?.kanji} {beats}
              </strong>
            </div>
            <ArrowRight size={16} className="text-muted-foreground shrink-0" />
            <div className="sg-match-pill self">
              <small>Jutsu d’équipe</small>
              <strong>{SKILLS[selectedEl]?.name}</strong>
            </div>
            <ArrowRight size={16} className="text-muted-foreground shrink-0" />
            <div className="sg-match-pill lose">
              <small>Vulnérable face à</small>
              <strong>
                {SKILLS[weakTo]?.kanji} {weakTo}
              </strong>
            </div>
          </div>
        </div>

        <div className="sg-section">
          <div className="sg-syn-head">
            <span className="eyebrow flex items-center gap-1">
              <Sparkles size={12} />
              Synergies d’équipe
            </span>
            <strong className="text-primary text-xs">
              <Swords size={12} className="inline mr-1" />
              +{totalBonus} % actif
            </strong>
          </div>
          <div className="sg-syn-list">
            {ALL_SYNERGIES.map((syn) => {
              const isActive = activeNames.has(syn.label);
              return (
                <div key={syn.label} className={`sg-syn-row ${isActive ? 'is-active' : ''}`}>
                  <span className="sg-syn-check" aria-hidden="true">
                    {isActive ? <Check size={12} /> : null}
                  </span>
                  <div className="sg-syn-meta">
                    <strong>{syn.label}</strong>
                    <small>{syn.rule}</small>
                  </div>
                  <em className="sg-syn-pct">+{syn.bonusPct} %</em>
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
