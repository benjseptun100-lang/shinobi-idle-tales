import { useRef, useState } from 'react';
import { ArrowUp, Check, Coins, Flame, Hammer, LockKeyhole, MapPin, ScrollText, Shield, ShoppingBag, Sword, Swords, Target, Trophy, Wind, Zap } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Progress } from '@/src/components/ui/progress';
import village from '@/src/assets/shinobi-village-map.jpg';
import armoryBannerAsset from "@/src/assets/images/armory_banner_1798918912887.jpg.asset.json";
const armoryBanner = armoryBannerAsset.url;
import type { GameState } from '@/src/lib/game';
import { buildingCost, buildings, getItem, items, npcQuests, playerLevel, playerPower, questProgress, rankName, trainingCost, trainingDuration, xpGoal, type BuildingKey, type StatKey } from '@/src/lib/rpg';
import { getEquipmentArt } from '@/src/lib/equipment-art';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';

export type GamePanelProps = { state: GameState; act: (action: GameAction) => Promise<ActionResult | null>; busy: boolean; notify: (message: string) => void };

export function RpgOverview({ state }: { state: GameState }) {
  const level = playerLevel(state.rpg.xp);
  const floor = (level - 1) ** 2 * 100;
  return (
    <div className="rpg-overview">
      <div className="rank-insignia"><Shield /><strong>{rankName(level)}</strong></div>
      <div className="rpg-level">
        <div><strong>Niveau {level}</strong><span>{state.rpg.xp - floor} / {xpGoal(level) - floor} XP</span></div>
        <Progress value={(state.rpg.xp - floor) / (xpGoal(level) - floor) * 100} />
      </div>
      <div className="rpg-power"><Swords /><strong>{playerPower(state.rpg).toLocaleString('fr-FR')}</strong><span>Puissance personnelle</span></div>
    </div>
  );
}

const stats: { key: StatKey; name: string; icon: typeof Sword; skill: string }[] = [
  { key: 'strength', name: 'Force', icon: Sword, skill: 'Taijutsu' },
  { key: 'agility', name: 'Agilité', icon: Wind, skill: 'Esquive' },
  { key: 'spirit', name: 'Esprit', icon: Flame, skill: 'Ninjutsu' },
];

