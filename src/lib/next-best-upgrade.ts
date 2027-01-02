import { upgradeCost, type GameState } from './game';
import { buildings, buildingCost, playerLevel } from './rpg';
import {
  DOCTRINE_MAX_RANK,
  VILLAGE_DOCTRINES,
  getDoctrineUpgradeCost,
  type VillageDoctrinesState,
} from './village-doctrines';
import {
  ELEMENTAL_MASTERY_TRACKS,
  MASTERY_MAX_RANK,
  getMasteryUpgradeCost,
  type ElementalMasteryState,
} from './elemental-mastery';

export type NextBestUpgrade = {
  id: string;
  label: string;
  detail: string;
  roiTag: string;
  actionLabel: string;
  kind: 'ninja-upgrade' | 'building' | 'doctrine' | 'mastery' | 'summons' | 'goal';
  affordable: boolean;
  ninjaId?: number;
  buildingKey?: (typeof buildings)[number]['id'];
  targetView?: 'village' | 'hero' | 'summons' | 'ninjas';
};

export function computeNextBestUpgrade(
  state: GameState,
  doctrines: VillageDoctrinesState,
  mastery: ElementalMasteryState
): NextBestUpgrade {
  const heroLv = playerLevel(state.rpg.xp);

  // 1. Encourage first recruit if player has <= 4 ninjas and enough gems for a pull
  if (state.ninjas.length <= 4 && state.gems >= 150) {
    return {
      id: 'recruit-bench',
      label: 'Recruter un 5ᵉ shinobi',
      detail: 'Débloque l’entraînement passif des réservistes',
      roiTag: 'Nouveau palier',
      actionLabel: 'Invoquer',
      kind: 'summons',
      affordable: true,
      targetView: 'summons',
    };
  }

  // 2. Cheapest active squad ninja upgrade
  const team = state.ninjas.slice(0, 4);
  const candidates = team
    .map((n) => ({ ninja: n, cost: upgradeCost(n.level) }))
    .sort((a, b) => a.cost - b.cost);
  const cheapest = candidates[0];
  if (cheapest && state.gold >= cheapest.cost) {
    return {
      id: `up-ninja-${cheapest.ninja.id}`,
      label: `Améliorer ${cheapest.ninja.name} (Niv. ${cheapest.ninja.level + 1})`,
      detail: `${cheapest.cost.toLocaleString('fr-FR')} ryō`,
      roiTag: '+100 puiss.',
      actionLabel: 'Améliorer',
      kind: 'ninja-upgrade',
      affordable: true,
      ninjaId: cheapest.ninja.id,
    };
  }

  // 3. Cheapest affordable building upgrade
  const buildingCandidates = buildings
    .filter((b) => heroLv >= b.requirement && (state.rpg.buildings[b.id] ?? 1) < 5)
    .map((b) => {
      const lv = state.rpg.buildings[b.id] ?? 1;
      return { building: b, level: lv, cost: buildingCost(lv) };
    })
    .sort((a, b) => a.cost - b.cost);
  const bestBuilding = buildingCandidates.find((c) => state.gold >= c.cost);
  if (bestBuilding) {
    return {
      id: `up-bldg-${bestBuilding.building.id}`,
      label: `${bestBuilding.building.name} Niv. ${bestBuilding.level + 1}`,
      detail: `${bestBuilding.cost.toLocaleString('fr-FR')} ryō`,
      roiTag: 'Bonus village',
      actionLabel: 'Améliorer',
      kind: 'building',
      affordable: true,
      buildingKey: bestBuilding.building.id,
    };
  }

  // 4. Affordable village doctrine (respecting prerequisite)
  for (const doc of VILLAGE_DOCTRINES) {
    const rank = doctrines[doc.id] ?? 0;
    if (rank >= DOCTRINE_MAX_RANK) continue;
    if (doc.requires && (doctrines[doc.requires] ?? 0) < 1) continue;
    const cost = getDoctrineUpgradeCost(doc.id, rank);
    if (state.gold >= cost.gold && state.chakra >= cost.chakra) {
      return {
        id: `doc-${doc.id}`,
        label: `Doctrine « ${doc.name} »`,
        detail: `Rang ${rank + 1}/${DOCTRINE_MAX_RANK} · ${cost.gold.toLocaleString('fr-FR')} ryō`,
        roiTag: 'Passif clan',
        actionLabel: 'Ouvrir Village',
        kind: 'doctrine',
        affordable: true,
        targetView: 'village',
      };
    }
  }

  // 5. Affordable elemental mastery
  for (const track of ELEMENTAL_MASTERY_TRACKS) {
    const rank = mastery[track.element] ?? 0;
    if (rank >= MASTERY_MAX_RANK) continue;
    const cost = getMasteryUpgradeCost(rank);
    if (state.chakra >= cost.chakra && state.gold >= cost.gold) {
      return {
        id: `mastery-${track.element}`,
        label: `Maîtrise ${track.element} (Rang ${rank + 1})`,
        detail: `${cost.chakra} chakra · ${cost.gold.toLocaleString('fr-FR')} ryō`,
        roiTag: 'Dégâts jutsu',
        actionLabel: 'Ouvrir Héros',
        kind: 'mastery',
        affordable: true,
        targetView: 'hero',
      };
    }
  }

  // 6. Fallback next goal
  if (cheapest) {
    const rem = Math.max(1, cheapest.cost - state.gold);
    return {
      id: `goal-${cheapest.ninja.id}`,
      label: `Objectif : ${cheapest.ninja.name} Niv. ${cheapest.ninja.level + 1}`,
      detail: `Encore ${rem.toLocaleString('fr-FR')} ryō nécessaires`,
      roiTag: '+100 puiss.',
      actionLabel: 'Équipe',
      kind: 'goal',
      affordable: false,
      targetView: 'ninjas',
    };
  }

  return {
    id: 'goal-summon',
    label: 'Continuez le combat pour accumuler des ryō',
    detail: 'Toutes vos améliorations actuelles sont en cours',
    roiTag: 'En cours',
    actionLabel: 'Invoquer',
    kind: 'goal',
    affordable: false,
    targetView: 'summons',
  };
}
