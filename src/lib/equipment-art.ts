import eqWeaponKunaiAsset from "@/src/assets/images/eq_weapon_kunai_1798919367184.jpg.asset.json";
const eqWeaponKunai = eqWeaponKunaiAsset.url;
import eqWeaponBladeAsset from "@/src/assets/images/eq_weapon_blade_1798919367881.jpg.asset.json";
const eqWeaponBlade = eqWeaponBladeAsset.url;
import eqArtifactScrollAsset from "@/src/assets/images/eq_artifact_scroll_1798919368391.jpg.asset.json";
const eqArtifactScroll = eqArtifactScrollAsset.url;
import eqArtifactRelicAsset from "@/src/assets/images/eq_artifact_relic_1798919368677.jpg.asset.json";
const eqArtifactRelic = eqArtifactRelicAsset.url;

const ITEM_ART_MAP: Record<string, string> = {
  kunai: eqWeaponKunai,
  shuriken_shadow: eqWeaponKunai,
  kunai_hiraishin: eqWeaponKunai,
  katana: eqWeaponBlade,
  blade: eqWeaponBlade,
  fan_warlord: eqWeaponBlade,
  scroll: eqArtifactScroll,
  seal_byakugo: eqArtifactScroll,
  robe_sage: eqArtifactScroll,
  charm: eqArtifactRelic,
  bell_tactician: eqArtifactRelic,
  mirror: eqArtifactRelic,
};

export function getEquipmentArt(itemId: string, kind: 'weapon' | 'artifact'): string {
  return ITEM_ART_MAP[itemId] ?? (kind === 'weapon' ? eqWeaponBlade : eqArtifactRelic);
}