export function CharacterPanel({ state, act, busy, notify }: GamePanelProps) {
  const r = state.rpg;
  return (
    <div className="character-panel">
      <RpgOverview state={state} />
      <div className="section-heading">
        <h2>Maîtrises & entraînement</h2>
        <span>Dojo niv. {r.buildings.dojo}</span>
      </div>
      <div className="training-grid">
        {stats.map(({ key, name, icon: Icon, skill }) => (
          <article className="training-item" key={key}>
            <Icon />
            <span className="eyebrow">{skill}</span>
            <h3>{name}<strong>{r.stats[key]}</strong></h3>
            <Progress value={Math.min(100, r.stats[key] * 2)} />
            <Button
              variant="secondary"
              disabled={busy || !!r.training || state.chakra < trainingCost(r, key)}
              onClick={async () => {
                const result = await act({ type: 'training', key });
                notify(result?.message || (result ? `Entraînement ${name.toLowerCase()} lancé.` : 'Action non confirmée.'));
              }}
            >
              <Zap />{r.training === key ? `${r.trainingSeconds} s` : `Entraîner · ${trainingCost(r, key)} chakra`}
            </Button>
          </article>
        ))}
      </div>
      {r.training && (
        <div className="training-active">
          <Flame />
          <span>Entraînement en cours · {r.trainingSeconds} s</span>
          <Progress value={(1 - r.trainingSeconds / trainingDuration(r)) * 100} />
        </div>
      )}
      <div className="section-heading">
        <h2>Équipement personnel</h2>
        <span>{r.inventory.length} objets</span>
      </div>
      <div className="equipped-slots">
        {(['weapon', 'artifact'] as const).map(slot => {
          const equippedItem = getItem(r[slot]);
          return (
            <div key={slot}>
              {equippedItem ? (
                <img
                  src={getEquipmentArt(equippedItem.id, equippedItem.kind)}
                  alt={equippedItem.name}
                  className="eq-thumb-sm"
                  loading="lazy"
                  decoding="async"
                />
              ) : slot === 'weapon' ? (
                <Sword />
              ) : (
                <ScrollText />
              )}
              <div>
                <small>{slot === 'weapon' ? 'Arme' : 'Artefact'}</small>
                <strong>{equippedItem?.name ?? 'Emplacement libre'}</strong>
              </div>
              <span>+{equippedItem?.power ?? 0}</span>
            </div>
          );
        })}
      </div>
      <div className="inventory-grid">
        {r.inventory.map((id, i) => {
          const item = getItem(id);
          if (!item) return null;
          const equipped = r[item.kind] === id;
          return (
            <article key={`${id}-${i}`} className={`equipment-item rarity-${item.rarity === 'Légendaire' ? 'legend' : item.rarity === 'Épique' ? 'epic' : item.rarity === 'Rare' ? 'rare' : 'common'}`}>
              <div className="item-symbol has-art">
                <img src={getEquipmentArt(item.id, item.kind)} alt={item.name} loading="lazy" decoding="async" />
              </div>
              <span className="eyebrow">{item.rarity} · Niv. {item.level}</span>
              <h3>{item.name}</h3>
              <span className="text-chakra">+{item.power} puissance</span>
              <Button
                variant={equipped ? 'secondary' : 'outline'}
                disabled={busy || equipped || playerLevel(r.xp) < item.level}
                onClick={async () => {
                  const result = await act({ type: 'equip', id });
                  notify(result?.message || (result ? `${item.name} équipé.` : 'Action non confirmée.'));
                }}
              >
                {equipped ? <Check /> : <ArrowUp />}{equipped ? 'Équipé' : 'Équiper'}
              </Button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function VillagePanel({ state, act, busy, notify, onMarket }: GamePanelProps & { onMarket?: () => void }) {
  const [selected, setSelected] = useState<BuildingKey>('dojo');
  const marketRef = useRef<HTMLDivElement | null>(null);
  const building = buildings.find(b => b.id === selected);
  const level = state.rpg.buildings[selected] ?? 1;
  const player = playerLevel(state.rpg.xp);

  const goldPerSec = 1 + state.rpg.buildings.forge;
  const goldBonusPct = ((state.rpg.buildings.grenier ?? 1) - 1) * 25;
  const chakraPerSec = state.rpg.buildings.tower;
  const chakraBonusPct = ((state.rpg.buildings.sanctuaire ?? 1) - 1) * 20;
  const xpBonusPct = ((state.rpg.buildings.bibliotheque ?? 1) - 1) * 10;
  const totalBuildingLevels = buildings.reduce((acc, b) => acc + (state.rpg.buildings[b.id] ?? 1), 0);

  const openMarket = () => {
    marketRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onMarket?.();
  };

  const renderIcon = (id: BuildingKey) =>
    id === 'forge' ? <Hammer /> : id === 'tower' ? <Shield /> : id === 'grenier' ? <Coins /> : id === 'bibliotheque' ? <ScrollText /> : id === 'sanctuaire' ? <Flame /> : <Swords />;

  return (
    <section className="village-panel">
      <div className="section-heading">
        <h2>Le village de la feuille</h2>
        <span><MapPin size={12} />Konoha · Niveau total {totalBuildingLevels}/{buildings.length * 5}</span>
      </div>

      {/* Live Village Production Summary */}
      <div className="village-kpi-strip" aria-label="Production du village">
        <div className="village-kpi">
          <Coins size={15} className="text-primary" />
          <div>
            <strong>{goldPerSec} ryō/s</strong>
            <small>+{goldBonusPct} % grenier</small>
          </div>
        </div>
        <div className="village-kpi">
          <Flame size={15} className="text-chakra" />
          <div>
            <strong>{chakraPerSec} chakra/s</strong>
            <small>+{chakraBonusPct} % sanctuaire</small>
          </div>
        </div>
        <div className="village-kpi">
          <ScrollText size={15} className="text-success" />
          <div>
            <strong>+{xpBonusPct} % XP</strong>
            <small>Bibliothèque niv. {state.rpg.buildings.bibliotheque ?? 1}</small>
          </div>
        </div>
        <div className="village-kpi">
          <Swords size={15} className="text-primary" />
          <div>
            <strong>{trainingDuration(state.rpg)} s</strong>
            <small>Session du dojo</small>
          </div>
        </div>
      </div>

      <div className="village-layout">
        <div className="village-map">
          <img src={village} alt="Carte du village ninja, dojo, forge, tour et marché" width={1536} height={1024} />
          <div className="village-map-glow" aria-hidden="true" />
          <div className="map-label"><span className="live-dot" />KONOHA</div>
          {buildings.map(b => {
            const bLevel = state.rpg.buildings[b.id] ?? 1;
            const canAfford = bLevel < 5 && state.gold >= buildingCost(bLevel) && player >= b.requirement;
            return (
              <Button
                key={b.id}
                variant="secondary"
                className={`map-marker marker-${b.id} ${canAfford ? 'can-upgrade' : ''}`}
                data-selected={selected === b.id}
                onClick={() => setSelected(b.id)}
                aria-label={`Visiter ${b.name}${canAfford ? ' (amélioration disponible)' : ''}`}
              >
                <span>{renderIcon(b.id)}</span>
                <strong>{b.name}</strong>
                <small>Niv. {bLevel}{canAfford ? ' · ↑' : ''}</small>
              </Button>
            );
          })}
          <Button className="map-marker marker-market" variant="secondary" onClick={openMarket}>
            <span><ShoppingBag /></span>
            <strong>Marché</strong>
            <small>Équipement</small>
          </Button>
        </div>

        <aside className="building-detail">
          {building && (() => {
            const cost = buildingCost(level);
            const canUpgrade = level < 5 && state.gold >= cost && player >= building.requirement;
            return (
              <>
                <div className="building-detail-head">
                  <span className="building-detail-icon">{renderIcon(building.id)}</span>
                  <div>
                    <span className="eyebrow">Bâtiment interactif</span>
                    <h2>{building.name}</h2>
                  </div>
                </div>
                <p>{building.description}</p>
                <div className="stat-row">
                  <span>Niveau actuel</span>
                  <strong>{level}/5</strong>
                </div>
                <div className="building-steps">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} data-done={i < level}>{i + 1}</span>
                  ))}
                </div>
                <Button
                  className={canUpgrade ? 'building-upgrade-ready' : ''}
                  disabled={busy || !canUpgrade}
                  onClick={async () => {
                    const result = await act({ type: 'building', key: selected });
                    notify(result?.message || (result ? `${building.name} amélioré !` : 'Action non confirmée.'));
                  }}
                >
                  <Hammer />
                  {level >= 5
                    ? 'Niveau maximum'
                    : player < building.requirement
                      ? `Niveau ${building.requirement} requis`
                      : `Améliorer · ${cost.toLocaleString('fr-FR')} ryō`}
                </Button>
                <div className="building-quick-list" role="tablist" aria-label="Sélection rapide des bâtiments">
                  {buildings.map((b) => {
                    const bl = state.rpg.buildings[b.id] ?? 1;
                    const up = bl < 5 && state.gold >= buildingCost(bl) && player >= b.requirement;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        className={`building-quick-btn ${selected === b.id ? 'active' : ''} ${up ? 'ready' : ''}`}
                        onClick={() => setSelected(b.id)}
                      >
                        {renderIcon(b.id)}
                        <span>{b.name}</span>
                        <small>{bl}/5</small>
                      </button>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </aside>
      </div>

      <div id="village-market" ref={marketRef} className="section-heading">
        <h2>Marché de Konoha</h2>
        <span><Coins size={13} />{state.gold.toLocaleString('fr-FR')} ryō disponibles</span>
      </div>
      <div className="armory-banner-card is-market">
        <img
          src={armoryBanner}
          alt="Étal de l’armurerie et des artefacts de Konoha"
          loading="lazy"
          decoding="async"
        />
        <div className="armory-banner-veil" aria-hidden="true" />
        <div className="armory-banner-copy">
          <span className="eyebrow">Armurerie du Village</span>
          <strong>Kunai d’élite, parchemins & reliques légendaires</strong>
        </div>
      </div>
      <div className="market-grid">
        {items.map(item => {
          const ownedCount = state.rpg.inventory.filter(id => id === item.id).length;
          const isEquipped = state.rpg[item.kind] === item.id;
          const locked = player < item.level;
          const sellPrice = Math.floor(item.price / 2);
          return (
            <article key={item.id} className={`equipment-item market-item rarity-${item.rarity === 'Légendaire' ? 'legend' : item.rarity === 'Épique' ? 'epic' : item.rarity === 'Rare' ? 'rare' : 'common'}`}>
              <div className="item-symbol has-art">
                <img src={getEquipmentArt(item.id, item.kind)} alt={item.name} loading="lazy" decoding="async" />
              </div>
              <span className="eyebrow">{item.rarity} · Niv. {item.level} · {item.kind === 'weapon' ? 'Arme' : 'Artefact'}</span>
              <h3>{item.name}</h3>
              <div className="market-meta">
                <span className="text-chakra">+{item.power} puissance</span>
                <small>{ownedCount > 0 ? `${ownedCount} en sac${isEquipped ? ' · équipé' : ''}` : 'Non possédé'}</small>
              </div>
              <div className="market-actions">
                <Button
                  size="sm"
                  disabled={busy || locked || state.gold < item.price}
                  onClick={async () => {
                    const result = await act({ type: 'npc-trade', id: item.id, sell: false });
                    notify(result?.message || (result ? `${item.name} acheté !` : 'Action non confirmée.'));
                  }}
                >
                  <ShoppingBag />{locked ? `Niv. ${item.level}` : `Acheter · ${item.price.toLocaleString('fr-FR')}`}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy || ownedCount < 1}
                  onClick={async () => {
                    const result = await act({ type: 'npc-trade', id: item.id, sell: true });
                    notify(result?.message || (result ? `${item.name} vendu (+${sellPrice.toLocaleString('fr-FR')} ryō).` : 'Action non confirmée.'));
                  }}
                >
                  Vendre · {sellPrice.toLocaleString('fr-FR')}
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="section-heading">
        <h2>Quêtes des villageois</h2>
        <span><Trophy size={13} />{state.rpg.quests.length}/{npcQuests.length}</span>
      </div>
      <div className="npc-grid">
        {npcQuests.map(q => {
          const locked = player < q.level;
          const claimed = state.rpg.quests.includes(q.id);
          const progress = Math.min(q.target, questProgress(state, q.metric));
          return (
            <article className="npc-quest" key={q.id} data-locked={locked}>
              <div className="npc-avatar">{q.npc.slice(0, 1)}</div>
              <div>
                <span className="eyebrow">{q.npc} · Niv. {q.level}</span>
                <h3>{q.name}</h3>
                <p>{q.objective}</p>
                <Progress value={progress / q.target * 100} />
                <small>{progress}/{q.target} · {q.gold} ryō · {q.xp} XP</small>
              </div>
              <Button
                size="sm"
                variant="secondary"
                disabled={busy || locked || claimed || progress < q.target}
                onClick={async () => {
                  const result = await act({ type: 'quest', id: q.id });
                  notify(result?.message || (result ? `${q.name} terminée · +${q.xp} XP` : 'Action non confirmée.'));
                }}
              >
                {claimed ? <Check /> : locked ? <LockKeyhole /> : <Target />}{claimed ? 'Accomplie' : locked ? 'Verrouillée' : 'Récupérer'}
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
