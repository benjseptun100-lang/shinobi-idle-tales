import { useState } from 'react';
import { Check, Lock, MapPin, Shield, Swords } from 'lucide-react';
import forest from '@/src/assets/forest-battle-refined.png';
import twilightArena from '@/src/assets/images/battle_arena_twilight_1798250658506.jpg';
import moonlitBridge from '@/src/assets/images/arena_moonlit_bridge_1798252152636.jpg';
import arenaVolcanicShrineAsset from "@/src/assets/images/arena_volcanic_shrine_1798824888171.jpg.asset.json";
const arenaVolcanicShrine = arenaVolcanicShrineAsset.url;
import arenaFrozenPeakAsset from "@/src/assets/images/arena_frozen_peak_1798824888785.jpg.asset.json";
const arenaFrozenPeak = arenaFrozenPeakAsset.url;
import arenaSkyCitadelAsset from "@/src/assets/images/arena_sky_citadel_1798919352255.jpg.asset.json";
const arenaSkyCitadel = arenaSkyCitadelAsset.url;
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import { CAMPAIGN, ROGUES, SPIRITS, type GameState } from '@/src/lib/game';
import { buildCampaignEncounter } from '@/src/lib/campaign-battles';

const ZONES = [
  { chapter: 1, name: 'Vallée de l’Herbe', kanji: '草', x: 24, y: 92, accent: 'jade', art: forest },
  { chapter: 2, name: 'Terres du Fleuve', kanji: '川', x: 186, y: 162, accent: 'azure', art: twilightArena },
  { chapter: 3, name: 'Crête du Tonnerre', kanji: '峰', x: 24, y: 274, accent: 'gold', art: moonlitBridge },
  { chapter: 4, name: 'Désert de Sel', kanji: '塩', x: 186, y: 344, accent: 'gold', art: arenaVolcanicShrine },
  { chapter: 5, name: 'Marais d’Argile', kanji: '泥', x: 24, y: 456, accent: 'crimson', art: arenaFrozenPeak },
  { chapter: 6, name: 'Terres Cendrées', kanji: '灰', x: 186, y: 526, accent: 'crimson', art: arenaSkyCitadel },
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
  const activeCleared = Math.max(
    0,
    Math.min(CHAPTER_SIZE, progress - (activeZone.chapter - 1) * CHAPTER_SIZE)
  );

  return (
    <section className="world-map-interactive is-luminous" aria-label="Atlas interactif du monde shinobi">
      <div className="section-heading">
        <h2>
          <MapPin size={16} className="inline mr-1.5 align-text-bottom text-primary" />
          Atlas du monde shinobi
        </h2>
        <span>{progress}/{CAMPAIGN.length} étapes · {sealed.length}/{SPIRITS.length} esprits</span>
      </div>

      {/* Animated Visual Region Card Strip */}
      <div className="world-zones-strip" role="tablist" aria-label="Régions du monde">
        {ZONES.map((zone) => {
          const start = (zone.chapter - 1) * CHAPTER_SIZE + 1;
          const cleared = Math.max(0, Math.min(CHAPTER_SIZE, progress - start + 1));
          const isSelected = selectedChapter === zone.chapter;
          const isUnlocked = zone.chapter <= activeChapter;
          return (
            <button
              key={zone.chapter}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`world-zone-card accent-${zone.accent} ${isSelected ? 'is-selected' : ''} ${!isUnlocked ? 'is-locked' : ''}`}
              onClick={() => setSelectedChapter(zone.chapter)}
            >
              <img src={zone.art} alt={zone.name} loading="lazy" />
              <div className="wzc-veil" aria-hidden="true" />
              <span className="wzc-kanji" aria-hidden="true">{zone.kanji}</span>
              <div className="wzc-copy">
                <small>Chap. {zone.chapter}</small>
                <strong>{zone.name}</strong>
                <div className="wzc-bar">
                  <i style={{ width: `${(cleared / CHAPTER_SIZE) * 100}%` }} />
                </div>
              </div>
              {cleared >= CHAPTER_SIZE && (
                <span className="wzc-done" aria-label="Terminé">
                  <Check size={11} />
                </span>
              )}
              {!isUnlocked && (
                <span className="wzc-lock" aria-hidden="true">
                  <Lock size={12} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="world-atlas-grid">
        {/* Left: Interactive Chapter Trail SVG */}
        <div className="world-map-canvas">
          <svg viewBox="0 0 360 660" role="img" aria-label="Carte interactive des 6 chapitres">
            <defs>
              <linearGradient id="atlas-trail-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.95" />
                <stop offset="100%" stopColor="var(--chakra)" stopOpacity="0.55" />
              </linearGradient>
            </defs>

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
              <text x={14} y={18}>炎 {sealed.length}/{SPIRITS.length} esprits</text>
            </g>
            <g className="hunt-chip" transform="translate(186 622)">
              <rect width={156} height={28} rx={14} />
              <text x={14} y={18}>眼 {captured.length}/{ROGUES.length} réprouvés</text>
            </g>
          </svg>
        </div>

        {/* Right: Selected Chapter Illustrated Preview + Stage Drawer */}
        <aside className="world-chapter-drawer">
          <div className="drawer-hero-art">
            <img src={activeZone.art} alt={activeZone.name} />
            <div className="panel-art-veil" aria-hidden="true" />
            <div className="drawer-hero-caption">
              <span className="drawer-kanji" aria-hidden="true">{activeZone.kanji}</span>
              <div>
                <span className="eyebrow">Chapitre {activeZone.chapter} · {activeCleared}/{CHAPTER_SIZE}</span>
                <h3>{activeZone.name}</h3>
              </div>
            </div>
          </div>

          <Progress value={(activeCleared / CHAPTER_SIZE) * 100} className="h-1.5" />

          <div className="drawer-stages">
            {chapterNodes.map((node) => {
              const cleared = node.id <= progress;
              const current = node.id === progress + 1;
              const enc = buildCampaignEncounter(node);
              return (
                <div
                  key={node.id}
                  className={`drawer-stage-row ${cleared ? 'cleared' : current ? 'current is-shimmer' : 'locked'}`}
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
