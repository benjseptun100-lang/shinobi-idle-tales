import { useState } from 'react';
import { Check, Lock, MapPin, Shield, Swords } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { CAMPAIGN, ROGUES, SPIRITS, type GameState } from '@/src/lib/game';
import { buildCampaignEncounter } from '@/src/lib/campaign-battles';

const ZONES = [
  { chapter: 1, name: 'Vallée de l’Herbe', kanji: '草', x: 24, y: 92, accent: 'jade' },
  { chapter: 2, name: 'Terres du Fleuve', kanji: '川', x: 186, y: 162, accent: 'azure' },
  { chapter: 3, name: 'Crête du Tonnerre', kanji: '峰', x: 24, y: 274, accent: 'gold' },
  { chapter: 4, name: 'Désert de Sel', kanji: '塩', x: 186, y: 344, accent: 'gold' },
  { chapter: 5, name: 'Marais d’Argile', kanji: '泥', x: 24, y: 456, accent: 'crimson' },
  { chapter: 6, name: 'Terres Cendrées', kanji: '灰', x: 186, y: 526, accent: 'crimson' },
] as const;

const CHAPTER_SIZE = 5;

export function WorldMap({
  state,
  onSelectStage,
}: {
  state: GameState;
  onSelectStage?: (nodeId: number) => void;
}) {
  const progress = state.campaign?.progress ?? 0;
  const activeChapter = Math.min(ZONES.length, Math.floor(progress / CHAPTER_SIZE) + 1);
  const [selectedChapter, setSelectedChapter] = useState<number>(activeChapter);

  const villageLevel =
    (state.rpg.buildings.dojo ?? 1) +
    (state.rpg.buildings.forge ?? 1) +
    (state.rpg.buildings.tower ?? 1) +
    (state.rpg.buildings.grenier ?? 1) +
    (state.rpg.buildings.bibliotheque ?? 1) +
    (state.rpg.buildings.sanctuaire ?? 1);
  const sealed = state.hunts?.spirits ?? [];
  const captured = state.hunts?.rogues ?? [];
  const trail = ZONES.map((z) => `${z.x + 75} ${z.y + 40}`).join(' L ');

  const chapterNodes = CAMPAIGN.filter((n) => n.chapter === selectedChapter);
  const activeZone = ZONES.find((z) => z.chapter === selectedChapter) ?? ZONES[0]!;

  return (
    <section className="world-map-interactive" aria-label="Atlas interactif du monde shinobi">
      <div className="section-heading">
        <h2>
          <MapPin size={16} className="inline mr-1.5 align-text-bottom text-primary" />
          Atlas du monde shinobi
        </h2>
        <span>{progress}/{CAMPAIGN.length} étapes accomplies</span>
      </div>

      <div className="world-atlas-grid">
        {/* Left: Interactive Chapter Trail SVG */}
        <div className="world-map-canvas">
          <svg viewBox="0 0 360 660" role="img" aria-label="Carte interactive des 6 chapitres">
            <defs>
              <linearGradient id="atlas-trail-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.9" />
                <stop offset="100%" stopColor="var(--chakra)" stopOpacity="0.5" />
              </linearGradient>
            </defs>

            {/* Village home node */}
            <path className="zone-trail" d={`M 180 56 L ${trail}`} stroke="url(#atlas-trail-grad)" />

            <g className="map-village">
              <circle cx={180} cy={36} r={19} />
              <text x={180} y={42}>里</text>
              <text className="zone-sub" x={180} y={69} textAnchor="middle">
                Konoha · Niv. {villageLevel}
              </text>
            </g>

            {ZONES.map((zone) => {
              const start = (zone.chapter - 1) * CHAPTER_SIZE + 1;
              const cleared = Math.max(0, Math.min(CHAPTER_SIZE, progress - start + 1));
              const isCurrent = activeChapter === zone.chapter;
              const isSelected = selectedChapter === zone.chapter;
              const isUnlocked = zone.chapter <= activeChapter;

              return (
                <g
                  key={zone.chapter}
                  className={`map-zone interactive-zone ${isSelected ? 'is-selected' : ''} ${!isUnlocked ? 'is-locked' : ''}`}
                  data-current={isCurrent}
                  role="button"
                  tabIndex={0}
                  aria-label={`Chapitre ${zone.chapter} : ${zone.name} (${cleared}/${CHAPTER_SIZE} étapes)`}
                  onClick={() => setSelectedChapter(zone.chapter)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedChapter(zone.chapter);
                    }
                  }}
                >
                  <rect x={zone.x} y={zone.y} width={150} height={80} rx={16} />
                  <text className="zone-kanji" x={zone.x + 14} y={zone.y + 34}>
                    {zone.kanji}
                  </text>
                  <text className="zone-name" x={zone.x + 44} y={zone.y + 27}>
                    Chapitre {zone.chapter}
                  </text>
                  <text className="zone-sub" x={zone.x + 44} y={zone.y + 43}>
                    {zone.name}
                  </text>
                  <text className="zone-sub" x={zone.x + 44} y={zone.y + 60}>
                    {cleared}/{CHAPTER_SIZE}
                  </text>
                  {Array.from({ length: CHAPTER_SIZE }, (_, d) => (
                    <circle
                      key={d}
                      className={`zone-dot ${d < cleared ? 'done' : ''} ${d === CHAPTER_SIZE - 1 ? 'boss' : ''}`}
                      cx={zone.x + 92 + d * 10}
                      cy={zone.y + 57}
                      r={d === CHAPTER_SIZE - 1 ? 4.5 : 3.5}
                    />
                  ))}
                </g>
              );
            })}

            <g className="hunt-chip" transform="translate(18 622)">
              <rect width={156} height={28} rx={14} />
              <text x={14} y={18}>炎 {sealed.length}/{SPIRITS.length} esprits scellés</text>
            </g>
            <g className="hunt-chip" transform="translate(186 622)">
              <rect width={156} height={28} rx={14} />
              <text x={14} y={18}>眼 {captured.length}/{ROGUES.length} réprouvés</text>
            </g>
          </svg>
        </div>

        {/* Right: Selected Chapter Interactive Stage Drawer */}
        <aside className="world-chapter-drawer">
          <div className="drawer-head">
            <span className="drawer-kanji" aria-hidden="true">{activeZone.kanji}</span>
            <div>
              <span className="eyebrow">Chapitre {activeZone.chapter}</span>
              <h3>{activeZone.name}</h3>
            </div>
          </div>

          <div className="drawer-stages">
            {chapterNodes.map((node) => {
              const cleared = node.id <= progress;
              const current = node.id === progress + 1;
              const enc = buildCampaignEncounter(node);
              return (
                <div
                  key={node.id}
                  className={`drawer-stage-row ${cleared ? 'cleared' : current ? 'current' : 'locked'}`}
                >
                  <div className="drawer-stage-info">
                    <strong>
                      {node.boss ? 'Boss · ' : ''}
                      {node.id}. {node.name}
                    </strong>
                    <small>
                      {enc.kanji} {enc.element} · Faib. {enc.weakness} ·{' '}
                      <Shield size={10} className="inline" /> {node.need.toLocaleString('fr-FR')}
                    </small>
                  </div>
                  {onSelectStage && (current || cleared) ? (
                    <Button
                      size="sm"
                      variant={current ? 'default' : 'secondary'}
                      onClick={() => onSelectStage(node.id)}
                    >
                      {current ? <Swords size={13} /> : <Check size={13} />}
                      {current ? 'Combattre' : 'Rejouer'}
                    </Button>
                  ) : cleared ? (
                    <Check size={16} className="text-success shrink-0" />
                  ) : (
                    <Lock size={15} className="text-muted-foreground shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}
