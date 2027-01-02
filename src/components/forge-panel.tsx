import { useMemo } from 'react';
import { Check, Flame, Hammer, Layers, Shield, Sparkles, Sword, ScrollText } from 'lucide-react';
import armoryBannerAsset from "@/src/assets/images/armory_banner_1798918912887.jpg.asset.json";
const armoryBanner = armoryBannerAsset.url;
import { Button } from '@/src/components/ui/button';
import type { GameState } from '@/src/lib/game';
import type { ActionResult, GameAction } from '@/src/lib/game-actions';
import {
  FORGE_MAX_RANK,
  FORGE_SETS,
  getActiveForgeSet,
  getCraftCost,
  getCraftableItems,
  getDuplicateCounts,
  getEnhancedItemPower,
  getForgeRank,
  getFuseCost,
  saveForgeState,
  type ForgeState,
} from '@/src/lib/forge';
import { getItem, playerLevel } from '@/src/lib/rpg';
import { getEquipmentArt } from '@/src/lib/equipment-art';
import type { SoundKind } from '@/src/lib/game-sound';
import type { ScrollRevealPayload } from './scroll-reveal';

export function ForgePanel({
  state,
  forge,
  onForgeChange,
  act,
  busy,
  notify,
  onSound,
  onScrollReveal,
}: {
  state: GameState;
  forge: ForgeState;
  onForgeChange: (next: ForgeState) => void;
  act: (action: GameAction) => Promise<ActionResult | null>;
  busy: boolean;
  notify: (message: string) => void;
  onSound?: (kind: SoundKind) => void;
  onScrollReveal?: (payload: ScrollRevealPayload) => void;
}) {
  const forgeLevel = state.rpg.buildings.forge ?? 1;
  const pLevel = playerLevel(state.rpg.xp);
  const activeSet = useMemo(() => getActiveForgeSet(state.rpg), [state.rpg]);
  const dupCounts = useMemo(() => getDuplicateCounts(state.rpg.inventory), [state.rpg.inventory]);
  const craftable = useMemo(() => getCraftableItems(), []);
  const discountPct = Math.round((1 - Math.max(0.65, 1 - Math.max(0, forgeLevel - 1) * 0.08)) * 100);

  const fusableEntries = useMemo(() => {
    return Object.entries(dupCounts)
      .map(([id, count]) => ({
        id,
        count,
        item: getItem(id),
        rank: getForgeRank(forge, id),
      }))
      .filter((e) => e.item && e.count >= 2 && e.rank < FORGE_MAX_RANK);
  }, [dupCounts, forge]);

  const handleFuse = async (itemId: string) => {
    const item = getItem(itemId);
    if (!item) return;
    const currentRank = getForgeRank(forge, itemId);
    if (currentRank >= FORGE_MAX_RANK) return;
    const cost = getFuseCost(itemId, currentRank, forgeLevel);
    const res = await act({ type: 'forge-fuse', itemId, currentRank });
    if (!res) return;
    if (res.message.includes('fusionné')) {
      const nextRank = currentRank + 1;
      const next: ForgeState = {
        ranks: { ...forge.ranks, [itemId]: nextRank },
        totalFused: forge.totalFused + 1,
        totalForged: forge.totalForged,
      };
      onForgeChange(next);
      saveForgeState(next);
      onSound?.('upgrade');
      onScrollReveal?.({
        id: Date.now(),
        kanji: '鍛',
        eyebrow: 'Fusion d’équipement réussie',
        title: `${item.name} +${nextRank}`,
        description: `Deux exemplaires ont été fusionnés à la forge (−${cost.gold.toLocaleString('fr-FR')} ryō, −${cost.chakra} chakra).`,
        accent: nextRank >= 4 ? 'epic' : 'gold',
        rewards: [
          { label: 'Puissance pièce', value: `${getEnhancedItemPower(itemId, next)} (+${nextRank * 20} %)`, tone: 'gold' },
          { label: 'Rang de forge', value: `+${nextRank} / +${FORGE_MAX_RANK}`, tone: 'chakra' },
        ],
        actionLabel: 'Parfait',
      });
    } else {
      onSound?.('hurt');
    }
    if (res.message) notify(res.message);
  };

  const handleCraft = async (itemId: string) => {
    const item = getItem(itemId);
    if (!item) return;
    const res = await act({ type: 'forge-craft', itemId });
    if (!res) return;
    if (res.message.includes('forgé')) {
      const next: ForgeState = {
        ...forge,
        totalForged: forge.totalForged + 1,
      };
      onForgeChange(next);
      saveForgeState(next);
      onSound?.('victory');
    } else {
      onSound?.('hurt');
    }
    if (res.message) notify(res.message);
  };

  const handleEquipSet = async (weaponId: string, artifactId: string, setName: string) => {
    if (busy) return;
    const weapon = getItem(weaponId);
    const artifact = getItem(artifactId);
    if (!weapon || !artifact) return;
    if (pLevel < Math.max(weapon.level, artifact.level)) {
      notify(`Niveau ${Math.max(weapon.level, artifact.level)} requis pour équiper ${setName}.`);
      return;
    }
    if (state.rpg.weapon !== weaponId) await act({ type: 'equip', id: weaponId });
    if (state.rpg.artifact !== artifactId) await act({ type: 'equip', id: artifactId });
    onSound?.('upgrade');
    notify(`Set « ${setName} » équipé !`);
  };

  const ownedSetsCount = FORGE_SETS.filter(
    (s) => state.rpg.inventory.includes(s.weaponId) && state.rpg.inventory.includes(s.artifactId)
  ).length;

  return (
    <section className="forge-panel" aria-label="Forge, fusion et sets d’équipement">
      <div className="forge-head">
        <div>
          <span className="eyebrow">
            <Hammer size={12} /> Forge du clan · Niv. {forgeLevel}
            {discountPct > 0 ? ` (−${discountPct} % coûts)` : ''}
          </span>
          <h2>Forge, Fusion & Bonus de Set</h2>
          <small>
            Fusionnez 2 doublons pour grimper jusqu’au rang <strong>+{FORGE_MAX_RANK}</strong> (+100 % puissance) et complétez un set.
          </small>
        </div>
        <div className="forge-stats-chip">
          <Layers size={14} />
          <span>{forge.totalFused} fusion{forge.totalFused > 1 ? 's' : ''} · {ownedSetsCount}/{FORGE_SETS.length} sets</span>
        </div>
      </div>

      <div className="armory-banner-card">
        <img
          src={armoryBanner}
          alt="Atelier de forge shinobi avec armes et parchemins légendaires"
          loading="lazy"
          decoding="async"
        />
        <div className="armory-banner-veil" aria-hidden="true" />
        <div className="armory-banner-copy">
          <span className="eyebrow">Atelier des Maîtres</span>
          <strong>Sets & Équipements Légendaires</strong>
        </div>
      </div>

      {/* Equipment Sets */}
      <div className="forge-sets-grid">
        {FORGE_SETS.map((set) => {
          const isActive = activeSet?.id === set.id;
          const hasW = state.rpg.inventory.includes(set.weaponId);
          const hasA = state.rpg.inventory.includes(set.artifactId);
          const wName = getItem(set.weaponId)?.name ?? set.weaponId;
          const aName = getItem(set.artifactId)?.name ?? set.artifactId;
          return (
            <article key={set.id} className={`forge-set-card ${isActive ? 'is-active' : ''}`}>
              <div className="forge-set-top">
                <span className="forge-set-kanji" aria-hidden="true">{set.kanji}</span>
                <div>
                  <strong>{set.name}</strong>
                  <small>{set.summary}</small>
                </div>
                {isActive && (
                  <span className="forge-set-badge">
                    <Check size={12} /> Actif
                  </span>
                )}
              </div>
              <div className="forge-set-pieces">
                <span className={hasW ? 'owned' : ''}>
                  <Sword size={11} /> {wName}
                </span>
                <span className={hasA ? 'owned' : ''}>
                  <ScrollText size={11} /> {aName}
                </span>
              </div>
              {hasW && hasA && !isActive && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="forge-set-equip-btn"
                  disabled={busy}
                  onClick={() => void handleEquipSet(set.weaponId, set.artifactId, set.name)}
                >
                  <Sparkles size={12} /> Équiper le set
                </Button>
              )}
            </article>
          );
        })}
      </div>

      {/* Duplicate Fusion Strip */}
      <div className="forge-subhead">
        <h3>
          <Sparkles size={15} /> Fusion de doublons
        </h3>
        <span>{fusableEntries.length} prête{fusableEntries.length > 1 ? 's' : ''}</span>
      </div>

      {fusableEntries.length === 0 ? (
        <div className="forge-empty-fuse">
          <Shield size={16} />
          <span>
            Possédez 2 exemplaires d’une même arme ou artefact (via le Marché, le Marchand ou la Forge ci-dessous) pour fusionner en rang supérieur.
          </span>
        </div>
      ) : (
        <div className="forge-fuse-grid">
          {fusableEntries.map(({ id, count, item, rank }) => {
            if (!item) return null;
            const cost = getFuseCost(id, rank, forgeLevel);
            const canAfford = !busy && state.gold >= cost.gold && state.chakra >= cost.chakra;
            const nowPower = getEnhancedItemPower(id, forge);
            const nextPower = Math.round(item.power * (1 + (rank + 1) * 0.2));
            return (
              <article key={id} className="forge-fuse-card">
                <div className="forge-fuse-info">
                  <strong>
                    {item.name} <em>+{rank} → +{rank + 1}</em>
                  </strong>
                  <small>
                    ×{count} en stock · {nowPower} → <strong>{nextPower}</strong> puiss.
                  </small>
                  <small className="forge-cost-line">
                    Coût : {cost.gold.toLocaleString('fr-FR')} ryō · {cost.chakra} chakra
                  </small>
                </div>
                <Button size="sm" disabled={!canAfford} onClick={() => void handleFuse(id)}>
                  <Hammer size={14} /> Fusionner
                </Button>
              </article>
            );
          })}
        </div>
      )}

      {/* Forge Crafting List */}
      <div className="forge-subhead">
        <h3>
          <Flame size={15} /> Forger une pièce
        </h3>
        <span>Réduit par la Forge du village</span>
      </div>
      <div className="forge-craft-grid">
        {craftable.map((item) => {
          const cost = getCraftCost(item.id, forgeLevel);
          const count = dupCounts[item.id] ?? 0;
          const rank = getForgeRank(forge, item.id);
          const unlocked = pLevel >= item.level;
          const canCraft = unlocked && !busy && state.gold >= cost.gold && state.chakra >= cost.chakra;
          return (
            <article key={item.id} className={`forge-craft-card rarity-${item.rarity === 'Légendaire' ? 'legend' : item.rarity === 'Épique' ? 'epic' : item.rarity === 'Rare' ? 'rare' : 'common'}`}>
              <div className="forge-craft-top">
                <img
                  src={getEquipmentArt(item.id, item.kind)}
                  alt={item.name}
                  className="eq-thumb-sm"
                  loading="lazy"
                  decoding="async"
                />
                <span className="eyebrow">
                  {item.rarity} · Niv. {item.level}
                </span>
                <span className="forge-own-pill">
                  ×{count}{rank > 0 ? ` · +${rank}` : ''}
                </span>
              </div>
              <strong>{item.name}</strong>
              <small>
                Base +{item.power} puiss. · {cost.gold.toLocaleString('fr-FR')} ryō · {cost.chakra} chakra
              </small>
              <Button
                size="sm"
                variant={count >= 1 && rank < FORGE_MAX_RANK ? 'default' : 'outline'}
                disabled={!canCraft}
                onClick={() => void handleCraft(item.id)}
              >
                {!unlocked
                  ? `Niv. ${item.level} requis`
                  : count >= 1 && rank < FORGE_MAX_RANK
                    ? 'Forger un doublon'
                    : 'Forger'}
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
