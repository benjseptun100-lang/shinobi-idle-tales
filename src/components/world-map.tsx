import { CAMPAIGN, ROGUES, SPIRITS, type GameState } from '@/lib/game';

const zones = [
  { chapter: 1, name: 'Vallée de l’Herbe', kanji: '草', x: 36, y: 96 },
  { chapter: 2, name: 'Terres du Fleuve', kanji: '川', x: 174, y: 168 },
  { chapter: 3, name: 'Crête du Tonnerre', kanji: '峰', x: 36, y: 296 },
  { chapter: 4, name: 'Désert de Sel', kanji: '塩', x: 174, y: 380 },
  { chapter: 5, name: 'Marais d’Argile', kanji: '泥', x: 36, y: 502 },
  { chapter: 6, name: 'Terres Cendrées', kanji: '灰', x: 174, y: 592 },
];
const CHAPTER_SIZE = 5;

export function WorldMap({ state }: { state: GameState }) {
  const progress = state.campaign?.progress ?? 0;
  const villageLevel = (state.rpg.buildings.dojo ?? 1) + (state.rpg.buildings.forge ?? 1) + (state.rpg.buildings.tower ?? 1) + (state.rpg.buildings.grenier ?? 1) + (state.rpg.buildings.bibliotheque ?? 1) + (state.rpg.buildings.sanctuaire ?? 1);
  const sealed = state.hunts?.spirits ?? [];
  const captured = state.hunts?.rogues ?? [];
  const trail = zones.map(z => `${z.x + 75} ${z.y + 43}`).join(' L ');
  return (
    <div className="world-map">
      <div className="section-heading"><h2>Le monde shinobi</h2><span>{progress}/{CAMPAIGN.length} missions accomplies</span></div>
      <svg viewBox="0 0 360 740" role="img" aria-label="Carte du monde shinobi">
        <path className="zone-trail" d={`M ${trail}`} />
        {zones.map(zone => {
          const start = (zone.chapter - 1) * CHAPTER_SIZE + 1;
          const cleared = Math.max(0, Math.min(CHAPTER_SIZE, progress - start + 1));
          const isCurrent = Math.min(zones.length, Math.floor(progress / CHAPTER_SIZE) + 1) === zone.chapter;
          return (
            <g key={zone.chapter} className="map-zone" data-current={isCurrent}>
              <rect x={zone.x} y={zone.y} width={150} height={86} rx={18} />
              <text className="zone-kanji" x={zone.x + 16} y={zone.y + 36}>{zone.kanji}</text>
              <text className="zone-name" x={zone.x + 48} y={zone.y + 30}>Chapitre {zone.chapter}</text>
              <text className="zone-sub" x={zone.x + 48} y={zone.y + 46}>{zone.name}</text>
              <text className="zone-sub" x={zone.x + 48} y={zone.y + 62}>{cleared}/{CHAPTER_SIZE} missions</text>
              {Array.from({ length: CHAPTER_SIZE }, (_, d) => (
                <circle key={d} className={`zone-dot ${d < cleared ? 'done' : ''} ${d === CHAPTER_SIZE - 1 ? 'boss' : ''}`} cx={zone.x + 104 + d * 10} cy={zone.y + 72} r={4} />
              ))}
            </g>
          );
        })}
        <g className="map-village">
          <circle cx={180} cy={44} r={17} />
          <text x={180} y={50}>里</text>
          <text className="zone-sub" x={180} y={76} textAnchor="middle">Votre village · Niveau {villageLevel}</text>
        </g>
        <g className="hunt-chip" transform="translate(24 700)"><rect width={150} height={26} rx={13} /><text x={12} y={17}>炎 {sealed.length}/{SPIRITS.length} esprits scellés</text></g>
        <g className="hunt-chip" transform="translate(186 700)"><rect width={150} height={26} rx={13} /><text x={12} y={17}>眼 {captured.length}/{ROGUES.length} réprouvés capturés</text></g>
      </svg>
    </div>
  );
}
