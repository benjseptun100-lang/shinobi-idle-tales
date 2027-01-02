import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  Contrast,
  Crown,
  Flag,
  Flame,
  Gem,
  Gift,
  Lock,
  Map as MapIcon,
  Maximize2,
  Menu,
  Minimize2,
  Music,
  Pause,
  Play,
  Scale,
  ScrollText,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sword,
  Swords,
  Type,
  UserRound,
  Users,
  Volume2,
  Wand2,
  Wind,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Progress } from "@/src/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import forest from "@/src/assets/forest-battle-refined.png";
import twilightArena from "@/src/assets/images/battle_arena_twilight_1798250658506.jpg";
import moonlitBridge from "@/src/assets/images/arena_moonlit_bridge_1798252152636.jpg";
import arenaVolcanicShrineAsset from "@/src/assets/images/arena_volcanic_shrine_1798824888171.jpg.asset.json";
const arenaVolcanicShrine = arenaVolcanicShrineAsset.url;
import arenaFrozenPeakAsset from "@/src/assets/images/arena_frozen_peak_1798824888785.jpg.asset.json";
const arenaFrozenPeak = arenaFrozenPeakAsset.url;
import arenaSkyCitadelAsset from "@/src/assets/images/arena_sky_citadel_1798919352255.jpg.asset.json";
const arenaSkyCitadel = arenaSkyCitadelAsset.url;
import heroHorizonArt from "@/src/assets/images/intro_hero_horizon_1798250657497.jpg";
import enemyRenegadeArtAsset from "@/src/assets/images/enemy_renegade_1798824732900.jpg.asset.json";
const enemyRenegadeArt = enemyRenegadeArtAsset.url;
import enemyBossArtAsset from "@/src/assets/images/enemy_boss_1798824731282.jpg.asset.json";
const enemyBossArt = enemyBossArtAsset.url;
import bossCrimsonKitsuneAsset from "@/src/assets/images/boss_crimson_kitsune_1798919352978.jpg.asset.json";
const bossCrimsonKitsune = bossCrimsonKitsuneAsset.url;
import bossSusanooWarlordAsset from "@/src/assets/images/boss_susanoo_warlord_1798919352312.jpg.asset.json";
const bossSusanooWarlord = bossSusanooWarlordAsset.url;
import enemyGoldenArtAsset from "@/src/assets/images/enemy_golden_1798824733427.jpg.asset.json";
const enemyGoldenArt = enemyGoldenArtAsset.url;
import enemyShadowArtAsset from "@/src/assets/images/enemy_shadow_1798824733757.jpg.asset.json";
const enemyShadowArt = enemyShadowArtAsset.url;
import { AmbientAtmosphere, type SeasonAtmosphereId } from "@/src/components/ambient-atmosphere";
import { AuthDialog } from "@/src/components/auth-dialog";
import { useAuth } from "@/src/components/auth-provider";
import { CampaignBattle } from "@/src/components/campaign-battle";
import { CinematicIntro } from "@/src/components/CinematicIntro";
import {
  ClickImpact,
  FloatingDamageLayer,
  SoundToggle,
  UltimateCutIn,
  type FloatingHit,
  type ImpactVariant,
} from "@/src/components/combat-effects";
import { BagPanel } from "@/src/components/bag-panel";
import {
  CHAKRA_FX_META,
  ChakraParticleCanvas,
  nextChakraFxMode,
  type ChakraFxMode,
  type ChakraParticleCanvasHandle,
} from "@/src/components/chakra-particle-canvas";
import { DojoDuel } from "@/src/components/dojo-duel";
import { ExpeditionsPanel } from "@/src/components/expeditions-panel";
import { ExtraMinigames } from "@/src/components/extra-minigames";
import { NinjaHub, type AppThemeId } from "@/src/components/ninja-hub";
import { NinjaPortrait as Portrait, ninjaPortraits } from "@/src/components/ninja-portrait";
import { PixelShinobi } from "@/src/components/pixel-shinobi";
import { CharacterPanel, VillagePanel } from "@/src/components/rpg-world";
import { PrestigePanel } from "@/src/components/prestige-panel";
import { RecordsPanel } from "@/src/components/records-panel";
import { type ScrollRevealPayload } from "@/src/components/scroll-reveal";
import { ShadowTowerPanel } from "@/src/components/shadow-tower-panel";
import { ShinobiLogoMark } from "@/src/components/ShinobiLogoMark";
import { StoryChroniclesPanel } from "@/src/components/story-chronicles-panel";
import { SummonMultiReveal, type MultiSummonPayload } from "@/src/components/summon-multi-reveal";
import { SummonRitual, type SummonRitualPayload } from "@/src/components/summon-ritual";
import { SummonShrines } from "@/src/components/summon-shrines";
import { TalentTree } from "@/src/components/talent-tree";
import { WorldMap } from "@/src/components/world-map";
import { useGameProgress } from "@/src/hooks/use-game-progress";
import { exportSaveJson } from "@/src/lib/game-save";
import { useGameSound } from "@/src/hooks/use-game-sound";
import { LoginCalendarPanel } from "@/src/components/login-calendar-panel";
import { WeeklyRaidPanel } from "@/src/components/weekly-raid-panel";
import { FormationsBar } from "@/src/components/formations-bar";
import { ClanSealBadge } from "@/src/components/portrait-gallery-panel";
import { SynergyGuideModal } from "@/src/components/synergy-guide-modal";
import { ForgePanel } from "@/src/components/forge-panel";
import { MerchantPanel } from "@/src/components/merchant-panel";
import { ReadyRewardsBar, type ReadyRewardItem } from "@/src/components/ready-rewards-bar";
import { SurvivalPanel } from "@/src/components/survival-panel";
import { NinjaCompareModal } from "@/src/components/ninja-compare-modal";
import { OfflineReportModal } from "@/src/components/offline-report-modal";
import { BondsPanel } from "@/src/components/bonds-panel";
import { SeasonPassPanel } from "@/src/components/season-pass-panel";
import { IncomeSimulatorCard } from "@/src/components/income-simulator-card";
import { evaluateDuoBonds } from "@/src/lib/bonds";
import { getCaptainPassive } from "@/src/lib/captain-passives";
import {
  SEASON_PASS_TIERS,
  computeSeasonTrophies,
  countReadySeasonTiers,
  loadSeasonPass,
  saveSeasonPass,
  type SeasonPassState,
} from "@/src/lib/season-pass";
import { ElementalMasteryPanel } from "@/src/components/elemental-mastery-panel";
import {
  computeMasteryBonuses,
  loadElementalMastery,
  type ElementalMasteryState,
} from "@/src/lib/elemental-mastery";
import {
  appendSummonHistory,
  loadSummonHistory,
  type SummonHistoryEntry,
} from "@/src/lib/summon-history";
import { VillageDoctrinesPanel } from "@/src/components/village-doctrines-panel";
import { SecretAchievementsPanel } from "@/src/components/secret-achievements-panel";
import { LiveIncomeTicker } from "@/src/components/live-income-ticker";
import { BenchTrainingPanel } from "@/src/components/bench-training-panel";
import { SmartUpgradeBanner } from "@/src/components/smart-upgrade-banner";
import { FiveShadowsPanel } from "@/src/components/five-shadows-panel";
import { ArtifactCodexPanel } from "@/src/components/artifact-codex-panel";
import { RhythmSealsPanel } from "@/src/components/rhythm-seals-panel";
import { AlchemyPanel } from "@/src/components/alchemy-panel";
import { GreenhousePanel } from "@/src/components/greenhouse-panel";
import { HeroRosterFilter } from "@/src/components/hero-roster-filter";
import { RecyclerPanel } from "@/src/components/recycler-panel";
import {
  formatElixirTimer,
  getActiveElixirBonuses,
  loadAlchemyState,
  type AlchemyState,
} from "@/src/lib/alchemy";
import {
  countReadyPlots,
  getEffectiveGrowMs,
  loadGreenhouseState,
  saveGreenhouseState,
  type GreenhouseState,
} from "@/src/lib/greenhouse";
import {
  getHonorTitleById,
  loadEquippedHonorTitleId,
  saveEquippedHonorTitleId,
  type HonorTitleCtx,
} from "@/src/lib/honor-titles";
import { SeasonalShopPanel } from "@/src/components/seasonal-shop-panel";
import { ActiveBonusesModal, type BonusRow } from "@/src/components/active-bonuses-modal";
import {
  getSeasonalDecorById,
  loadSeasonalShopState,
  type SeasonalShopState,
} from "@/src/lib/seasonal-shop";
import {
  REACTION_WINDOW_MS,
  findElementalReaction,
  type ReactionElement,
} from "@/src/lib/elemental-reactions";
import { japaneseChime } from "@/src/lib/chime-audio";
import { ambientAudio } from "@/src/lib/ambient-audio";
import {
  getCurrentArenaWeather,
  getRealDaytimeBand,
  getWeatherElementMod,
} from "@/src/lib/arena-weather";
import { BestiaryPanel } from "@/src/components/bestiary-panel";
import {
  classifyEnemyForStage,
  computeBestiaryBonusPct,
  loadBestiary,
  recordBestiaryKill,
  saveBestiary,
  type BestiaryKills,
} from "@/src/lib/bestiary";
import {
  computeTeamVeteranBonusPct,
  getVeteranRankInfo,
  loadVeteranAffinity,
  recordSquadBattles,
  saveVeteranAffinity,
  type VeteranAffinityState,
  type VeteranRankInfo,
} from "@/src/lib/veteran-affinity";
import {
  loadFiveShadowsProgress,
  type FiveShadowsProgress,
} from "@/src/lib/five-shadows";
import {
  computeArtifactBonuses,
  countReadyArtifacts,
  loadArtifactCodexState,
  type ArtifactCodexState,
  type ArtifactContext,
} from "@/src/lib/artifact-codex";
import {
  countReadyBenchLevels,
  getBenchSlotProgress,
  loadBenchTrainingState,
  saveBenchTrainingState,
  type BenchTrainingState,
} from "@/src/lib/bench-training";
import { getNinjaStarTier } from "@/src/lib/star-tier";
import { computeNextBestUpgrade, type NextBestUpgrade } from "@/src/lib/next-best-upgrade";
import {
  computeDoctrineBonuses,
  loadVillageDoctrines,
  type VillageDoctrinesState,
} from "@/src/lib/village-doctrines";
import {
  TEAM_STANCES,
  getTeamStanceDef,
  loadTeamStance,
  saveTeamStance,
  type TeamStanceId,
} from "@/src/lib/team-stance";
import {
  countReadySecretAchievements,
  loadSecretAchState,
  saveSecretAchState,
  type SecretAchContext,
  type SecretAchState,
} from "@/src/lib/secret-achievements";
import { loadClanCosmetics, saveClanCosmetics, type ClanCosmetics } from "@/src/lib/clan-seals";
import { FORMATION_SLOTS, loadFormations, saveFormationSlot, type FormationSlotId, type FormationStore } from "@/src/lib/formations";
import { getForgeBonuses, loadForgeState, type ForgeState } from "@/src/lib/forge";
import { getDailyMerchantOffers, loadMerchantState, todayMerchantKey, type MerchantState } from "@/src/lib/merchant";
import { loadSurvivalProgress, type SurvivalProgress } from "@/src/lib/survival";
import {
  AUTO_JUTSU_MODE_LABEL,
  loadAutoJutsuConfig,
  pickAutoJutsu,
  saveAutoJutsuConfig,
  type AutoJutsuConfig,
  type AutoJutsuMode,
} from "@/src/lib/auto-jutsu";
import { WEEKLY_RAID_CHESTS, countReadyRaidChests, loadWeeklyRaid, saveWeeklyRaid, type WeeklyRaidProgress } from "@/src/lib/weekly-raid";
import { loadFavorites, toggleFavoriteNinja } from "@/src/lib/favorites";
import {
  getLoginCalendarStatus,
  loadLoginCalendar,
  markLoginCalendarClaimed,
  type LoginCalendarState,
} from "@/src/lib/login-calendar";
import { getDispatchedNinjaIds } from "@/src/lib/expeditions";
import {
  CLAN_RELICS,
  getPrestigeStats,
  getRelicRank,
  getRelicUpgradeCost,
  isPrestigeEligible,
} from "@/src/lib/prestige";
import { loadStoryProgress, totalStoryEndings } from "@/src/lib/story-chronicles";
import { getTalentPointsAvailable, type TalentNodeId } from "@/src/lib/talents";
import {
  ACHIEVEMENTS,
  CAMPAIGN,
  MANUAL_ATTACK_COOLDOWN,
  MULTI_SUMMON_COST,
  SKILLS,
  TRAIN_CHAKRA_COST,
  TRANSCENDENCE_MAX,
  TRANSCENDENCE_ROMAN,
  achievementProgress,
  battleDamage,
  canTranscendNinja,
  challengeText,
  enemyHealth,
  evolutionPath,
  getStageEnemyAffinity,
  getTranscendenceBonuses,
  guildIdleBonus,
  ninjaCatalog,
  teamPowerBreakdown,
  totalUpgradeCost,
  transcendenceCost,
  upgradeCost,
  type Ninja,
  type SummonPoolId,
} from "@/src/lib/game";
import { buildCampaignEncounter } from "@/src/lib/campaign-battles";
import { playerLevel, rankName, xpGoal } from "@/src/lib/rpg";

const INTRO_SEEN_KEY = "shinobi-intro-seen-v1";
const THEME_KEY = "shinobi-theme-v1";
const FX_KEY = "shinobi-fx-v1";
const CHAKRA_FX_KEY = "shinobi-chakra-fx-v1";
const SEASON_FX_KEY = "shinobi-season-fx-v1";

function triggerHaptic(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {
    // Optional device haptics
  }
}

function loadSavedSeasonFx(): SeasonAtmosphereId {
  try {
    const val = localStorage.getItem(SEASON_FX_KEY);
    if (val === "auto" || val === "sakura" || val === "lanterns" || val === "snow" || val === "embers") {
      return val;
    }
  } catch {
    // Optional storage
  }
  return "auto";
}

function loadSavedChakraFx(): ChakraFxMode {
  try {
    const val = localStorage.getItem(CHAKRA_FX_KEY);
    if (val === "off" || val === "sparks" || val === "storm") return val;
  } catch {
    // Optional storage
  }
  return "sparks";
}

function loadSavedTheme(): AppThemeId {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === "azure" || val === "crimson" || val === "jade" || val === "gold") return val;
  } catch {
    // Optional storage
  }
  return "gold";
}

function loadSavedFx(): boolean {
  try {
    return localStorage.getItem(FX_KEY) !== "calm";
  } catch {
    return true;
  }
}

function hasSeenIntro(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

const tabs = [
  { id: "adventure", label: "Aventure", shortLabel: "Aventure", desc: "Combat idle & techniques", icon: Swords },
  { id: "campagne", label: "Campagne", shortLabel: "Campagne", desc: "Atlas & 30 batailles", icon: Flag },
  { id: "ninjas", label: "Ninjas", shortLabel: "Ninjas", desc: "Équipe, talents & expé.", icon: Users },
  { id: "summons", label: "Invocation", shortLabel: "Invoquer", desc: "4 sanctuaires sacrés", icon: Sparkles },
  { id: "village", label: "Village", shortLabel: "Village", desc: "Konoha, marché & quêtes", icon: MapIcon },
  { id: "hero", label: "Héros", shortLabel: "Héros", desc: "Dojo, sac & maîtrise", icon: Sword },
  { id: "missions", label: "Missions", shortLabel: "Missions", desc: "Tour des Ombres & défis", icon: ScrollText },
  { id: "hub", label: "Espace", shortLabel: "Espace", desc: "Thèmes, guilde & cloud", icon: UserRound },
];

const fmt = (n: number) => n.toLocaleString("fr-FR");

type MissionEntry = {
  label: string;
  progress: number;
  target: number;
  icon: typeof Swords;
};

const NinjaCard = memo(function NinjaCard({
  item,
  dispatched = false,
  isFavorite = false,
  maxPower = 1,
  veteranInfo,
  onSelect,
  onToggleFavorite,
}: {
  item: Ninja;
  dispatched?: boolean;
  isFavorite?: boolean;
  maxPower?: number;
  veteranInfo?: VeteranRankInfo;
  onSelect: (id: number) => void;
  onToggleFavorite?: (id: number) => void;
}) {
  const freeTalentPts = getTalentPointsAvailable(item);
  const tr = getTranscendenceBonuses(item);
  const starInfo = getNinjaStarTier(item);
  const vetBonusPct = veteranInfo?.bonusPct ?? 0;
  const effectivePower = Math.round(item.power * (1 + (tr.powerPct + vetBonusPct) / 100));
  const powerPct = Math.max(8, Math.min(100, Math.round((effectivePower / Math.max(1, maxPower)) * 100)));
  const elKanji = SKILLS[item.element]?.kanji ?? "忍";

  return (
    <div
      className={`ninja-card-shell ${dispatched ? "is-dispatched" : ""} ${isFavorite ? "is-fav" : ""}`}
      data-rarity={item.rarity}
      data-element={item.element}
      data-star-tier={starInfo.tier}
    >
      <Button
        variant="ghost"
        className={`ninja-card ${dispatched ? "is-dispatched" : ""}`}
        data-rarity={item.rarity}
        data-element={item.element}
        data-star-tier={starInfo.tier}
        onClick={() => onSelect(item.id)}
        aria-label={`Voir ${item.name} niveau ${item.level}${dispatched ? " (en expédition)" : ""}${freeTalentPts > 0 ? ` (${freeTalentPts} point(s) de talent libre)` : ""}`}
      >
        <div className="nc-media">
          <Portrait ninja={item} />
          <div className="nc-media-scrim" aria-hidden="true" />
          <span className={`nc-rarity-mark rarity-${item.rarity.toLowerCase()}`}>
            {item.rarity}
            {tr.crest ? ` ${tr.crest}` : ""}
          </span>
          <span className="nc-stars" title={starInfo.label} aria-label={`${starInfo.stars} étoiles`}>
            {"★".repeat(starInfo.stars)}
          </span>
          <span className="nc-element-kanji" aria-hidden="true">
            {elKanji}
          </span>
          {freeTalentPts > 0 ? <em className="ninja-talent-badge">+{freeTalentPts}</em> : null}
          {dispatched ? <em className="ninja-exp-badge">EXPÉ</em> : null}
        </div>
        <div className="ninja-info nc-body">
          <div className="nc-head">
            <strong className="nc-name">{item.name}</strong>
            <small className="nc-level">Niv. {item.level}</small>
          </div>
          <div className="nc-meta">
            <span>{item.role}</span>
            <span aria-hidden="true">·</span>
            <span>{item.element}</span>
            {veteranInfo && veteranInfo.rankIndex > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="nc-vet-tag" title={`${veteranInfo.battles} combats · +${veteranInfo.bonusPct} % puiss.`}>
                  {veteranInfo.label}
                </span>
              </>
            ) : item.grade ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="nc-grade-text">Éveil {item.grade}</span>
              </>
            ) : null}
          </div>
          <div className="nc-power-row">
            <span className="ninja-power">
              <Zap />
              {fmt(effectivePower)}
            </span>
            <span className="nc-rank">{rankName(item.level)}</span>
          </div>
          <div className="nc-power-track" aria-hidden="true">
            <i style={{ width: `${powerPct}%` }} />
          </div>
        </div>
      </Button>
      {onToggleFavorite && (
        <button
          type="button"
          className={`fav-pin-btn nc-fav-btn ${isFavorite ? "is-fav" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item.id);
          }}
          aria-label={
            isFavorite ? `Retirer ${item.name} des favoris` : `Ajouter ${item.name} aux favoris`
          }
          aria-pressed={isFavorite}
        >
          <Star size={13} />
        </button>
      )}
    </div>
  );
});

const MissionListPanel = memo(function MissionListPanel({
  missions,
  done,
  missionClaimed,
  onClaimDaily,
}: {
  missions: MissionEntry[];
  done: number;
  missionClaimed: boolean;
  onClaimDaily: () => void;
}) {
  return (
    <div className="missions">
      <div className="missions-header">
        <h2>Missions quotidiennes</h2>
        <span>{done}/3 terminées</span>
      </div>
      {missions.map((m) => (
        <div className="mission-item" key={m.label}>
          <div className="mission-icon">
            <m.icon />
          </div>
          <div className="mission-info">
            <strong>{m.label}</strong>
            <small>
              {m.progress}/{m.target} · 50 gemmes
            </small>
          </div>
          {m.progress >= m.target ? (
            <Check className="mission-check" />
          ) : (
            <span className="text-xs text-muted-foreground">
              {m.progress}/{m.target}
            </span>
          )}
        </div>
      ))}
      <Button
        variant="secondary"
        className="claim-button mt-4"
        disabled={done !== 3 || missionClaimed}
        onClick={onClaimDaily}
      >
        {missionClaimed ? "Récompense récupérée" : "Récupérer les 150 gemmes"}
        <Gem />
      </Button>
    </div>
  );
});

export default function App() {
  const [view, setView] = useState("adventure");
  const { user } = useAuth();
  const { state, runtime, act, ready, busy, userId, status: saveStatus, lastSyncError, isSyncing, syncCloudNow, importSave } = useGameProgress();
  const auto = runtime.auto;
  const speed = runtime.speed;
  const sound = useGameSound();

  const [selected, setSelected] = useState<number | null>(null);
  const [ninjaModalTab, setNinjaModalTab] = useState<"info" | "talents">("info");
  const [ninjaTab, setNinjaTab] = useState<"collection" | "expeditions">("collection");
  const [hubSectionRequest, setHubSectionRequest] = useState<{
    section: "profile" | "gallery" | "games" | "guild" | "ranking" | "arena" | "hunt" | "map";
    nonce: number;
  } | null>(null);
  const [ninjaElementFilter, setNinjaElementFilter] = useState<string>("all");
  const [ninjaRarityFilter, setNinjaRarityFilter] = useState<string>("all");
  const [ninjaSort, setNinjaSort] = useState<"team" | "power" | "level">("team");
  const [ninjaSearch, setNinjaSearch] = useState<string>("");
  const [ninjaOnlyFavs, setNinjaOnlyFavs] = useState<boolean>(false);
  const [favoriteNinjaIds, setFavoriteNinjaIds] = useState<number[]>(() => loadFavorites().ninjaIds);
  const [loginCalendar, setLoginCalendar] = useState<LoginCalendarState>(() => loadLoginCalendar());
  const [weeklyRaid, setWeeklyRaid] = useState<WeeklyRaidProgress>(() => loadWeeklyRaid());
  const [formations, setFormations] = useState<FormationStore>(() => loadFormations());
  const [cosmetics, setCosmetics] = useState<ClanCosmetics>(() => loadClanCosmetics());
  const [forge, setForge] = useState<ForgeState>(() => loadForgeState());
  const [merchant, setMerchant] = useState<MerchantState>(() => loadMerchantState());
  const [survival, setSurvival] = useState<SurvivalProgress>(() => loadSurvivalProgress());
  const [seasonPass, setSeasonPass] = useState<SeasonPassState>(() => loadSeasonPass());
  const [mastery, setMastery] = useState<ElementalMasteryState>(() => loadElementalMastery());
  const [doctrines, setDoctrines] = useState<VillageDoctrinesState>(() => loadVillageDoctrines());
  const [stance, setStance] = useState<TeamStanceId>(() => loadTeamStance());
  const [secretAch, setSecretAch] = useState<SecretAchState>(() => loadSecretAchState());
  const [benchTraining, setBenchTraining] = useState<BenchTrainingState>(() => loadBenchTrainingState());
  const [fiveShadows, setFiveShadows] = useState<FiveShadowsProgress>(() => loadFiveShadowsProgress());
  const [artifactCodex, setArtifactCodex] = useState<ArtifactCodexState>(() => loadArtifactCodexState());
  const [enemyGuard, setEnemyGuard] = useState<number>(100);
  const [guardBrokenUntil, setGuardBrokenUntil] = useState<number>(0);
  const [zenMode, setZenMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("shinobi-zen-mode-v1") === "1";
    } catch {
      return false;
    }
  });
  const [perfMode, setPerfMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("shinobi-perf-mode-v1") === "1";
    } catch {
      return false;
    }
  });
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem("shinobi-a11y-large-text") === "1";
    } catch {
      return false;
    }
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      return localStorage.getItem("shinobi-a11y-high-contrast") === "1";
    } catch {
      return false;
    }
  });
  const [bestiary, setBestiary] = useState<BestiaryKills>(() => loadBestiary());
  const [quickUpgrading, setQuickUpgrading] = useState<boolean>(false);
  const [veteranAffinity, setVeteranAffinity] = useState<VeteranAffinityState>(() =>
    loadVeteranAffinity()
  );
  const [alchemy, setAlchemy] = useState<AlchemyState>(() => loadAlchemyState());
  const [greenhouse, setGreenhouse] = useState<GreenhouseState>(() => loadGreenhouseState());
  const [equippedHonorTitleId, setEquippedHonorTitleId] = useState<string>(() =>
    loadEquippedHonorTitleId()
  );
  const [seasonalShop, setSeasonalShop] = useState<SeasonalShopState>(() =>
    loadSeasonalShopState()
  );
  const [bonusesModalOpen, setBonusesModalOpen] = useState<boolean>(false);
  const [primedElement, setPrimedElement] = useState<{
    element: ReactionElement;
    expiresAt: number;
  } | null>(null);
  const [bossCounters, setBossCounters] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem("shinobi-boss-counters-v1"));
      return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
    } catch {
      return 0;
    }
  });
  const [bossTelegraph, setBossTelegraph] = useState<{
    id: number;
    name: string;
    deadline: number;
    durationMs: number;
  } | null>(null);
  const [isGoldenEnemy, setIsGoldenEnemy] = useState<boolean>(false);
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem("shinobi-ambient-audio-v1") === "1";
    } catch {
      return false;
    }
  });
  const goldenEnemyRef = useRef<boolean>(false);
  const [synergyCharge, setSynergyCharge] = useState<number>(35);
  const [hideSmartBanner, setHideSmartBanner] = useState<boolean>(false);
  const [battleToolsOpen, setBattleToolsOpen] = useState<boolean>(false);
  const [strikePulse, setStrikePulse] = useState<boolean>(false);
  const [summonHistory, setSummonHistory] = useState<SummonHistoryEntry[]>(() => loadSummonHistory());
  const [missionsTab, setMissionsTab] = useState<"daily" | "challenges" | "season">("daily");
  const [villageTab, setVillageTab] = useState<"konoha" | "garden" | "commerce">("konoha");
  const [heroTab, setHeroTab] = useState<"profile" | "forge" | "archives" | "dojo">("profile");
  const [autoJutsu, setAutoJutsu] = useState<AutoJutsuConfig>(() => loadAutoJutsuConfig());
  const [compareOpen, setCompareOpen] = useState(false);
  const [offlineReportOpen, setOfflineReportOpen] = useState(false);
  const offlineShownRef = useRef(false);
  const [critFlashKey, setCritFlashKey] = useState(0);
  const [synergyGuideOpen, setSynergyGuideOpen] = useState(false);
  const [campaignTab, setCampaignTab] = useState<"atlas" | "chronicles">("atlas");
  const [themeId, setThemeId] = useState<AppThemeId>(() => loadSavedTheme());
  const [fxEnabled, setFxEnabled] = useState<boolean>(() => loadSavedFx());
  const [chakraFxMode, setChakraFxMode] = useState<ChakraFxMode>(() => loadSavedChakraFx());
  const [seasonAtmosphere, setSeasonAtmosphere] = useState<SeasonAtmosphereId>(() => loadSavedSeasonFx());
  const [expTick, setExpTick] = useState<number>(() => Date.now());
  const [showIntro, setShowIntro] = useState<boolean>(() => !hasSeenIntro());
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCampaignId, setActiveCampaignId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [ultimateReady, setUltimateReady] = useState(true);
  const [ultimatePct, setUltimatePct] = useState(100);
  const [manualReady, setManualReady] = useState(true);
  const [hitSequence, setHitSequence] = useState(0);
  const [hitVariant, setHitVariant] = useState<ImpactVariant>("normal");
  const [cutIn, setCutIn] = useState<{
    id: number;
    name: string;
    portraitSrc?: string;
    technique: string;
    kanji: string;
    variant: ImpactVariant;
    isUR?: boolean;
  } | null>(null);
  const [floatingHits, setFloatingHits] = useState<FloatingHit[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [arenaShake, setArenaShake] = useState<"none" | "light" | "heavy">("none");
  const [ghostHealth, setGhostHealth] = useState(state.health);
  const [summonRitual, setSummonRitual] = useState<SummonRitualPayload | null>(null);
  const [multiSummon, setMultiSummon] = useState<MultiSummonPayload | null>(null);
  const [skillReady, setSkillReady] = useState(true);
  const [orb, setOrb] = useState<{ id: number; left: number; top: number } | null>(null);
  const [achFilter, setAchFilter] = useState<"all" | "ready" | "active" | "done">("all");
  const prevStageRef = useRef<number>(state.stage);
  const activeMobileNavRef = useRef<HTMLButtonElement | null>(null);
  const hitIdRef = useRef(1);
  const comboTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const arenaParticlesRef = useRef<ChakraParticleCanvasHandle | null>(null);
  const arenaDraggingRef = useRef(false);

  const dispatchedIds = useMemo(() => getDispatchedNinjaIds(state), [state.expeditions]);
  const readyExpeditionsCount = useMemo(
    () => (state.expeditions ?? []).filter((e) => expTick >= e.endsAt).length,
    [expTick, state.expeditions]
  );
  const enemyAffinity = useMemo(() => getStageEnemyAffinity(state.stage), [state.stage]);
  const maxNinjaPower = useMemo(
    () =>
      Math.max(
        1,
        ...state.ninjas.map((n) =>
          Math.round(n.power * (1 + getTranscendenceBonuses(n).powerPct / 100))
        )
      ),
    [state.ninjas]
  );
  const filteredNinjas = useMemo(() => {
    let list = state.ninjas;
    const q = ninjaSearch.trim().toLowerCase();
    if (ninjaOnlyFavs) {
      list = list.filter((n) => favoriteNinjaIds.includes(n.id));
    }
    if (q) {
      list = list.filter(
        (n) =>
          n.name.toLowerCase().includes(q) ||
          n.role.toLowerCase().includes(q) ||
          n.element.toLowerCase().includes(q) ||
          n.rarity.toLowerCase().includes(q) ||
          rankName(n.level).toLowerCase().includes(q)
      );
    }
    if (ninjaElementFilter !== "all") {
      list = list.filter((n) => n.element === ninjaElementFilter);
    }
    if (ninjaRarityFilter !== "all") {
      list = list.filter((n) => n.rarity === ninjaRarityFilter);
    }
    if (ninjaSort === "power") {
      return [...list].sort(
        (a, b) =>
          Math.round(b.power * (1 + getTranscendenceBonuses(b).powerPct / 100)) -
          Math.round(a.power * (1 + getTranscendenceBonuses(a).powerPct / 100))
      );
    }
    if (ninjaSort === "level") {
      return [...list].sort((a, b) => b.level - a.level || b.power - a.power);
    }
    return list;
  }, [state.ninjas, ninjaSearch, ninjaOnlyFavs, favoriteNinjaIds, ninjaElementFilter, ninjaRarityFilter, ninjaSort]);
  const hasNinjaFilters =
    ninjaElementFilter !== "all" ||
    ninjaRarityFilter !== "all" ||
    ninjaSort !== "team" ||
    ninjaSearch.trim().length > 0 ||
    ninjaOnlyFavs;
  const handleToggleFavNinja = useCallback((id: number) => {
    setFavoriteNinjaIds(toggleFavoriteNinja(id));
  }, []);
  const handleSelectNinja = useCallback((id: number) => {
    setSelected(id);
    setNinjaModalTab("info");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    try {
      localStorage.setItem(THEME_KEY, themeId);
    } catch {
      // Optional storage
    }
  }, [themeId]);

  useEffect(() => {
    document.documentElement.dataset.fx = fxEnabled ? "rich" : "calm";
    try {
      localStorage.setItem(FX_KEY, fxEnabled ? "rich" : "calm");
    } catch {
      // Optional storage
    }
  }, [fxEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAKRA_FX_KEY, chakraFxMode);
    } catch {
      // Optional storage
    }
  }, [chakraFxMode]);

  useEffect(() => {
    try {
      localStorage.setItem(SEASON_FX_KEY, seasonAtmosphere);
    } catch {
      // Optional storage
    }
  }, [seasonAtmosphere]);

  useEffect(() => {
    if (!(state.expeditions?.length)) return;
    const id = window.setInterval(() => setExpTick(Date.now()), 5000);
    return () => window.clearInterval(id);
  }, [state.expeditions?.length]);

  const level = playerLevel(state.rpg.xp);
  const rank = rankName(level);
  const powerInfo = teamPowerBreakdown(state);
  const bondInfo = useMemo(
    () => evaluateDuoBonds(state.ninjas, state.ninjas.slice(0, 4)),
    [state.ninjas]
  );
  const captainPassive = useMemo(
    () => getCaptainPassive(state.ninjas[0]),
    [state.ninjas]
  );
  const masteryBonuses = useMemo(
    () => computeMasteryBonuses(mastery),
    [mastery]
  );
  const doctrineBonuses = useMemo(
    () => computeDoctrineBonuses(doctrines),
    [doctrines]
  );
  const artifactBonuses = useMemo(
    () => computeArtifactBonuses(artifactCodex.claimedIds),
    [artifactCodex.claimedIds]
  );
  const artifactCtx = useMemo<ArtifactContext>(
    () => ({
      stage: state.stage,
      wins: state.wins,
      summons: state.summons,
      upgrades: state.upgrades,
      rosterCount: state.ninjas.length,
      hasUR: state.ninjas.some((n) => n.rarity === "UR"),
      shadowsCleared: fiveShadows.totalCleared,
      maxCombo,
    }),
    [state.stage, state.wins, state.summons, state.upgrades, state.ninjas, fiveShadows.totalCleared, maxCombo]
  );
  const readyArtifactsCount = useMemo(
    () => countReadyArtifacts(artifactCodex, artifactCtx),
    [artifactCodex, artifactCtx]
  );
  const isGuardBroken = guardBrokenUntil > expTick;
  const guardBreakDamageMult = isGuardBroken ? 1.5 : 1;
  const arenaWeather = useMemo(() => getCurrentArenaWeather(expTick), [Math.floor(expTick / 120000)]);
  const daytime = useMemo(() => getRealDaytimeBand(new Date(expTick)), [Math.floor(expTick / 600000)]);
  const elixirBonuses = useMemo(() => getActiveElixirBonuses(alchemy, expTick), [alchemy, expTick]);
  const readyHerbsCount = useMemo(
    () => countReadyPlots(greenhouse, expTick),
    [greenhouse, expTick]
  );
  const veteranTeamBonusPct = useMemo(
    () =>
      computeTeamVeteranBonusPct(
        veteranAffinity,
        state.ninjas.slice(0, 4).map((n) => n.id)
      ),
    [veteranAffinity, state.ninjas]
  );
  const stanceDef = useMemo(() => getTeamStanceDef(stance), [stance]);
  const forgeBonuses = useMemo(
    () => getForgeBonuses(state.rpg, forge, powerInfo.total),
    [state.rpg, forge, powerInfo.total]
  );
  const totalCritBonusPct =
    forgeBonuses.critBonusPct +
    bondInfo.totalCritPct +
    captainPassive.critPct +
    doctrineBonuses.critBonusPct +
    artifactBonuses.critPct +
    arenaWeather.critPct +
    elixirBonuses.critPct +
    stanceDef.critPct;
  const bestiaryBonusPct = useMemo(() => computeBestiaryBonusPct(bestiary), [bestiary]);
  const totalPower = Math.round(
    (powerInfo.total + forgeBonuses.totalBonusPower) *
      (1 +
        (bondInfo.totalPowerPct +
          captainPassive.powerPct +
          masteryBonuses.teamPowerPct +
          doctrineBonuses.teamPowerPct +
          artifactBonuses.powerPct +
          veteranTeamBonusPct +
          elixirBonuses.powerPct +
          bestiaryBonusPct +
          stanceDef.powerPct) /
          100)
  );
  const liveIncomeRates = useMemo(() => {
    const guildMult = 1 + guildIdleBonus(state.guild?.xp ?? 0);
    const prestige = getPrestigeStats(state);
    const baseGold =
      (1 + (state.rpg.buildings.forge ?? 1)) *
      (1 + 0.25 * ((state.rpg.buildings.grenier ?? 1) - 1)) *
      (state.hunts?.rogues.includes("hozan") ? 1.2 : 1) *
      guildMult;
    const baseChakra =
      (state.rpg.buildings.tower ?? 1) *
      (1 + 0.2 * ((state.rpg.buildings.sanctuaire ?? 1) - 1)) *
      (state.hunts?.rogues.includes("reiko") ? 1.2 : 1) *
      guildMult;
    const goldMult =
      prestige.goldMultiplier *
      prestige.idleMultiplier *
      Math.max(
        0.5,
        1 +
          (doctrineBonuses.goldIdlePct +
            artifactBonuses.goldPct +
            arenaWeather.goldIdlePct +
            elixirBonuses.goldIdlePct +
            stanceDef.goldIdlePct) /
            100
      );
    const chakraMult =
      prestige.idleMultiplier *
      Math.max(
        0.5,
        1 +
          (doctrineBonuses.chakraIdlePct +
            artifactBonuses.chakraPct +
            arenaWeather.chakraIdlePct +
            elixirBonuses.chakraIdlePct +
            stanceDef.chakraIdlePct) /
            100
      );
    return {
      goldPerSec: baseGold * goldMult,
      chakraPerSec: baseChakra * chakraMult,
    };
  }, [
    state,
    doctrineBonuses.goldIdlePct,
    doctrineBonuses.chakraIdlePct,
    artifactBonuses.goldPct,
    artifactBonuses.chakraPct,
    arenaWeather.goldIdlePct,
    arenaWeather.chakraIdlePct,
    elixirBonuses.goldIdlePct,
    elixirBonuses.chakraIdlePct,
    stanceDef.goldIdlePct,
    stanceDef.chakraIdlePct,
  ]);
  const handleSelectStance = useCallback(
    (next: TeamStanceId) => {
      if (next === stance) return;
      setStance(next);
      saveTeamStance(next);
      sound.play("ui");
      const meta = getTeamStanceDef(next);
      setNotice(`Posture ${meta.kanji} ${meta.label} activée (${meta.shortEffect})`);
      setSecretAch((prev) => {
        if (prev.stanceSwitched) return prev;
        const updated = { ...prev, stanceSwitched: true };
        saveSecretAchState(updated);
        return updated;
      });
    },
    [stance, sound]
  );
  const handleBenchChange = useCallback((next: BenchTrainingState) => {
    setBenchTraining(next);
    saveBenchTrainingState(next);
  }, []);
  const readyBenchLevels = useMemo(() => {
    const valid = new Set(state.ninjas.map((n) => n.id));
    return countReadyBenchLevels(benchTraining, state.rpg.buildings.dojo ?? 1, expTick, valid);
  }, [benchTraining, state.ninjas, state.rpg.buildings.dojo, expTick]);
  const nextBestUpgrade = useMemo(
    () => computeNextBestUpgrade(state, doctrines, mastery),
    [state, doctrines, mastery]
  );
  const handleSmartUpgrade = useCallback(
    async (suggestion: NextBestUpgrade) => {
      if (suggestion.kind === "ninja-upgrade" && suggestion.ninjaId) {
        const res = await act({ type: "upgrade", id: suggestion.ninjaId });
        if (res) {
          sound.play("upgrade");
          setNotice(res.message || `${suggestion.label} !`);
        }
        return;
      }
      if (suggestion.kind === "building" && suggestion.buildingKey) {
        const res = await act({ type: "building", key: suggestion.buildingKey });
        if (res) {
          sound.play("upgrade");
          setNotice(res.message || `${suggestion.label} amélioré !`);
        }
        return;
      }
      if (suggestion.targetView) {
        sound.play("ui");
        setView(suggestion.targetView);
      }
    },
    [act, sound]
  );
  const ninja = state.ninjas.find((n) => n.id === selected);

  const teamSkills = Object.entries(SKILLS)
    .filter(([element, def]) =>
      state.ninjas.slice(0, 4).some((n) => n.element === element && n.level >= def.minLevel)
    )
    .map(([element, def]) => ({ element, def }))
    .slice(0, 3);

  const handleIntroComplete = useCallback(() => {
    try {
      localStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Optional storage
    }
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if (!ready || showIntro || offlineShownRef.current) return;
    if (state.seconds >= 60 && (state.idleGold >= 120 || state.idleChakra >= 40)) {
      offlineShownRef.current = true;
      setNotice(
        `Butin d’exploration prêt : +${fmt(state.idleGold)} ryō · +${fmt(state.idleChakra)} chakra`
      );
    }
  }, [ready, showIntro, state.seconds, state.idleGold, state.idleChakra]);

  useEffect(() => {
    saveAutoJutsuConfig(autoJutsu);
  }, [autoJutsu]);

  useEffect(() => {
    if (ready && state.stage > prevStageRef.current) {
      const prevChapter = Math.ceil(prevStageRef.current / 10);
      const nextChapter = Math.ceil(state.stage / 10);
      setEnemyGuard(100);
      setGuardBrokenUntil(0);
      const defeatedKind = goldenEnemyRef.current
        ? "golden"
        : classifyEnemyForStage(prevStageRef.current);
      setBestiary((prev) => {
        const { next, newTierUnlocked } = recordBestiaryKill(prev, defeatedKind);
        saveBestiary(next);
        if (newTierUnlocked) {
          setNotice(
            `Bestiaire · ${newTierUnlocked.entry.name} palier ${newTierUnlocked.tier}/3 (+${newTierUnlocked.bonusPct}% puiss. permanent)`
          );
        }
        return next;
      });
      if (goldenEnemyRef.current) {
        goldenEnemyRef.current = false;
        setIsGoldenEnemy(false);
        void act({ type: "golden-bonus" }).then((res) => {
          if (res?.message) setNotice(res.message);
        });
        arenaParticlesRef.current?.spawnAtPercent(54, 42, "ultimate", 1.9);
      } else {
        const spawnGolden = state.stage % 7 === 0 || Math.random() < 0.2;
        if (spawnGolden) {
          goldenEnemyRef.current = true;
          setIsGoldenEnemy(true);
          setNotice("Un Shinobi Doré rare apparaît · ×5 ryō & +15 gemmes !");
        }
      }
      setVeteranAffinity((prev) => {
        const activeIds = state.ninjas.slice(0, 4).map((n) => n.id);
        const updated = recordSquadBattles(prev, activeIds, 1);
        saveVeteranAffinity(updated);
        return updated;
      });
      if (nextChapter > prevChapter) {
        const slot = (nextChapter - 1) % 5;
        const cTitle =
          slot === 4
            ? "Sommet de Givre"
            : slot === 3
              ? "Sanctuaire Volcanique"
              : slot === 2
                ? "Pont de la Lune"
                : slot === 1
                  ? "Sanctuaire du crépuscule"
                  : "La forêt des épreuves";
        setNotice(`Chapitre ${nextChapter} · ${cTitle}`);
        japaneseChime.play("chapter", sound.enabled);
      } else if (prevStageRef.current % 5 === 0) {
        japaneseChime.play("boss", sound.enabled);
      }
      sound.play("victory");
    }
    prevStageRef.current = state.stage;
  }, [ready, state.stage]);

  const chipEnemyGuard = useCallback(
    (rawAmount: number) => {
      if (guardBrokenUntil > Date.now()) return;
      const effAmount = Math.round(rawAmount * (1 + artifactBonuses.guardBreakPct / 100));
      setEnemyGuard((prev) => {
        const next = Math.max(0, prev - effAmount);
        if (next === 0 && prev > 0) {
          setGuardBrokenUntil(Date.now() + 4500);
          setArenaShake("heavy");
          triggerHaptic([22, 18, 30]);
          arenaParticlesRef.current?.spawnAtPercent(56, 44, "Foudre", 1.7);
          setNotice("GARDE BRISÉE ! +50 % dégâts pendant 4,5 s !");
          return 0;
        }
        return next;
      });
    },
    [guardBrokenUntil, artifactBonuses.guardBreakPct]
  );

  useEffect(() => {
    if (guardBrokenUntil <= 0) return;
    const waitMs = guardBrokenUntil - Date.now();
    if (waitMs <= 0) {
      setGuardBrokenUntil(0);
      setEnemyGuard(100);
      return;
    }
    const id = window.setTimeout(() => {
      setGuardBrokenUntil(0);
      setEnemyGuard(100);
    }, waitMs);
    return () => window.clearTimeout(id);
  }, [guardBrokenUntil]);

  const toggleZenMode = useCallback(() => {
    setZenMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("shinobi-zen-mode-v1", next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    sound.play("ui");
  }, [sound]);

  const togglePerfMode = useCallback(() => {
    setPerfMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("shinobi-perf-mode-v1", next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      setNotice(next ? "Mode Performance léger activé" : "Effets visuels complets rétablis");
      return next;
    });
    sound.play("ui");
  }, [sound]);

  const toggleLargeText = useCallback(() => {
    setLargeText((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("shinobi-a11y-large-text", next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      setNotice(next ? "Taille de texte agrandie activée" : "Taille de texte standard rétablie");
      return next;
    });
    sound.play("ui");
  }, [sound]);

  const toggleHighContrast = useCallback(() => {
    setHighContrast((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("shinobi-a11y-high-contrast", next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      setNotice(next ? "Contraste renforcé activé" : "Contraste standard rétabli");
      return next;
    });
    sound.play("ui");
  }, [sound]);

  const squadQuickUpgradeInfo = useMemo(() => {
    const activeSquad = state.ninjas.slice(0, 4);
    if (activeSquad.length === 0) return { count: 0, cheapestCost: 0 };
    const cheapestCost = Math.min(...activeSquad.map((n) => upgradeCost(n.level)));
    let budget = state.gold;
    let count = 0;
    const simulatedLevels = activeSquad.map((n) => n.level);
    while (count < 8) {
      let bestIdx = -1;
      let bestCost = Infinity;
      for (let i = 0; i < simulatedLevels.length; i++) {
        const c = upgradeCost(simulatedLevels[i]);
        if (c < bestCost) {
          bestCost = c;
          bestIdx = i;
        }
      }
      if (bestIdx === -1 || budget < bestCost) break;
      budget -= bestCost;
      simulatedLevels[bestIdx] += 1;
      count += 1;
    }
    return { count, cheapestCost };
  }, [state.ninjas, state.gold]);

  const handleQuickUpgradeSquad = useCallback(async () => {
    if (quickUpgrading || busy || !ready) return;
    const squad = state.ninjas.slice(0, 4);
    if (squad.length === 0) return;
    setQuickUpgrading(true);
    try {
      const sim = squad.map((n) => ({ id: n.id, level: n.level }));
      let budget = state.gold;
      let upgraded = 0;
      let spent = 0;
      while (upgraded < 8) {
        let bestIdx = -1;
        let bestCost = Infinity;
        for (let i = 0; i < sim.length; i++) {
          const c = upgradeCost(sim[i].level);
          if (c < bestCost) {
            bestCost = c;
            bestIdx = i;
          }
        }
        if (bestIdx === -1 || budget < bestCost) break;
        const target = sim[bestIdx];
        const res = await act({ type: "upgrade", id: target.id });
        if (!res) break;
        budget -= bestCost;
        spent += bestCost;
        target.level += 1;
        upgraded += 1;
      }
      if (upgraded > 0) {
        sound.play("upgrade");
        setNotice(`Équipe renforcée : +${upgraded} niveau${upgraded > 1 ? "x" : ""} (${fmt(spent)} ryō)`);
      } else {
        setNotice(`Ryō insuffisants (${fmt(squadQuickUpgradeInfo.cheapestCost)} requis)`);
      }
    } finally {
      setQuickUpgrading(false);
    }
  }, [quickUpgrading, busy, ready, state.ninjas, state.gold, act, sound, squadQuickUpgradeInfo.cheapestCost]);

  const toggleAmbientAudio = useCallback(() => {
    setAmbientEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("shinobi-ambient-audio-v1", next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      if (next && sound.enabled) {
        ambientAudio.start(seasonAtmosphere);
        setNotice("Ambiance sonore saisonnière activée");
      } else {
        ambientAudio.stop();
        setNotice("Ambiance sonore désactivée");
      }
      return next;
    });
  }, [sound.enabled, seasonAtmosphere]);

  useEffect(() => {
    if (ambientEnabled && sound.enabled) {
      ambientAudio.start(seasonAtmosphere);
    } else {
      ambientAudio.stop();
    }
    return () => {
      ambientAudio.stop();
    };
  }, [ambientEnabled, sound.enabled]);

  useEffect(() => {
    ambientAudio.updateSeason(seasonAtmosphere);
  }, [seasonAtmosphere]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const tabMap: Record<string, string> = {
        "1": "adventure",
        "2": "ninjas",
        "3": "summons",
        "4": "village",
        "5": "hero",
        "6": "missions",
      };
      if (tabMap[e.key]) {
        chooseTab(tabMap[e.key]);
        return;
      }
      if (e.key.toLowerCase() === "p") {
        togglePerfMode();
        return;
      }
      if (view !== "adventure") return;
      if (e.code === "Space") {
        e.preventDefault();
        void strike();
      } else if (e.key.toLowerCase() === "r") {
        void ultimate();
      } else if (e.key.toLowerCase() === "t") {
        void triggerTeamCombo();
      } else if (e.key.toLowerCase() === "e") {
        void triggerBossCounter();
      } else if (e.key.toLowerCase() === "z") {
        toggleZenMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    const btn = activeMobileNavRef.current;
    if (btn && btn.offsetParent !== null) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [view]);

  const handleQuietReveal = useCallback((payload: ScrollRevealPayload) => {
    const summary = payload.rewards
      .map((r) => `${r.value} ${r.label}`)
      .slice(0, 3)
      .join(" · ");
    setNotice(summary ? `${payload.title} · ${summary}` : payload.title);
  }, []);

  useEffect(() => {
    if (!cutIn) return;
    const timer = setTimeout(() => setCutIn(null), cutIn.isUR ? 1150 : 780);
    return () => clearTimeout(timer);
  }, [cutIn]);

  useEffect(() => {
    if (manualReady) return;
    const timer = setTimeout(() => setManualReady(true), MANUAL_ATTACK_COOLDOWN);
    return () => clearTimeout(timer);
  }, [manualReady]);

  useEffect(() => {
    if (orb) return;
    const spawn = setTimeout(
      () =>
        setOrb({
          id: Date.now(),
          left: 12 + Math.random() * 64,
          top: 20 + Math.random() * 38,
        }),
      20000 + Math.random() * 10000
    );
    return () => clearTimeout(spawn);
  }, [orb]);

  useEffect(() => {
    if (!orb) return;
    const fade = setTimeout(() => setOrb(null), 7000);
    return () => clearTimeout(fade);
  }, [orb]);

  useEffect(() => {
    if (skillReady) return;
    const timer = setTimeout(() => setSkillReady(true), 12000);
    return () => clearTimeout(timer);
  }, [skillReady]);

  useEffect(() => {
    if (!hitSequence) return;
    const timer = setTimeout(() => setHitSequence(0), 450);
    return () => clearTimeout(timer);
  }, [hitSequence]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (ultimateReady) {
      setUltimatePct(100);
      return;
    }
    const start = Date.now();
    setUltimatePct(0);
    const interval = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / 8000) * 100));
      setUltimatePct(pct);
      if (pct >= 100) {
        window.clearInterval(interval);
        setUltimateReady(true);
      }
    }, 120);
    return () => window.clearInterval(interval);
  }, [ultimateReady]);

  useEffect(() => {
    if (ghostHealth <= state.health) {
      setGhostHealth(state.health);
      return;
    }
    const timer = setTimeout(() => setGhostHealth(state.health), 420);
    return () => clearTimeout(timer);
  }, [ghostHealth, state.health]);

  useEffect(() => {
    if (arenaShake === "none") return;
    const timer = setTimeout(() => setArenaShake("none"), arenaShake === "heavy" ? 420 : 280);
    return () => clearTimeout(timer);
  }, [arenaShake]);

  useEffect(() => {
    return () => {
      if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
    };
  }, []);

  const triggerHitFx = useCallback(
    (
      amount: number,
      variant: ImpactVariant,
      opts?: { crit?: boolean; superCrit?: boolean; weakness?: boolean; label?: string }
    ) => {
      const id = hitIdRef.current++;
      const crit = Boolean(opts?.crit);
      const superCrit = Boolean(opts?.superCrit);
      const weakness = Boolean(opts?.weakness);
      // Alternate left/right lanes around enemy so numbers stay legible instead of piling up
      const lane = id % 3;
      const laneOffset = lane === 0 ? -9 : lane === 1 ? 0 : 10;
      const x = 58 + laneOffset + (Math.random() - 0.5) * 6;
      const y = 34 + (lane === 1 ? -6 : 2) + (Math.random() - 0.5) * 6;
      const tilt = superCrit ? -5 + Math.random() * 10 : crit ? -3 + Math.random() * 6 : 0;
      setFloatingHits((prev) => [
        ...prev.slice(-3),
        { id, amount, variant, crit, superCrit, weakness, tilt, label: opts?.label, x, y },
      ]);
      setTimeout(() => {
        setFloatingHits((prev) => prev.filter((h) => h.id !== id));
      }, superCrit ? 960 : crit ? 880 : 780);
      // Re-trigger fighter lunge & recoil animation cleanly on every hit without remounting sprites
      setStrikePulse(false);
      requestAnimationFrame(() => setStrikePulse(true));
      setCombo((c) => {
        const next = c + 1;
        setMaxCombo((m) => (next > m ? next : m));
        return next;
      });
      if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
      comboTimerRef.current = setTimeout(() => setCombo(0), 2100);
      if (superCrit || variant === "ultimate") {
        setCritFlashKey((k) => k + 1);
      }
      setArenaShake(variant === "ultimate" || superCrit ? "heavy" : "light");
    },
    []
  );

  useEffect(() => {
    if (!strikePulse) return;
    const t = window.setTimeout(() => setStrikePulse(false), 300);
    return () => window.clearTimeout(t);
  }, [strikePulse]);

  async function strike() {
    if (!ready || !manualReady || busy) return;
    setManualReady(false);
    const hasWeakMember = state.ninjas.slice(0, 4).some((n) => n.element === enemyAffinity.weakness);
    const superCrit = combo > 0 && combo % 5 === 4;
    const crit = superCrit || Math.random() < 0.16;
    const critMult = superCrit
      ? 2.25 + totalCritBonusPct / 100
      : crit
        ? 1.8 + totalCritBonusPct / 100
        : 1;
    const weakMult = hasWeakMember ? 1.15 : 1;
    const dmg = Math.round(battleDamage(totalPower) * critMult * weakMult);
    setHitVariant(hasWeakMember ? enemyAffinity.weakness : "normal");
    setHitSequence((v) => v + 1);
    triggerHitFx(dmg, hasWeakMember ? enemyAffinity.weakness : "normal", {
      crit,
      superCrit,
      weakness: hasWeakMember,
      label: superCrit
        ? "DÉVASTATEUR !"
        : crit
          ? `CRITIQUE ×${critMult.toFixed(1)}`
          : hasWeakMember
            ? "FAIBLESSE !"
            : undefined,
    });
    if (crit || superCrit) triggerHaptic(superCrit ? [18, 22, 26] : 16);
    arenaParticlesRef.current?.spawnAtPercent(
      54,
      44,
      hasWeakMember ? enemyAffinity.weakness : "normal",
      superCrit ? 1.75 : crit ? 1.45 : 1
    );
    sound.play("attack");
    setSynergyCharge((prev) => Math.min(100, prev + 12));
    chipEnemyGuard(hasWeakMember ? 24 : 18);
    const result = await act({ type: "attack" });
    if (result?.message) setNotice(result.message);
  }

  async function ultimate() {
    if (!ready || !ultimateReady || busy) return;
    const result = await act({ type: "ultimate" });
    if (result && !result.message) {
      setUltimateReady(false);
      setHitVariant("ultimate");
      setHitSequence((v) => v + 1);
      setSynergyCharge((prev) => Math.min(100, prev + 25));
      chipEnemyGuard(42);
      if (fxEnabled) {
        const leader = state.ninjas[0];
        const isUR = leader?.rarity === "UR";
        const urTech: Record<number, { name: string; kanji: string }> = {
          11: { name: "FOUDRE CÉLESTE", kanji: "雷" },
          14: { name: "HIRAISHIN · ÉCLAIR", kanji: "閃" },
          15: { name: "TENGAI SHINSEI", kanji: "極" },
          16: { name: "MOKUTON · COLOSSE", kanji: "木" },
          17: { name: "KAMUI · VORTEX", kanji: "虚" },
          18: { name: "SHINRA TENSEI", kanji: "神" },
          21: { name: "YAGAI · DRAGON ROUGE", kanji: "龍" },
        };
        const sig = leader && isUR ? urTech[leader.portrait] : undefined;
        setCutIn({
          id: Date.now(),
          name: leader ? leader.name : "Chef d'escouade",
          ...(leader ? { portraitSrc: ninjaPortraits[leader.portrait] } : {}),
          technique: sig?.name ?? "RASENGAN",
          kanji: sig?.kanji ?? "螺旋",
          variant: "ultimate",
          isUR,
        });
      }
      const ultDmg = Math.round(
        battleDamage(totalPower, true) * (1 + totalCritBonusPct / 100) * guardBreakDamageMult
      );
      triggerHitFx(ultDmg, "ultimate", { crit: true, superCrit: true, label: isGuardBroken ? "RASENGAN ×1,5 !" : "RASENGAN !" });
      triggerHaptic([18, 28, 36]);
      arenaParticlesRef.current?.spawnAtPercent(54, 42, "ultimate", 1.8);
      sound.play("ultimate");
      setNotice("Rasengan ! Une vague de chakra frappe l’ennemi.");
    } else {
      setNotice(result?.message ?? "Action non confirmée. Réessayez.");
    }
  }

  async function triggerTeamCombo() {
    if (!ready || busy || synergyCharge < 100) return;
    const result = await act({ type: "team-combo" });
    if (result) {
      setSynergyCharge(0);
      setHitVariant("ultimate");
      setHitSequence((v) => v + 1);
      chipEnemyGuard(100);
      if (fxEnabled) {
        const lead = state.ninjas[0];
        const hasURLead = state.ninjas.slice(0, 4).some((n) => n.rarity === "UR");
        setCutIn({
          id: Date.now() + 1,
          name: "ESCOUADE COMPLÈTE",
          ...(lead ? { portraitSrc: ninjaPortraits[lead.portrait] } : {}),
          technique: "FRAPPE ULTIME D’ÉQUIPE",
          kanji: hasURLead ? "極" : "合",
          variant: "ultimate",
          isUR: hasURLead,
        });
      }
      const comboDmg = Math.round(battleDamage(totalPower, true, 3.8) * guardBreakDamageMult);
      triggerHitFx(comboDmg, "ultimate", {
        crit: true,
        superCrit: true,
        weakness: true,
        label: "ASSAUT COMBINÉ ×4 !",
      });
      triggerHaptic([28, 26, 28, 42]);
      arenaParticlesRef.current?.spawnAtPercent(48, 38, "ultimate", 2.1);
      arenaParticlesRef.current?.spawnAtPercent(60, 46, "Feu", 1.6);
      sound.play("ultimate");
      if (result.message) setNotice(result.message);
    }
  }

  useEffect(() => {
    if (!auto || view !== "adventure" || synergyCharge >= 100) return;
    const id = window.setInterval(() => {
      setSynergyCharge((prev) => Math.min(100, prev + 4));
    }, 1000);
    return () => window.clearInterval(id);
  }, [auto, view, synergyCharge >= 100]);

  const handleEquipHonorTitle = useCallback((id: string) => {
    setEquippedHonorTitleId(id);
    saveEquippedHonorTitleId(id);
    const def = getHonorTitleById(id);
    setNotice(`Titre équipé : ${def.kanji} ${def.label}`);
  }, []);

  const honorTitleCtx = useMemo<HonorTitleCtx>(
    () => ({
      state,
      unlockedArtifactsCount: artifactCodex.claimedIds.length,
      herbsHarvested: greenhouse.totalHarvested,
      secretsFound: secretAch.claimedIds.length,
      bossCounters,
    }),
    [state, artifactCodex.claimedIds.length, greenhouse.totalHarvested, secretAch.claimedIds.length, bossCounters]
  );

  const equippedHonorTitle = useMemo(
    () => getHonorTitleById(equippedHonorTitleId),
    [equippedHonorTitleId]
  );

  async function triggerBossCounter() {
    if (!ready || busy || !bossTelegraph) return;
    if (Date.now() > bossTelegraph.deadline) {
      setBossTelegraph(null);
      return;
    }
    setBossTelegraph(null);
    const result = await act({ type: "boss-counter" });
    if (result) {
      setBossCounters((prev) => {
        const next = prev + 1;
        try {
          localStorage.setItem("shinobi-boss-counters-v1", String(next));
        } catch {
          // Ignore storage error
        }
        return next;
      });
      setHitVariant("ultimate");
      setHitSequence((v) => v + 1);
      setSynergyCharge((prev) => Math.min(100, prev + 18));
      chipEnemyGuard(35);
      if (fxEnabled) {
        const leader = state.ninjas[0];
        setCutIn({
          id: Date.now() + 2,
          name: leader ? leader.name : "Chef d'escouade",
          portraitSrc: leader ? ninjaPortraits[leader.portrait] : undefined,
          technique: "ESQUIVE & CONTRE",
          kanji: "反",
          variant: "Foudre",
        });
      }
      const counterDmg = Math.round(battleDamage(totalPower, false, 2.6) * guardBreakDamageMult);
      triggerHitFx(counterDmg, "Foudre", {
        crit: true,
        superCrit: true,
        label: "CONTRE ×2,6 !",
      });
      triggerHaptic([16, 18, 28]);
      arenaParticlesRef.current?.spawnAtPercent(54, 42, "Foudre", 1.7);
      sound.play("ultimate");
      if (result.message) setNotice(result.message);
    }
  }

  useEffect(() => {
    if (!ready || view !== "adventure") {
      setBossTelegraph(null);
      return;
    }
    const isBossStage = state.stage % 5 === 0 || isGoldenEnemy;
    const intervalMs = isBossStage ? 9500 : 15000;
    const attacks = ["Lame de brume", "Frappe éclair", "Faucheuse d’ombre", "Impact sismique"];
    const timer = window.setInterval(() => {
      setBossTelegraph((cur) => {
        if (cur && cur.deadline > Date.now()) return cur;
        const durationMs = 2600;
        const name = attacks[Math.floor(Math.random() * attacks.length)] ?? "Frappe lourde";
        return { id: Date.now(), name, deadline: Date.now() + durationMs, durationMs };
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [ready, view, state.stage, isGoldenEnemy]);

  useEffect(() => {
    if (!bossTelegraph) return;
    const remaining = Math.max(0, bossTelegraph.deadline - Date.now());
    const t = window.setTimeout(() => {
      setBossTelegraph((cur) => (cur && cur.id === bossTelegraph.id ? null : cur));
    }, remaining + 80);
    return () => window.clearTimeout(t);
  }, [bossTelegraph]);

  async function combatSettings(enabled: boolean, nextSpeed: 1 | 2 | 3) {
    sound.play("ui");
    await act({ type: "auto", enabled, speed: nextSpeed });
  }

  async function grabOrb() {
    if (!ready || busy || !orb) return;
    setOrb(null);
    sound.play("upgrade");
    const result = await act({ type: "orb" });
    if (result?.message) {
      setNotice(result.message);
      if (result.message.includes("ultime")) setUltimateReady(true);
    }
  }

  const isSkillElement = (
    e: string
  ): e is "Feu" | "Foudre" | "Terre" | "Vent" | "Taijutsu" =>
    ["Feu", "Foudre", "Terre", "Vent", "Taijutsu"].includes(e);

  async function castSkill(element: string) {
    if (!ready || !skillReady || busy) return;
    const def = SKILLS[element];
    if (!def || state.chakra < def.cost) return;
    const before = state.chakra;
    if (!isSkillElement(element)) return;
    const result = await act({ type: "skill", element });
    if (result && result.state.chakra < before) {
      setSkillReady(false);
      setHitVariant(element);
      setHitSequence((v) => v + 1);
      if (fxEnabled) {
        const caster =
          state.ninjas.slice(0, 4).find((n) => n.element === element) ?? state.ninjas[0];
        setCutIn({
          id: Date.now(),
          name: caster ? caster.name : "Shinobi",
          portraitSrc: caster ? ninjaPortraits[caster.portrait] : undefined,
          technique: def.name.toUpperCase(),
          kanji: def.kanji,
          variant: element,
        });
      }
      const isWeak = element === enemyAffinity.weakness;
      const weatherElemMod = getWeatherElementMod(arenaWeather, element);
      const masteryJutsuPct = masteryBonuses.elementJutsuPct[element] ?? 0;
      const skillDmg = Math.round(
        battleDamage(totalPower, false, def.mult) *
          (isWeak ? 1.25 : 1) *
          Math.max(
            0.4,
            1 +
              (totalCritBonusPct +
                masteryJutsuPct +
                doctrineBonuses.jutsuDmgPct +
                artifactBonuses.jutsuPct +
                weatherElemMod) /
                100
          ) *
          guardBreakDamageMult
      );
      chipEnemyGuard(isWeak ? 45 : 28);
      const weatherHint =
        weatherElemMod > 0
          ? `Météo +${weatherElemMod}%`
          : weatherElemMod < 0
            ? `Météo ${weatherElemMod}%`
            : "";
      triggerHitFx(skillDmg, element, {
        crit: true,
        superCrit: isWeak || isGuardBroken || weatherElemMod >= 20,
        weakness: isWeak,
        label: isGuardBroken
          ? `RUPTURE +50% · ${def.kanji}`
          : isWeak
            ? `${def.kanji} FAIBLESSE !`
            : weatherHint
              ? `${def.kanji} ${weatherHint}`
              : `${def.kanji} ${def.name}`,
      });
      arenaParticlesRef.current?.spawnAtPercent(54, 42, element, isWeak ? 1.7 : 1.5);
      sound.play("skill");
      setSynergyCharge((prev) => Math.min(100, prev + 20));

      // Check for chained Elemental Reaction within window
      const nowMs = Date.now();
      const activePrimer =
        primedElement && primedElement.expiresAt > nowMs ? primedElement.element : null;
      const reaction = activePrimer ? findElementalReaction(activePrimer, element) : null;
      if (reaction && activePrimer) {
        setPrimedElement(null);
        void act({
          type: "elemental-reaction",
          first: activePrimer,
          second: element,
        }).then((rxRes) => {
          const rxDmg = Math.round(
            battleDamage(totalPower, false, reaction.mult) * guardBreakDamageMult
          );
          chipEnemyGuard(reaction.guardChip);
          triggerHitFx(rxDmg, element, {
            crit: true,
            superCrit: true,
            weakness: true,
            label: `${reaction.kanji} ${reaction.name.toUpperCase()}`,
          });
          arenaParticlesRef.current?.spawnAtPercent(52, 40, "ultimate", 1.9);
          japaneseChime.play("reaction", sound.enabled);
          setNotice(rxRes?.message || `Réaction ${reaction.kanji} ${reaction.name} !`);
        });
      } else {
        setPrimedElement({ element, expiresAt: nowMs + REACTION_WINDOW_MS });
        const weatherNote =
          weatherElemMod > 0
            ? ` · ${arenaWeather.kanji} +${weatherElemMod}%`
            : weatherElemMod < 0
              ? ` · ${arenaWeather.kanji} ${weatherElemMod}%`
              : "";
        setNotice(`${def.kanji} ${def.name}${weatherNote} !`);
      }
    } else if (result?.message) {
      setNotice(result.message);
    }
  }

  useEffect(() => {
    if (!primedElement) return;
    const remain = Math.max(0, primedElement.expiresAt - Date.now());
    const t = window.setTimeout(() => setPrimedElement(null), remain + 50);
    return () => window.clearTimeout(t);
  }, [primedElement]);

  useEffect(() => {
    if (!ready || !auto || !autoJutsu.enabled || !skillReady || busy || view !== "adventure") return;
    const picked = pickAutoJutsu(
      teamSkills.map((t) => t.element),
      state.chakra,
      enemyAffinity.weakness,
      autoJutsu
    );
    if (!picked) return;
    const id = window.setTimeout(() => {
      void castSkill(picked);
    }, 320);
    return () => window.clearTimeout(id);
  }, [ready, auto, autoJutsu, skillReady, busy, view, state.chakra, enemyAffinity.weakness, teamSkills.length]);

  function chooseTab(id: string) {
    if (id === "intro") {
      setShowIntro(true);
      setMobileMenuOpen(false);
      return;
    }
    sound.play("ui");
    setView(id);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function fightNode(id: number, tacticalWin = false): Promise<string | undefined> {
    const result = await act({ type: "campaign-node", id, tacticalWin });
    if (result?.message) {
      setNotice(result.message);
      sound.play(result.message.includes("accomplie") || result.message.includes("rejouée") ? "victory" : "hurt");
    }
    return result?.message;
  }

  async function claimDailyMissions() {
    const result = await act({ type: "daily" });
    setNotice(
      result?.message ||
        (result ? "+150 gemmes · Missions accomplies !" : "Action non confirmée.")
    );
  }

  async function evolve() {
    if (!ninja) return;
    const result = await act({ type: "evolve", id: ninja.id });
    if (result?.message?.includes("s’éveille")) sound.play("victory");
    setNotice(
      result?.message || (result ? `${ninja.name} s’éveille !` : "Action non confirmée. Réessayez.")
    );
  }

  async function transcend() {
    if (!ninja) return;
    const result = await act({ type: "transcend", id: ninja.id });
    if (result?.message?.includes("Transcendance")) {
      sound.play("summonUR");
      triggerHaptic([18, 28, 36]);
    }
    setNotice(
      result?.message || (result ? `${ninja.name} transcendé !` : "Action non confirmée. Réessayez.")
    );
  }

  async function claimAchievement(id: string) {
    const result = await act({ type: "achievement", id });
    if (result?.message) {
      setNotice(result.message);
      sound.play("victory");
    }
  }

  async function upgrade() {
    if (!ninja) return;
    const result = await act({ type: "upgrade", id: ninja.id });
    if (result && !result.message) sound.play("upgrade");
    setNotice(
      result?.message ||
        (result ? `${ninja.name} amélioré !` : "Action non confirmée. Réessayez.")
    );
  }

  async function upgradeMulti(count: 5 | 10) {
    if (!ninja) return;
    const result = await act({ type: "upgrade-multi", id: ninja.id, count });
    if (result?.message?.includes("gagne")) sound.play("upgrade");
    setNotice(
      result?.message ||
        (result ? `${ninja.name} +${count} niveaux !` : "Action non confirmée.")
    );
  }

  const handleSaveFormation = (slot: FormationSlotId) => {
    const next = saveFormationSlot(slot, state.ninjas.slice(0, 4));
    setFormations(next);
    sound.play("ui");
    setNotice(`Formation « ${slot === "farm" ? "Farm" : slot === "boss" ? "Boss" : "Tour"} » enregistrée !`);
  };

  const handleLoadFormation = async (slot: FormationSlotId, ids: number[]) => {
    const res = await act({ type: "apply-formation", ids });
    if (res?.message) {
      setNotice(res.message);
      if (res.message.includes("chargée")) sound.play("optimize");
    }
  };

  const handleUpdateCosmetics = (next: ClanCosmetics) => {
    saveClanCosmetics(next);
    setCosmetics(next);
  };

  async function trainNinja() {
    if (!ninja) return;
    const result = await act({ type: "train-ninja", id: ninja.id });
    if (result?.message?.includes("s’entraîne")) sound.play("upgrade");
    setNotice(
      result?.message ||
        (result ? `${ninja.name} s’entraîne !` : "Action non confirmée. Réessayez.")
    );
  }

  async function summon(pool: SummonPoolId) {
    if (busy) return;
    const prevNinjas = state.ninjas;
    const prevSummons = state.summons;
    sound.play("summon");
    const result = await act({ type: "summon", pool });
    if (!result || result.state.summons <= prevSummons) {
      if (!result) sound.stop();
      setNotice(result?.message || "Invocation non confirmée. Réessayez.");
      return;
    }
    const isPity = result.message.includes("Pitié");
    const isNew = result.state.ninjas.length > prevNinjas.length;
    const playRarityFanfare = (rarity: string) => {
      if (rarity === "UR") sound.play("summonUR");
      else if (rarity === "SSR") sound.play("summonSSR");
      else sound.play("summonSR");
    };
    if (isNew) {
      const recruited = result.state.ninjas.at(-1);
      if (recruited) {
        playRarityFanfare(recruited.rarity);
        setSummonHistory((prev) =>
          appendSummonHistory(prev, [
            {
              portrait: recruited.portrait,
              name: recruited.name,
              rarity: recruited.rarity,
              pool,
              isNew: true,
              isPity,
            },
          ])
        );
        setSummonRitual({
          id: Date.now(),
          ninja: recruited,
          pool,
          isAwakening: false,
          isPity,
        });
      }
    } else {
      const twin = result.state.ninjas.find((n) => {
        const old = prevNinjas.find((o) => o.id === n.id);
        return old ? (n.grade ?? 0) > (old.grade ?? 0) : false;
      });
      if (twin) {
        playRarityFanfare(twin.rarity);
        setSummonHistory((prev) =>
          appendSummonHistory(prev, [
            {
              portrait: twin.portrait,
              name: twin.name,
              rarity: twin.rarity,
              pool,
              isNew: false,
              isPity,
              newGrade: twin.grade ?? 1,
            },
          ])
        );
        setSummonRitual({
          id: Date.now(),
          ninja: twin,
          pool,
          isAwakening: true,
          isPity,
          newGrade: twin.grade ?? 1,
        });
      }
    }
    if (result.message) setNotice(result.message);
  }

  async function summonTen(pool: SummonPoolId) {
    if (busy) return;
    sound.play("summon");
    const result = await act({ type: "summon-multi", pool });
    if (!result || !result.multiPulled || result.multiPulled.length === 0) {
      setNotice(result?.message || "Tirage ×10 impossible pour le moment.");
      return;
    }
    const pulled = result.multiPulled;
    setSummonHistory((prev) =>
      appendSummonHistory(
        prev,
        pulled.map((p) => {
          const meta = ninjaCatalog.find((n) => n.portrait === p.portrait);
          const entry: Omit<SummonHistoryEntry, "id" | "at"> = {
            portrait: p.portrait,
            name: meta?.name ?? "Shinobi",
            rarity: meta?.rarity ?? "SR",
            pool,
            isNew: p.isNew,
            isPity: p.isPity,
          };
          if (typeof p.newGrade === "number") entry.newGrade = p.newGrade;
          return entry;
        })
      )
    );
    const hasUR = pulled.some((p) => ninjaCatalog.find((n) => n.portrait === p.portrait)?.rarity === "UR");
    const hasSSR = pulled.some((p) => ninjaCatalog.find((n) => n.portrait === p.portrait)?.rarity === "SSR");
    sound.play(hasUR ? "summonUR" : hasSSR ? "summonSSR" : "summonSR");
    setMultiSummon({ id: Date.now(), pool, pulled });
    if (result.message) setNotice(result.message);
  }

  async function optimizeTeam() {
    if (busy) return;
    const res = await act({ type: "optimize-team" });
    if (res) {
      sound.play("optimize");
      if (res.message) setNotice(res.message);
    }
  }

  async function claim() {
    const prevGold = state.gold;
    const prevChakra = state.chakra;
    const prevScroll = state.items?.scroll ?? 0;
    const prevRare = state.items?.rareScroll ?? 0;
    const prevMedals = state.items?.medal ?? 0;
    const result = await act({ type: "loot" });
    if (result) {
      sound.play("upgrade");
      const gainedGold = result.state.gold - prevGold;
      const gainedChakra = result.state.chakra - prevChakra;
      const gainedScroll = (result.state.items?.scroll ?? 0) - prevScroll;
      const gainedRare = (result.state.items?.rareScroll ?? 0) - prevRare;
      const gainedMedals = (result.state.items?.medal ?? 0) - prevMedals;
      const parts: string[] = [];
      if (gainedGold > 0) parts.push(`+${fmt(gainedGold)} ryō`);
      if (gainedChakra > 0) parts.push(`+${fmt(gainedChakra)} chakra`);
      if (gainedRare > 0) parts.push(`+${gainedRare} parchemin rare`);
      if (gainedScroll > 0) parts.push(`+${gainedScroll} parchemin`);
      if (gainedMedals > 0) parts.push(`+${gainedMedals} médaille${gainedMedals > 1 ? "s" : ""}`);
      setNotice(parts.length > 0 ? `Butin récolté · ${parts.join(" · ")}` : "Butin récupéré !");
    } else {
      setNotice("Action non confirmée. Réessayez.");
    }
  }

  const missions = useMemo<MissionEntry[]>(
    () => [
      {
        label: "Remporter 3 combats",
        progress: Math.min(state.rpg.dailyWins, 3),
        target: 3,
        icon: Swords,
      },
      {
        label: "Améliorer un ninja",
        progress: Math.min(state.rpg.dailyUpgrades, 1),
        target: 1,
        icon: Users,
      },
      {
        label: "Récupérer les gains idle",
        progress: state.rpg.dailyLoot ? 1 : 0,
        target: 1,
        icon: Gift,
      },
    ],
    [state.rpg.dailyLoot, state.rpg.dailyUpgrades, state.rpg.dailyWins]
  );
  const done = missions.filter((m) => m.progress >= m.target).length;
  const claimableAchCount = useMemo(
    () =>
      ACHIEVEMENTS.filter(
        (a) =>
          !(state.achievements?.includes(a.id) ?? false) &&
          achievementProgress(state, a) >= a.target
      ).length,
    [state]
  );
  const loginCalStatus = useMemo(() => getLoginCalendarStatus(loginCalendar), [loginCalendar]);
  const readyRaidChests = useMemo(() => countReadyRaidChests(weeklyRaid), [weeklyRaid]);
  const readySeasonTiers = useMemo(
    () => countReadySeasonTiers(state, seasonPass),
    [state, seasonPass]
  );
  const secretCtx = useMemo<SecretAchContext>(
    () => ({
      maxCombo,
      wins: state.wins,
      stage: state.stage,
      summons: state.summons,
      urCount: state.ninjas.filter((n) => n.rarity === "UR").length,
      forgeTotalRank: Object.values(forge.ranks ?? {}).reduce((sum, v) => sum + (v ?? 0), 0),
      doctrineTotalRank: doctrineBonuses.totalRanks,
      stanceSwitched: secretAch.stanceSwitched,
    }),
    [maxCombo, state.wins, state.stage, state.summons, state.ninjas, forge.ranks, doctrineBonuses.totalRanks, secretAch.stanceSwitched]
  );
  const readySecretCount = useMemo(
    () => countReadySecretAchievements(secretCtx, secretAch),
    [secretCtx, secretAch]
  );
  const missionsReadyCount =
    (done === missions.length && !state.missionClaimed ? 1 : 0) +
    claimableAchCount +
    (loginCalStatus.canClaim ? 1 : 0) +
    readyRaidChests +
    readySeasonTiers +
    readySecretCount;
  const prestigeReady = useMemo(() => {
    if (isPrestigeEligible(state)) return true;
    const avail = getPrestigeStats(state).availableSeals;
    return CLAN_RELICS.some((r) => {
      const rank = getRelicRank(state, r.id);
      return rank < r.maxRank && avail >= getRelicUpgradeCost(r, rank);
    });
  }, [state]);
  const multiSummonReady = state.gems >= MULTI_SUMMON_COST;
  const merchantOffersToday = useMemo(() => getDailyMerchantOffers(todayMerchantKey()), []);
  const merchantReadyCount = useMemo(() => {
    const key = todayMerchantKey();
    const bought = merchant.dayKey === key ? merchant.purchasedIds : [];
    return merchantOffersToday.filter((o) => !bought.includes(o.id)).length;
  }, [merchant, merchantOffersToday]);

  const readyRewardItems = useMemo<ReadyRewardItem[]>(() => {
    const list: ReadyRewardItem[] = [];
    if (state.idleGold > 0 || state.idleChakra > 0) {
      list.push({
        id: "idle-loot",
        label: "Butin idle",
        detail: `${fmt(state.idleGold)} ryō · ${fmt(state.idleChakra)} chakra`,
        tone: "gold",
        actionLabel: "Réclamer",
        canAutoClaim: true,
        onAction: () => claim(),
      });
    }
    if (loginCalStatus.canClaim) {
      list.push({
        id: "login-cal",
        label: `Calendrier Jour ${loginCalStatus.nextDay}`,
        detail: loginCalStatus.reward.title,
        tone: loginCalStatus.reward.isGrandChest ? "epic" : "gold",
        actionLabel: "Réclamer",
        canAutoClaim: true,
        onAction: async () => {
          const res = await act({
            type: "login-calendar-claim",
            day: loginCalStatus.nextDay,
            dayKey: loginCalStatus.today,
          });
          if (res) {
            setLoginCalendar((prev) => markLoginCalendarClaimed(prev));
            sound.play("victory");
            if (res.message) setNotice(res.message);
          }
        },
      });
    }
    if (done === missions.length && !state.missionClaimed) {
      list.push({
        id: "daily-missions",
        label: "Missions quotidiennes",
        detail: "Bonus de 150 gemmes prêt",
        tone: "chakra",
        actionLabel: "Réclamer",
        canAutoClaim: true,
        onAction: () => claimDailyMissions(),
      });
    }
    if (claimableAchCount > 0) {
      list.push({
        id: "achievements",
        label: `${claimableAchCount} exploit${claimableAchCount > 1 ? "s" : ""}`,
        detail: "Récompenses en gemmes à débloquer",
        tone: "gold",
        actionLabel: "Réclamer",
        canAutoClaim: true,
        onAction: async () => {
          const readyAchs = ACHIEVEMENTS.filter(
            (a) =>
              !(state.achievements?.includes(a.id) ?? false) &&
              achievementProgress(state, a) >= a.target
          );
          for (const a of readyAchs) {
            await act({ type: "achievement", id: a.id });
          }
          sound.play("victory");
          setNotice(`${readyAchs.length} exploit(s) réclamé(s) !`);
        },
      });
    }
    if (readyRaidChests > 0) {
      list.push({
        id: "raid-chests",
        label: `${readyRaidChests} coffre${readyRaidChests > 1 ? "s" : ""} de raid`,
        detail: "Paliers de dégâts hebdomadaires atteints",
        tone: "epic",
        actionLabel: "Ouvrir",
        canAutoClaim: true,
        onAction: async () => {
          const claimable = WEEKLY_RAID_CHESTS.filter(
            (c) =>
              weeklyRaid.totalDamage >= c.threshold &&
              !weeklyRaid.claimedChestIds.includes(c.id)
          );
          let nextRaid = weeklyRaid;
          for (const c of claimable) {
            const res = await act({ type: "weekly-raid-claim", chestId: c.id });
            if (res) {
              nextRaid = {
                ...nextRaid,
                claimedChestIds: [...nextRaid.claimedChestIds, c.id],
              };
            }
          }
          setWeeklyRaid(nextRaid);
          saveWeeklyRaid(nextRaid);
          sound.play("victory");
          setNotice(`${claimable.length} coffre(s) de raid ouvert(s) !`);
        },
      });
    }
    if (readySeasonTiers > 0) {
      list.push({
        id: "season-pass",
        label: `${readySeasonTiers} palier${readySeasonTiers > 1 ? "s" : ""} de saison`,
        detail: "Récompenses gratuites du Passe prêtes",
        tone: "gold",
        actionLabel: "Réclamer",
        canAutoClaim: true,
        onAction: async () => {
          const trophies = computeSeasonTrophies(state);
          const tiers = SEASON_PASS_TIERS.filter(
            (t) => trophies >= t.trophies && !seasonPass.claimedTiers.includes(t.tier)
          );
          let nextPass = seasonPass;
          for (const t of tiers) {
            const res = await act({ type: "season-pass-claim", tier: t.tier });
            if (res) {
              nextPass = {
                ...nextPass,
                claimedTiers: [...nextPass.claimedTiers, t.tier],
              };
            }
          }
          setSeasonPass(nextPass);
          saveSeasonPass(nextPass);
          sound.play("victory");
          setNotice(`${tiers.length} palier(s) de saison réclamé(s) !`);
        },
      });
    }
    if (readyExpeditionsCount > 0) {
      list.push({
        id: "expeditions",
        label: `${readyExpeditionsCount} expédition${readyExpeditionsCount > 1 ? "s" : ""}`,
        detail: "Équipe rentrée avec du butin",
        tone: "green",
        actionLabel: "Voir",
        onAction: () => {
          setView("ninjas");
          setNinjaTab("expeditions");
        },
      });
    }
    if (readyBenchLevels > 0) {
      list.push({
        id: "bench-training",
        label: `Campement (+${readyBenchLevels} niv.)`,
        detail: "Niveaux passifs prêts à récolter",
        tone: "green",
        actionLabel: "Récolter",
        canAutoClaim: true,
        onAction: async () => {
          const dojoLv = state.rpg.buildings.dojo ?? 1;
          const now = Date.now();
          let gained = 0;
          const nextSlots = [...benchTraining.slots];
          for (const slot of benchTraining.slots) {
            const prog = getBenchSlotProgress(slot, dojoLv, now);
            if (prog.levelsReady > 0) {
              const res = await act({
                type: "bench-train-claim",
                ninjaId: slot.ninjaId,
                levels: prog.levelsReady,
              });
              if (res) {
                gained += prog.levelsReady;
                const idx = nextSlots.findIndex((s) => s.ninjaId === slot.ninjaId);
                if (idx >= 0) nextSlots[idx] = { ...nextSlots[idx], startedAt: now };
              }
            }
          }
          handleBenchChange({ slots: nextSlots });
          if (gained > 0) {
            sound.play("victory");
            setNotice(`Campement récolté : +${gained} niveau${gained > 1 ? "x" : ""} !`);
          }
        },
      });
    }
    if (readyHerbsCount > 0) {
      list.push({
        id: "greenhouse-ready",
        label: `Serre · ${readyHerbsCount} plante${readyHerbsCount > 1 ? "s" : ""}`,
        detail: "Récoltez pour −50 % sur vos élixirs",
        tone: "green",
        actionLabel: "Récolter",
        canAutoClaim: true,
        onAction: async () => {
          const now = Date.now();
          const sanctuaireLv = state.rpg.buildings.sanctuaire ?? 1;
          const readyPlots = greenhouse.plots.filter((p) => p.readyAt > 0 && p.readyAt <= now);
          if (readyPlots.length === 0) return;
          const res = await act({
            type: "greenhouse-harvest",
            herbId: readyPlots[0]!.herbId,
            count: readyPlots.length,
          });
          if (res) {
            const nextHerbs = { ...greenhouse.herbs };
            const nextPlots = greenhouse.plots.map((p) => {
              if (p.readyAt > 0 && p.readyAt <= now) {
                nextHerbs[p.herbId] = (nextHerbs[p.herbId] ?? 0) + 1;
                return { ...p, readyAt: now + getEffectiveGrowMs(p.herbId, sanctuaireLv) };
              }
              return p;
            });
            const nextGh: GreenhouseState = {
              herbs: nextHerbs,
              plots: nextPlots,
              totalHarvested: greenhouse.totalHarvested + readyPlots.length,
            };
            setGreenhouse(nextGh);
            saveGreenhouseState(nextGh);
            sound.play("victory");
            setNotice(`Serre récoltée · +${readyPlots.length} plante${readyPlots.length > 1 ? "s" : ""} !`);
          }
        },
      });
    }
    if (prestigeReady) {
      list.push({
        id: "prestige",
        label: "Sceau / Relique",
        detail: "Amélioration permanente disponible",
        tone: "chakra",
        actionLabel: "Ouvrir",
        onAction: () => setView("hero"),
      });
    }
    return list;
  }, [
    state,
    loginCalStatus,
    done,
    missions.length,
    claimableAchCount,
    readyRaidChests,
    weeklyRaid,
    readyExpeditionsCount,
    readyBenchLevels,
    benchTraining.slots,
    handleBenchChange,
    readyHerbsCount,
    greenhouse,
    prestigeReady,
  ]);

  const claimAllReadyRewards = async () => {
    const claimedLabels: string[] = [];
    if (state.idleGold > 0 || state.idleChakra > 0) {
      await act({ type: "loot" });
      claimedLabels.push("Butin idle");
    }
    if (loginCalStatus.canClaim) {
      const res = await act({
        type: "login-calendar-claim",
        day: loginCalStatus.nextDay,
        dayKey: loginCalStatus.today,
      });
      if (res) {
        setLoginCalendar((prev) => markLoginCalendarClaimed(prev));
        claimedLabels.push(`Calendrier J${loginCalStatus.nextDay}`);
      }
    }
    if (done === missions.length && !state.missionClaimed) {
      await act({ type: "daily" });
      claimedLabels.push("Missions du jour");
    }
    const readyAchs = ACHIEVEMENTS.filter(
      (a) =>
        !(state.achievements?.includes(a.id) ?? false) &&
        achievementProgress(state, a) >= a.target
    );
    if (readyAchs.length > 0) {
      for (const a of readyAchs) {
        await act({ type: "achievement", id: a.id });
      }
      claimedLabels.push(`${readyAchs.length} exploit(s)`);
    }
    const claimableChests = WEEKLY_RAID_CHESTS.filter(
      (c) =>
        weeklyRaid.totalDamage >= c.threshold &&
        !weeklyRaid.claimedChestIds.includes(c.id)
    );
    if (claimableChests.length > 0) {
      let nextRaid = weeklyRaid;
      for (const c of claimableChests) {
        const res = await act({ type: "weekly-raid-claim", chestId: c.id });
        if (res) {
          nextRaid = {
            ...nextRaid,
            claimedChestIds: [...nextRaid.claimedChestIds, c.id],
          };
        }
      }
      setWeeklyRaid(nextRaid);
      saveWeeklyRaid(nextRaid);
      claimedLabels.push(`${claimableChests.length} coffre(s) de raid`);
    }
    const seasonTrophies = computeSeasonTrophies(state);
    const claimableTiers = SEASON_PASS_TIERS.filter(
      (t) => seasonTrophies >= t.trophies && !seasonPass.claimedTiers.includes(t.tier)
    );
    if (claimableTiers.length > 0) {
      let nextPass = seasonPass;
      for (const t of claimableTiers) {
        const res = await act({ type: "season-pass-claim", tier: t.tier });
        if (res) {
          nextPass = {
            ...nextPass,
            claimedTiers: [...nextPass.claimedTiers, t.tier],
          };
        }
      }
      setSeasonPass(nextPass);
      saveSeasonPass(nextPass);
      claimedLabels.push(`${claimableTiers.length} palier(s) de saison`);
    }
    if (readyBenchLevels > 0) {
      const dojoLv = state.rpg.buildings.dojo ?? 1;
      const now = Date.now();
      let gained = 0;
      const nextSlots = [...benchTraining.slots];
      for (const slot of benchTraining.slots) {
        const prog = getBenchSlotProgress(slot, dojoLv, now);
        if (prog.levelsReady > 0) {
          const res = await act({
            type: "bench-train-claim",
            ninjaId: slot.ninjaId,
            levels: prog.levelsReady,
          });
          if (res) {
            gained += prog.levelsReady;
            const idx = nextSlots.findIndex((s) => s.ninjaId === slot.ninjaId);
            if (idx >= 0) nextSlots[idx] = { ...nextSlots[idx], startedAt: now };
          }
        }
      }
      handleBenchChange({ slots: nextSlots });
      if (gained > 0) claimedLabels.push(`Campement (+${gained} niv.)`);
    }
    if (readyHerbsCount > 0) {
      const now = Date.now();
      const sanctuaireLv = state.rpg.buildings.sanctuaire ?? 1;
      const readyPlots = greenhouse.plots.filter((p) => p.readyAt > 0 && p.readyAt <= now);
      if (readyPlots.length > 0) {
        const res = await act({
          type: "greenhouse-harvest",
          herbId: readyPlots[0]!.herbId,
          count: readyPlots.length,
        });
        if (res) {
          const nextHerbs = { ...greenhouse.herbs };
          const nextPlots = greenhouse.plots.map((p) => {
            if (p.readyAt > 0 && p.readyAt <= now) {
              nextHerbs[p.herbId] = (nextHerbs[p.herbId] ?? 0) + 1;
              return { ...p, readyAt: now + getEffectiveGrowMs(p.herbId, sanctuaireLv) };
            }
            return p;
          });
          const nextGh: GreenhouseState = {
            herbs: nextHerbs,
            plots: nextPlots,
            totalHarvested: greenhouse.totalHarvested + readyPlots.length,
          };
          setGreenhouse(nextGh);
          saveGreenhouseState(nextGh);
          claimedLabels.push(`Serre (+${readyPlots.length} plante${readyPlots.length > 1 ? "s" : ""})`);
        }
      }
    }
    if (claimedLabels.length > 0) {
      sound.play("victory");
      setNotice(`Réclamé en un clic : ${claimedLabels.join(" · ")}`);
    }
  };

  const tabBadge = (id: string): { kind: "green" | "gold" | "cyan"; label: string } | null => {
    if (id === "ninjas" && readyExpeditionsCount > 0) {
      return { kind: "green", label: "Expédition terminée" };
    }
    if (id === "missions" && missionsReadyCount > 0) {
      return { kind: "gold", label: "Récompense à réclamer" };
    }
    if (id === "hero" && (prestigeReady || readyArtifactsCount > 0)) {
      return {
        kind: readyArtifactsCount > 0 ? "gold" : "cyan",
        label: readyArtifactsCount > 0 ? "Artefact à activer" : "Sceau ou relique disponible",
      };
    }
    if (id === "summons" && multiSummonReady) {
      return { kind: "gold", label: "Tirage ×10 disponible" };
    }
    if (id === "village" && (merchantReadyCount > 0 || readyBenchLevels > 0 || readyHerbsCount > 0)) {
      return {
        kind: readyBenchLevels > 0 || readyHerbsCount > 0 ? "green" : "gold",
        label:
          readyHerbsCount > 0
            ? `${readyHerbsCount} plante(s) prête(s) dans la serre`
            : readyBenchLevels > 0
              ? "Niveaux prêts au campement"
              : "Offres du marchand itinérant",
      };
    }
    return null;
  };
  const menuHasBadge = ["village", "hero", "missions", "hub"].some((id) => Boolean(tabBadge(id)));
  const rareScrollCount = state.items?.rareScroll ?? 0;

  const chapterNum = Math.ceil(state.stage / 10);
  const arenaSlot = (chapterNum - 1) % 6;
  const arenaArt =
    arenaSlot === 5
      ? arenaSkyCitadel
      : arenaSlot === 4
        ? arenaFrozenPeak
        : arenaSlot === 3
          ? arenaVolcanicShrine
          : arenaSlot === 2
            ? moonlitBridge
            : arenaSlot === 1
              ? twilightArena
              : forest;
  const arenaTitle =
    arenaSlot === 5
      ? "Citadelle des Cieux"
      : arenaSlot === 4
        ? "Sommet de Givre"
        : arenaSlot === 3
          ? "Sanctuaire Volcanique"
          : arenaSlot === 2
            ? "Pont de la Lune"
            : arenaSlot === 1
              ? "Sanctuaire du crépuscule"
              : "La forêt des épreuves";
  const arenaPlace =
    arenaSlot === 5
      ? "Trône des Nuages Dorés"
      : arenaSlot === 4
        ? "Mer des Nuages"
        : arenaSlot === 3
          ? "Crête d’Obsidienne"
          : arenaSlot === 2
            ? "Rivière aux Carpes Koï"
            : arenaSlot === 1
              ? "Cour des Bambous Pourpres"
              : "Forêt de Konoha";
  const isBossStage = state.stage % 5 === 0 && !isGoldenEnemy;
  const bossSlot = (Math.floor(state.stage / 5) - 1) % 3;
  const bossArt =
    bossSlot === 2
      ? bossSusanooWarlord
      : bossSlot === 1
        ? enemyBossArt
        : bossCrimsonKitsune;
  const bossTitle =
    bossSlot === 2
      ? `Avatar Susanoo · Ch. ${chapterNum}`
      : bossSlot === 1
        ? `Seigneur Oni · Ch. ${chapterNum}`
        : `Kyūbi Écarlate · Ch. ${chapterNum}`;
  const enemyArt = isGoldenEnemy
    ? enemyGoldenArt
    : isBossStage
      ? bossArt
      : arenaSlot >= 1
        ? enemyShadowArt
        : enemyRenegadeArt;
  const enemyDisplayName = isGoldenEnemy
    ? "★ Shinobi Doré"
    : isBossStage
      ? bossTitle
      : arenaSlot >= 1
        ? "Assassin de la Brume"
        : "Shinobi renégat";
  const enemyTierClass = isGoldenEnemy
    ? "tier-golden"
    : isBossStage
      ? "tier-boss"
      : arenaSlot >= 1
        ? "tier-shadow"
        : "tier-renegade";

  return (
    <div
      className={`game-shell ${zenMode && view === "adventure" ? "is-zen-mode" : ""} ${perfMode ? "is-perf-mode" : ""} ${largeText ? "is-large-text" : ""} ${highContrast ? "is-high-contrast" : ""}`}
    >
      <AmbientAtmosphere enabled={fxEnabled && !perfMode} theme={themeId} season={seasonAtmosphere} />
      {/* Modern Motion Graphics Cinematic Intro */}
      <CinematicIntro
        isOpen={showIntro}
        soundEnabled={sound.enabled}
        onToggleSound={sound.toggle}
        onComplete={handleIntroComplete}
      />

      <header className="topbar">
        <div className="topbar-utility">
          <div className="brand">
            <ShinobiLogoMark size="sm" animated={false} />
            <div>
              <div className="brand-title">SHINOBI</div>
              <div className="brand-subtitle">
                <span className="header-honor-title" title="Titre honorifique équipé">
                  {equippedHonorTitle.kanji} {equippedHonorTitle.label}
                </span>
              </div>
            </div>
          </div>

          <div className="wallet" aria-label="Ressources">
            <span className="wallet-unit text-primary">
              <Coins />
              {fmt(state.gold)}
            </span>
            <span className="wallet-unit text-chakra">
              <Gem />
              {fmt(state.gems)}
            </span>
            <span className="wallet-unit wallet-chakra">
              <Flame />
              {fmt(state.chakra)}
            </span>
          </div>

          <div className="header-actions">
            <Button
              variant={sound.ambianceEnabled && sound.enabled ? "secondary" : "outline"}
              size="sm"
              onClick={() => {
                sound.toggleAmbiance();
                setNotice(
                  sound.ambianceEnabled
                    ? "Ambiance shinobi coupée."
                    : "Ambiance shinobi activée."
                );
              }}
              className="header-intro-btn header-ambiance-btn"
              aria-label={sound.ambianceEnabled ? "Couper l'ambiance shinobi" : "Activer l'ambiance shinobi"}
              title={sound.ambianceEnabled ? "Ambiance shinobi active" : "Ambiance shinobi coupée"}
            >
              <Music size={14} />
              <span className="header-btn-label">Ambiance</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowIntro(true)}
              className="header-intro-btn"
              aria-label="Rejouer l'introduction animée"
            >
              <Play size={14} />
              <span className="header-btn-label">Intro</span>
            </Button>
            <Button
              variant={user ? "secondary" : "default"}
              size="sm"
              onClick={() => setAuthOpen(true)}
              className="header-auth-btn"
              aria-label={user ? `Gérer mon compte cloud (${saveStatus})` : "Se connecter"}
              title={user ? `${user.displayName || user.email || "Compte"} · ${saveStatus}` : "Connexion & sauvegarde cloud"}
            >
              {user ? (
                <>
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="header-auth-avatar"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span
                      className={`auth-dot ${!user.emailVerified ? "is-warn" : lastSyncError ? "is-err" : isSyncing ? "is-syncing" : ""}`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{(user.displayName || user.email || "Compte").split(" ")[0].slice(0, 10)}</span>
                </>
              ) : (
                <>
                  <UserRound size={14} />
                  <span>Connexion</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <nav className="desktop-nav" aria-label="Navigation principale">
          {tabs.map((t) => {
            const badge = tabBadge(t.id);
            return (
              <Button
                key={t.id}
                variant="ghost"
                className="nav-button"
                data-active={view === t.id}
                aria-current={view === t.id ? "page" : undefined}
                onClick={() => chooseTab(t.id)}
              >
                <t.icon />
                <span>{t.label}</span>
                {badge ? (
                  <span
                    className={`nav-ready-dot tone-${badge.kind}`}
                    aria-label={badge.label}
                    title={badge.label}
                  />
                ) : null}
              </Button>
            );
          })}
        </nav>
      </header>

      <main className="game-content">
        <div className="player-strip">
          <div className="player-identity">
            <div className="player-rank">
              <ClanSealBadge cosmetics={cosmetics} size="sm" />
              <div>
                <strong className="flex items-center gap-2">{state.profile.codename}</strong>
                <span>
                  {rank} · Niveau {level}
                </span>
              </div>
            </div>
              <Button
                variant="outline"
                size="sm"
                className="rare-scroll-chip"
                onClick={() => {
                  setView("ninjas");
                  setNinjaTab("expeditions");
                }}
                aria-label="Ouvrir les expéditions et parchemins rares"
              >
                <ScrollText size={14} />
                <span>{rareScrollCount} rare{rareScrollCount > 1 ? "s" : ""}</span>
                {readyExpeditionsCount > 0 ? <span className="nav-ready-dot inline-dot" /> : null}
              </Button>
              <SoundToggle enabled={sound.enabled} onToggle={sound.toggle} />
            </div>
          <div className="player-xp">
            <div>
              <span>Expérience</span>
              <strong>
                {fmt(state.rpg.xp)} / {fmt(xpGoal(level))} XP
              </strong>
            </div>
            <progress
              value={state.rpg.xp - (level - 1) ** 2 * 100}
              max={xpGoal(level) - (level - 1) ** 2 * 100}
              aria-label="Expérience du joueur"
            />
          </div>
        </div>

        <ReadyRewardsBar
          items={readyRewardItems}
          busy={busy}
          onClaimAll={claimAllReadyRewards}
        />

        <div className="welcome-row">
          <div>
            <div className="eyebrow">Le village caché de la feuille</div>
            <h1 className="page-heading">
              {view === "adventure"
                ? "Shinobi · Idle Chronicles"
                : view === "ninjas"
                  ? "Vos shinobis."
                  : view === "summons"
                    ? "Le lien du destin."
                    : view === "village"
                      ? "Konoha vous attend."
                      : view === "campagne"
                        ? "La route du shinobi."
                        : view === "hero"
                          ? "Forgez votre légende."
                          : view === "hub"
                            ? `Bienvenue, ${state.profile.codename}.`
                            : "La voie du ninja."}
            </h1>
            <p className="welcome-sub">
              {view === "adventure"
                ? "Exploitez les faiblesses élémentaires et libérez votre chakra."
                : view === "campagne"
                  ? "Atlas interactif, 30 batailles et chroniques à choix multiples."
                  : view === "ninjas"
                    ? `${state.ninjas.length} shinobis · Filtrez, optimisez et maîtrisez vos talents.`
                    : view === "summons"
                      ? `Pitié ${state.pity ?? 0}/40 · Tirage ×1 ou ×10 à tarif réduit.`
                      : view === "village"
                        ? "Développez vos bâtiments, quêtes et revenus passifs."
                        : view === "hero"
                          ? "Entraînement, Sceau du Clan, reliques permanentes et défis."
                          : view === "missions"
                            ? "Tour des Ombres, records personnels et exploits quotidiens."
                            : "Thèmes, guilde, audio et sauvegarde cloud."}
            </p>
          </div>
          <button
            type="button"
            className="power-chip is-clickable"
            onClick={() => {
              setBonusesModalOpen(true);
              sound.play("ui");
            }}
            aria-label="Voir le résumé de tous les bonus actifs"
            title="Cliquer pour voir le détail des bonus actifs"
          >
            <Shield />
            <div>
              Puissance totale<strong>{fmt(totalPower)}</strong>
              <small className="power-bonus">
                Voir les bonus actifs
              </small>
            </div>
          </button>
        </div>

        <div key={view} className="view-enter">
        {view === "adventure" && (
          <>
            <div className="game-grid">
              <div>
                <div className={`battle-shell ${zenMode ? "is-theater" : ""}`}>
                  <section
                    className={`battle battle-theater-stage ${arenaShake !== "none" ? `arena-shake-${arenaShake}` : ""} ${chakraFxMode !== "off" && !perfMode ? "is-interactive-fx" : ""}`}
                    data-daytime={daytime.band}
                    data-weather={arenaWeather.id}
                    aria-label="Combat en cours"
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest("button")) return;
                      arenaDraggingRef.current = true;
                      arenaParticlesRef.current?.spawnAtClient(e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (!arenaDraggingRef.current) return;
                      if ((e.target as HTMLElement).closest("button")) return;
                      arenaParticlesRef.current?.spawnTrail(e.clientX, e.clientY);
                    }}
                    onPointerUp={() => {
                      arenaDraggingRef.current = false;
                    }}
                    onPointerLeave={() => {
                      arenaDraggingRef.current = false;
                    }}
                    onPointerCancel={() => {
                      arenaDraggingRef.current = false;
                    }}
                  >
                    <img
                      className="battle-art"
                      src={arenaArt}
                      alt={arenaTitle}
                      width={1536}
                      height={1024}
                    />
                    <div className="arena-daytime-veil" aria-hidden="true" />
                    <div className="battle-mist" aria-hidden="true" />
                    <div className="battle-horizon-glow" aria-hidden="true" />
                    <div className="battle-aura-sweep" aria-hidden="true" />
                    <div
                      className={`battle-chakra-pulse ${ultimateReady ? "is-charged" : ""} ${combo >= 5 ? "is-frenzy" : ""}`}
                      aria-hidden="true"
                    />
                    <ChakraParticleCanvas
                      ref={arenaParticlesRef}
                      mode={perfMode ? "off" : chakraFxMode}
                      theme={themeId}
                    />
                    {hitSequence > 0 && <ClickImpact key={`impact-${hitSequence}`} variant={hitVariant} />}
                    {cutIn && (
                      <UltimateCutIn
                        key={`cutin-${cutIn.id}`}
                        {...(cutIn.portraitSrc ? { portraitSrc: cutIn.portraitSrc } : {})}
                        name={cutIn.name}
                        technique={cutIn.technique}
                        kanji={cutIn.kanji}
                        variant={cutIn.variant}
                        isUR={Boolean(cutIn.isUR)}
                      />
                    )}
                    {critFlashKey > 0 && (
                      <div key={`crit-${critFlashKey}`} className="arena-crit-vignette" aria-hidden="true" />
                    )}
                    <FloatingDamageLayer hits={floatingHits} />
                    {combo >= 2 && (
                      <div className="combo-badge is-theater" key={`combo-${combo}`} aria-live="polite">
                        <strong>×{combo}</strong>
                        <span>ENCHAÎNEMENT</span>
                      </div>
                    )}
                    {orb && (
                      <button
                        type="button"
                        className="chakra-orb"
                        style={{ left: `${orb.left}%`, top: `${orb.top}%` }}
                        onClick={() => void grabOrb()}
                        aria-label="Ramasser l’orbe de chakra"
                      >
                        <Flame />
                      </button>
                    )}

                    {/* Discreet Top Overlay: Title + Slim Enemy HUD + Minimal Env Controls */}
                    <div className="battle-hud-top">
                      <div className="battle-top battle-top-slim battle-top-theater">
                        <div className="bt-heading">
                          <span className="battle-location">
                            Ch. {chapterNum} · Étape {((state.stage - 1) % 10) + 1}/10 · {arenaPlace}
                          </span>
                          <h2 className="battle-title">{arenaTitle}</h2>
                        </div>
                        <div className="battle-top-badges">
                          <div
                            className={`micro-env-pill is-quiet weather-${arenaWeather.id}`}
                            title={`${arenaWeather.label}${arenaWeather.shortBonus ? ` · ${arenaWeather.shortBonus}` : ""}`}
                          >
                            <span aria-hidden="true">{arenaWeather.kanji}</span>
                            <span className="mep-label">{arenaWeather.label}</span>
                          </div>
                          <div
                            className={`micro-env-pill is-quiet dt-${daytime.band}`}
                            title={`Lumière : ${daytime.label}`}
                          >
                            <span aria-hidden="true">{daytime.kanji}</span>
                          </div>
                          <div
                            className={`auto-badge is-compact is-quiet ${auto ? "is-on" : "is-paused"}`}
                            title={auto ? "Combat automatique actif" : "Combat en pause"}
                          >
                            <span className="live-dot" />
                            <span>{auto ? `AUTO ×${speed}` : "PAUSE"}</span>
                          </div>
                          <button
                            type="button"
                            className={`theater-expand-btn ${zenMode ? "is-active" : ""}`}
                            onClick={toggleZenMode}
                            aria-pressed={zenMode}
                            aria-label={zenMode ? "Quitter la vue cinéma" : "Agrandir le combat (mode Zen)"}
                            title={zenMode ? "Quitter la vue cinéma [Z]" : "Vue cinéma élargie [Z]"}
                          >
                            {zenMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                          </button>
                        </div>
                      </div>

                      {(() => {
                        const maxHp = enemyHealth(state.stage);
                        const hpPct = Math.max(0, Math.min(100, (state.health / maxHp) * 100));
                        const ghostPct = Math.max(hpPct, Math.min(100, (ghostHealth / maxHp) * 100));
                        const isLowHp = hpPct <= 30;
                        return (
                          <div className={`enemy-status is-sleek is-docked-top ${isLowHp ? "is-low-hp" : ""} ${isGoldenEnemy ? "is-golden" : ""} ${isBossStage ? "is-boss" : ""}`}>
                            <div className="enemy-status-head">
                              <strong>
                                <img
                                  src={enemyArt}
                                  alt=""
                                  className={`es-enemy-thumb ${enemyTierClass}`}
                                  decoding="sync"
                                />
                                {enemyDisplayName}
                                {isBossStage && (
                                  <span className="es-boss-pill">BOSS</span>
                                )}
                                <span className="es-lvl">Niv. {state.stage + 4}</span>
                              </strong>
                              <div className="es-right">
                                <small className="enemy-hp-readout">
                                  {fmt(Math.max(0, Math.round(state.health)))} / {fmt(maxHp)}
                                </small>
                                <span
                                  className="enemy-affinity-badge is-mini"
                                  title={`Élément ${enemyAffinity.element} · Faible face à ${enemyAffinity.weakness} (+25 %)`}
                                >
                                  {enemyAffinity.kanji}
                                  <em>→{enemyAffinity.weakKanji}</em>
                                </span>
                              </div>
                            </div>
                            <div className="health-track is-sleek">
                              <div className="health-ghost" style={{ width: `${ghostPct}%` }} />
                              <div
                                className={`health-value ${isLowHp ? "is-low-hp" : ""}`}
                                style={{ width: `${hpPct}%` }}
                              />
                            </div>
                            <div className={`enemy-guard-line ${isGuardBroken ? "is-broken" : ""}`} title={isGuardBroken ? "Garde brisée : +50 % dégâts" : `Garde ennemie : ${enemyGuard}%`}>
                              <div className="egl-track" aria-hidden="true">
                                <i style={{ width: `${isGuardBroken ? 0 : enemyGuard}%` }} />
                              </div>
                              {isGuardBroken && (
                                <span className="egl-broken-tag">GARDE BRISÉE · +50 %</span>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Wide, Unobstructed Face-to-Face Combatants */}
                    <div className="arena-versus-stage is-theater" aria-hidden="true">
                      <div className={`versus-fighter versus-hero ${strikePulse ? "is-lunging" : ""} ${hitVariant === "ultimate" && strikePulse ? "is-ult-cast" : ""}`}>
                        <div className="versus-aura" />
                        {state.ninjas[0] ? (
                          <img
                            className="versus-portrait"
                            src={ninjaPortraits[state.ninjas[0].portrait]}
                            alt=""
                            decoding="sync"
                          />
                        ) : (
                          <PixelShinobi back />
                        )}
                        <div className="versus-mini-squad">
                          {state.ninjas.slice(1, 4).map((ally) => (
                            <img key={ally.id} src={ninjaPortraits[ally.portrait]} alt="" />
                          ))}
                        </div>
                        <span className="versus-ground-shadow" />
                      </div>

                      <div className={`versus-fighter versus-enemy ${enemyTierClass} ${strikePulse ? "is-hit" : ""} ${isGoldenEnemy ? "is-golden-enemy" : ""} ${isGuardBroken ? "is-guard-broken" : ""}`}>
                        <div className={`versus-aura enemy ${isGoldenEnemy ? "is-gold" : isBossStage ? "is-boss" : arenaSlot >= 1 ? "is-shadow" : ""}`} />
                        {isGoldenEnemy && (
                          <span className="golden-enemy-badge">
                            <Crown size={11} />
                            DORÉ ×5
                          </span>
                        )}
                        {isBossStage && (
                          <span className="boss-enemy-badge">
                            BOSS
                          </span>
                        )}
                        <div className={`versus-enemy-portrait-frame ${enemyTierClass}`}>
                          <img
                            className="versus-enemy-portrait"
                            src={enemyArt}
                            alt={enemyDisplayName}
                            decoding="sync"
                          />
                        </div>
                        <span className="versus-ground-shadow is-enemy" />
                      </div>
                    </div>

                    {auto && floatingHits.length === 0 && (
                      <span className="damage-number is-theater">−{battleDamage(totalPower)}</span>
                    )}

                    {/* Active Boss Dodge & Counter floats at lower center ONLY during wind-up */}
                    {bossTelegraph && (
                      <button
                        type="button"
                        className="boss-counter-alert is-floating-lower"
                        disabled={!ready || busy}
                        onClick={() => void triggerBossCounter()}
                      >
                        <span className="bca-icon" aria-hidden="true">
                          <Shield size={14} />
                        </span>
                        <span className="bca-text">
                          <strong>{bossTelegraph.name}</strong>
                          <small>Esquive &amp; Contre ×2,6 ([E])</small>
                        </span>
                        <span className="bca-cta">Contrer</span>
                        <i
                          className="bca-timer"
                          aria-hidden="true"
                          style={{
                            animationDuration: `${bossTelegraph.durationMs}ms`,
                          }}
                        />
                      </button>
                    )}

                    {/* Whisper-thin chapter progress rail along bottom edge of arena */}
                    <div
                      className="arena-edge-progress"
                      role="progressbar"
                      aria-valuemin={1}
                      aria-valuemax={10}
                      aria-valuenow={((state.stage - 1) % 10) + 1}
                      aria-label={`Progression du chapitre : ${((state.stage - 1) % 10) + 1} sur 10`}
                    >
                      {Array.from({ length: 10 }, (_, i) => (
                        <span
                          key={i}
                          className={`aep-seg ${i <= (state.stage - 1) % 10 ? "is-done" : ""} ${i === (state.stage - 1) % 10 ? "is-current" : ""}`}
                        />
                      ))}
                    </div>
                  </section>

                  {/* Discreet Attached Command Console OUTSIDE the combat viewport */}
                  <div className="battle-deck" role="region" aria-label="Commandes de combat">
                    <div className="battle-action-rail">
                      <Button
                        variant="secondary"
                        className="deck-btn deck-strike"
                        disabled={!manualReady || !ready || busy}
                        onClick={strike}
                        aria-label="Attaque manuelle"
                      >
                        <Swords size={14} />
                        <span>{manualReady ? "Frapper" : "…"}</span>
                      </Button>

                      <button
                        type="button"
                        className={`deck-btn deck-gauge is-rasengan ${ultimateReady ? "is-ready" : ""}`}
                        style={{ "--gauge-pct": `${ultimatePct}%` } as React.CSSProperties}
                        disabled={!ultimateReady || !ready || busy}
                        onClick={ultimate}
                        aria-label={ultimateReady ? "Lancer le Rasengan" : `Rasengan ${ultimatePct}%`}
                      >
                        <span className="deck-gauge-fill" aria-hidden="true" />
                        <Flame size={13} />
                        <span className="deck-gauge-label">Rasengan</span>
                        <small>{ultimateReady ? "PRÊT" : `${ultimatePct}%`}</small>
                      </button>

                      <button
                        type="button"
                        className={`deck-btn deck-gauge is-synergy ${synergyCharge >= 100 ? "is-ready" : ""}`}
                        style={{ "--gauge-pct": `${synergyCharge}%` } as React.CSSProperties}
                        disabled={synergyCharge < 100 || !ready || busy}
                        onClick={() => void triggerTeamCombo()}
                        aria-label={synergyCharge >= 100 ? "Lancer l’Assaut ×4" : `Synergie ${synergyCharge}%`}
                      >
                        <span className="deck-gauge-fill" aria-hidden="true" />
                        <em className="tcs-kanji" aria-hidden="true">合</em>
                        <span className="deck-gauge-label">{synergyCharge >= 100 ? "Assaut ×4" : "Synergie"}</span>
                        <small>{synergyCharge >= 100 ? "PRÊT" : `${synergyCharge}%`}</small>
                      </button>

                      <div className="deck-utility-group">
                        <Button
                          variant="secondary"
                          className="deck-icon-btn deck-speed"
                          onClick={() =>
                            void combatSettings(auto, speed === 1 ? 2 : speed === 2 ? 3 : 1)
                          }
                          aria-label="Vitesse du combat"
                          title="Changer la vitesse"
                        >
                          ×{speed}
                        </Button>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="deck-icon-btn"
                          onClick={() => void combatSettings(!auto, speed as 1 | 2 | 3)}
                          aria-label={auto ? "Mettre le combat en pause" : "Reprendre le combat"}
                          title={auto ? "Mettre en pause" : "Reprendre"}
                        >
                          {auto ? <Pause size={14} /> : <Play size={14} />}
                        </Button>
                        <Button
                          variant={battleToolsOpen ? "default" : "secondary"}
                          size="icon"
                          className={`deck-icon-btn tools-toggle-btn ${battleToolsOpen ? "is-open" : ""}`}
                          onClick={() => {
                            setBattleToolsOpen((v) => !v);
                            sound.play("ui");
                          }}
                          aria-expanded={battleToolsOpen}
                          aria-label="Afficher ou masquer les options d’arène"
                          title="Options d’arène & raccourcis"
                        >
                          <SlidersHorizontal size={14} />
                          {(zenMode || perfMode || ambientEnabled || autoJutsu.enabled) && !battleToolsOpen && (
                            <span className="tools-active-dot" aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {(teamSkills.length > 0 || elixirBonuses.active.length > 0) && (
                      <div className="battle-deck-subrail">
                        {teamSkills.length > 0 && (
                          <div className="skills-compact-bar is-sleek is-deck" role="group" aria-label="Jutsus d'équipe">
                            {primedElement && (
                              <span className="reaction-primer-pill" title="Enchaînez un autre élément pour déclencher une réaction">
                                {SKILLS[primedElement.element]?.kanji ?? ""} + ?
                              </span>
                            )}
                            {teamSkills.map(({ element, def }) => {
                              const isWeak = enemyAffinity.weakness === element;
                              const weatherMod = getWeatherElementMod(arenaWeather, element);
                              const chargePct = Math.min(100, Math.round((state.chakra / def.cost) * 100));
                              const canCast = ready && skillReady && !busy && state.chakra >= def.cost;
                              const weatherTitle =
                                weatherMod !== 0
                                  ? ` · Météo ${arenaWeather.kanji} ${weatherMod > 0 ? `+${weatherMod}%` : `${weatherMod}%`}`
                                  : "";
                              return (
                                <button
                                  key={element}
                                  type="button"
                                  className={`skill-compact-btn ${isWeak ? "is-weakness" : ""} ${canCast ? "is-ready" : ""} ${weatherMod > 0 ? "is-weather-up" : weatherMod < 0 ? "is-weather-down" : ""}`}
                                  style={{ "--skill-fill": `${chargePct}%` } as React.CSSProperties}
                                  disabled={!canCast}
                                  onClick={() => void castSkill(element)}
                                  title={`${def.kanji} ${def.name}${isWeak ? " · Faiblesse +25%" : ""}${weatherTitle}`}
                                  aria-label={`${def.kanji} ${def.name}${isWeak ? " (Faiblesse +25 %)" : ""}${weatherTitle}`}
                                >
                                  <span className="skill-fill-bar" aria-hidden="true" />
                                  <em>{def.kanji}</em>
                                  <span>{element}</span>
                                  <small>{def.cost}⚡</small>
                                  {isWeak && <b>+25%</b>}
                                  {weatherMod !== 0 && (
                                    <i
                                      className={`skill-weather-mod ${weatherMod > 0 ? "is-up" : "is-down"}`}
                                      aria-hidden="true"
                                    >
                                      {weatherMod > 0 ? `↑+${weatherMod}%` : `↓${weatherMod}%`}
                                    </i>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {elixirBonuses.active.length > 0 && (
                          <div className="active-elixirs-inline" aria-label="Élixirs actifs">
                            {elixirBonuses.active.map(({ def, remainingSec }) => (
                              <span key={def.id} className={`elixir-pill is-micro tone-${def.tone}`} title={def.name}>
                                <span>{def.kanji}</span>
                                {formatElixirTimer(remainingSec)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Collapsible Discreet Secondary Controls — opens BELOW console, never over combat */}
                    {battleToolsOpen && (
                      <div className="battle-tools-drawer is-deck-drawer" role="group" aria-label="Options d’arène">
                        {teamSkills.length > 0 && (
                          <div className="auto-jutsu-bar is-drawer">
                            <button
                              type="button"
                              className={`aj-toggle ${autoJutsu.enabled ? "is-on" : ""}`}
                              aria-pressed={autoJutsu.enabled}
                              onClick={() => {
                                setAutoJutsu((prev) => ({ ...prev, enabled: !prev.enabled }));
                                sound.play("ui");
                              }}
                            >
                              <Zap size={11} />
                              Auto-Jutsu : {autoJutsu.enabled ? "ON" : "OFF"}
                            </button>
                            <div className="aj-modes">
                              {(["weakness", "power", "economy"] as AutoJutsuMode[]).map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  className={`aj-mode-btn ${autoJutsu.mode === m ? "is-active" : ""}`}
                                  onClick={() => {
                                    setAutoJutsu((prev) => ({ ...prev, mode: m }));
                                    sound.play("ui");
                                  }}
                                >
                                  {AUTO_JUTSU_MODE_LABEL[m]}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="btd-chips">
                          <button
                            type="button"
                            className={`btd-chip ${chakraFxMode !== "off" ? "is-active" : ""}`}
                            onClick={() => {
                              const next = nextChakraFxMode(chakraFxMode);
                              setChakraFxMode(next);
                              sound.play("ui");
                              setNotice(`Particules : ${CHAKRA_FX_META[next].label}`);
                            }}
                          >
                            <Sparkles size={12} />
                            FX : {CHAKRA_FX_META[chakraFxMode].shortLabel}
                          </button>
                          <button
                            type="button"
                            className={`btd-chip ${zenMode ? "is-active" : ""}`}
                            onClick={toggleZenMode}
                            aria-pressed={zenMode}
                          >
                            {zenMode ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                            {zenMode ? "Quitter Zen" : "Mode Zen"}
                          </button>
                          <button
                            type="button"
                            className={`btd-chip ${perfMode ? "is-active" : ""}`}
                            onClick={togglePerfMode}
                            aria-pressed={perfMode}
                          >
                            <Zap size={12} />
                            {perfMode ? "Eco ON" : "Perf"}
                          </button>
                          <button
                            type="button"
                            className={`btd-chip ${ambientEnabled ? "is-active" : ""}`}
                            onClick={toggleAmbientAudio}
                            aria-pressed={ambientEnabled}
                          >
                            <Wind size={12} />
                            {ambientEnabled ? "Son saison ON" : "Son saison"}
                          </button>
                          <button
                            type="button"
                            className={`btd-chip ${largeText ? "is-active" : ""}`}
                            onClick={toggleLargeText}
                            aria-pressed={largeText}
                          >
                            <Type size={12} />
                            {largeText ? "Texte A+ ON" : "Texte A+"}
                          </button>
                          <button
                            type="button"
                            className={`btd-chip ${highContrast ? "is-active" : ""}`}
                            onClick={toggleHighContrast}
                            aria-pressed={highContrast}
                          >
                            <Contrast size={12} />
                            {highContrast ? "Contraste ON" : "Contraste"}
                          </button>
                        </div>
                        <div className="shortcuts-hint is-in-drawer" aria-hidden="true">
                          <kbd>Espace</kbd> Frapper · <kbd>E</kbd> Esquive · <kbd>R</kbd> Rasengan · <kbd>T</kbd> Assaut ×4 · <kbd>Z</kbd> Zen · <kbd>P</kbd> Eco · <kbd>1-6</kbd> Onglets
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Clickable Active Squad Mini-Strip */}
                <div className="adventure-squad-strip" aria-label="Escouade active">
                  <div className="asq-list">
                    {state.ninjas.slice(0, 4).map((member) => {
                      const freePts = getTalentPointsAvailable(member);
                      return (
                        <button
                          key={member.id}
                          type="button"
                          className="asq-member"
                          onClick={() => handleSelectNinja(member.id)}
                          title={`${member.name} · Niv. ${member.level} (${member.element})`}
                        >
                          <img src={ninjaPortraits[member.portrait]} alt={member.name} />
                          <span className="asq-info">
                            <strong>{member.name}</strong>
                            <small>
                              Niv. {member.level} · {member.element}
                            </small>
                          </span>
                          {freePts > 0 && (
                            <em className="asq-pts" aria-label={`${freePts} talent(s) dispo`}>
                              +{freePts}
                            </em>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="asq-actions">
                    <button
                      type="button"
                      className={`asq-upgrade-btn ${squadQuickUpgradeInfo.count > 0 ? "is-affordable" : ""}`}
                      disabled={quickUpgrading || busy || squadQuickUpgradeInfo.count === 0}
                      onClick={() => void handleQuickUpgradeSquad()}
                      title={
                        squadQuickUpgradeInfo.count > 0
                          ? `Améliorer l'escouade active (+${squadQuickUpgradeInfo.count} niv. possible${squadQuickUpgradeInfo.count > 1 ? "s" : ""})`
                          : `Prochain niveau dès ${fmt(squadQuickUpgradeInfo.cheapestCost)} ryō`
                      }
                    >
                      <ArrowUp size={12} />
                      <span>
                        {quickUpgrading
                          ? "…"
                          : squadQuickUpgradeInfo.count > 0
                            ? `Amél. +${squadQuickUpgradeInfo.count}`
                            : `${fmt(squadQuickUpgradeInfo.cheapestCost)} ryō`}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="asq-synergy asq-guide-btn"
                      onClick={() => setSynergyGuideOpen(true)}
                      title="Ouvrir le guide interactif des synergies et faiblesses"
                    >
                      <BookOpen size={12} />
                      {powerInfo.synergyPct > 0 ? `+${powerInfo.synergyPct} % · Guide` : "Guide"}
                    </button>
                  </div>
                </div>

                {/* Unique Captain Aura Strip */}
                <div className={`captain-aura-strip tone-${captainPassive.tone}`}>
                  <span className="cap-kanji" aria-hidden="true">{captainPassive.kanji}</span>
                  <div className="cap-copy">
                    <strong>
                      Capitaine : {state.ninjas[0]?.name ?? "—"} · {captainPassive.title}
                    </strong>
                    <small>
                      {captainPassive.shortDesc}
                      {bondInfo.activeCount > 0
                        ? ` · ${bondInfo.activeCount} lien${bondInfo.activeCount > 1 ? "s" : ""} (+${bondInfo.totalPowerPct} % puiss.)`
                        : ""}
                    </small>
                  </div>
                </div>

                {/* Quick Formation Switch Bar */}
                <div className="quick-form-bar" role="group" aria-label="Changement rapide de formation">
                  <span className="qf-label">Formations :</span>
                  {FORMATION_SLOTS.map((slotMeta) => {
                    const saved = formations[slotMeta.id];
                    const activeIds = state.ninjas.slice(0, 4).map((n) => n.id);
                    const isCurrent =
                      Boolean(saved) &&
                      saved!.ids.length === activeIds.length &&
                      saved!.ids.every((id, idx) => id === activeIds[idx]);
                    return (
                      <button
                        key={slotMeta.id}
                        type="button"
                        className={`qf-btn ${isCurrent ? "is-active" : ""} ${saved ? "" : "is-empty"}`}
                        disabled={busy || !saved || isCurrent}
                        title={
                          saved
                            ? `Charger la formation ${slotMeta.label} (${slotMeta.hint})`
                            : `Enregistrez « ${slotMeta.label} » dans l’onglet Shinobis`
                        }
                        onClick={() => {
                          if (saved) void handleLoadFormation(slotMeta.id, saved.ids);
                        }}
                      >
                        <span aria-hidden="true">{slotMeta.kanji}</span>
                        {slotMeta.label}
                      </button>
                    );
                  })}
                </div>

                {/* Team Stance Selector & Live Income/s Ticker */}
                <div className="stance-ticker-row">
                  <div className="stance-switch-bar" role="radiogroup" aria-label="Posture tactique d’équipe">
                    {TEAM_STANCES.map((s) => {
                      const active = stance === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`stance-btn tone-${s.tone} ${active ? "is-active" : ""}`}
                          title={s.shortEffect}
                          onClick={() => handleSelectStance(s.id)}
                        >
                          <span aria-hidden="true">{s.kanji}</span>
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                  <LiveIncomeTicker
                    goldPerSec={liveIncomeRates.goldPerSec}
                    chakraPerSec={liveIncomeRates.chakraPerSec}
                    stanceLabel={stanceDef.label}
                  />
                </div>

                {!hideSmartBanner && (
                  <SmartUpgradeBanner
                    suggestion={nextBestUpgrade}
                    busy={busy}
                    onExecute={handleSmartUpgrade}
                    onDismiss={() => setHideSmartBanner(true)}
                  />
                )}

                <div className="section-heading">
                  <h2>Votre équipe</h2>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-xs"
                    onClick={() => setView("ninjas")}
                  >
                    Gérer l’équipe <ChevronRight />
                  </Button>
                </div>
                {powerInfo.synergies.length > 0 && (
                  <div className="synergy-strip" aria-label="Synergies actives">
                    {powerInfo.synergies.map((syn) => (
                      <span key={syn.label} className="synergy-item">
                        <Sparkles size={12} />
                        <strong>{syn.label}</strong>
                        <small>{syn.description} · +{syn.bonusPct} %</small>
                      </span>
                    ))}
                    {powerInfo.guildPct > 0 && (
                      <span className="synergy-item guild-perk">
                        <Shield size={12} />
                        <strong>Ordre</strong>
                        <small>+{powerInfo.guildPct} %</small>
                      </span>
                    )}
                  </div>
                )}
                <div className="team-grid stagger-grid">
                  {state.ninjas.slice(0, 4).map((item) => (
                    <NinjaCard
                      key={item.id}
                      item={item}
                      dispatched={dispatchedIds.has(item.id)}
                      isFavorite={favoriteNinjaIds.includes(item.id)}
                      maxPower={maxNinjaPower}
                      veteranInfo={getVeteranRankInfo(veteranAffinity, item.id)}
                      onSelect={handleSelectNinja}
                      onToggleFavorite={handleToggleFavNinja}
                    />
                  ))}
                </div>
              </div>

              <aside className="sidebar">
                <section className="reward-card">
                  <h2 className="panel-heading">
                    <Gift />
                    Le butin de vos ninjas
                  </h2>
                  <p className="panel-sub">La volonté du feu ne s’éteint jamais.</p>
                  <div className="idle-clock">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      Temps d’exploration
                    </span>
                    <strong>
                      {String(Math.floor(state.seconds / 3600)).padStart(2, "0")}:
                      {String(Math.floor(state.seconds / 60) % 60).padStart(2, "0")}:
                      {String(state.seconds % 60).padStart(2, "0")}
                    </strong>
                    <button
                      type="button"
                      className="offline-reopen-btn"
                      onClick={() => setOfflineReportOpen(true)}
                      aria-label="Ouvrir le rapport de retour hors-ligne"
                    >
                      Rapport
                    </button>
                  </div>
                  <div className="loot-row">
                    <div className="loot-item text-primary">
                      <Coins />
                      <span>
                        {fmt(
                          Math.round(
                            state.idleGold *
                              getPrestigeStats(state).goldMultiplier *
                              getPrestigeStats(state).idleMultiplier
                          )
                        )}
                      </span>
                      <small>
                        RYŌ
                        {getPrestigeStats(state).goldBonusPct > 0
                          ? ` (+${getPrestigeStats(state).goldBonusPct}%)`
                          : ""}
                      </small>
                    </div>
                    <div className="loot-item text-chakra">
                      <Flame />
                      <span>
                        {fmt(Math.round(state.idleChakra * getPrestigeStats(state).idleMultiplier))}
                      </span>
                      <small>CHAKRA</small>
                    </div>
                    <div className="loot-item text-success">
                      <ScrollText />
                      <span>{state.wins}</span>
                      <small>VICTOIRES</small>
                    </div>
                  </div>
                  <Button
                    className="claim-button"
                    onClick={claim}
                    disabled={state.idleGold === 0}
                  >
                    <Gift />
                    Récupérer le butin
                  </Button>
                </section>
                <IncomeSimulatorCard
                  state={state}
                  totalPower={totalPower}
                  captainIdlePct={captainPassive.idlePct}
                  bondGoldPct={bondInfo.totalGoldPct + captainPassive.goldPct}
                />
                <MissionListPanel
                  missions={missions}
                  done={done}
                  missionClaimed={state.missionClaimed}
                  onClaimDaily={() => void claimDailyMissions()}
                />
              </aside>
            </div>

            <section className="summon-banner">
              <img
                src={heroHorizonArt}
                alt="Horizon du village shinobi sous les rubans de chakra"
                loading="lazy"
              />
              <div>
                <span className="chapter-label">Invocation de shinobis</span>
                <h3>Le destin rassemble les légendes.</h3>
                <p>Un nouveau ninja. Mille possibilités.</p>
              </div>
              <Button variant="outline" onClick={() => setView("summons")}>
                Invoquer
                <Sparkles />
              </Button>
            </section>
          </>
        )}

        {view === "ninjas" && (
          <>
            <div className="ninjas-subtabs" role="tablist" aria-label="Gestion des shinobis">
              <Button
                variant={ninjaTab === "collection" ? "default" : "outline"}
                size="sm"
                role="tab"
                aria-selected={ninjaTab === "collection"}
                onClick={() => setNinjaTab("collection")}
              >
                <Users className="w-4 h-4" />
                Collection ({state.ninjas.length})
              </Button>
              <Button
                variant={ninjaTab === "expeditions" ? "default" : "outline"}
                size="sm"
                role="tab"
                aria-selected={ninjaTab === "expeditions"}
                onClick={() => setNinjaTab("expeditions")}
              >
                <Compass className="w-4 h-4" />
                Expéditions
                {readyExpeditionsCount > 0 ? (
                  <em className="subtab-ready-count">{readyExpeditionsCount}</em>
                ) : (state.expeditions?.length ?? 0) > 0 ? (
                  <em className="subtab-active-count">{state.expeditions?.length}/3</em>
                ) : null}
              </Button>
              {ninjaTab === "collection" && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCompareOpen(true)}
                    disabled={state.ninjas.length < 2}
                  >
                    <Scale className="w-4 h-4" />
                    Comparer
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="optimize-team-btn"
                    disabled={busy}
                    onClick={() => void optimizeTeam()}
                  >
                    <Wand2 className="w-4 h-4" />
                    Optimiser l’équipe
                  </Button>
                </>
              )}
            </div>

            {ninjaTab === "collection" ? (
              <>
                <FormationsBar
                  formations={formations}
                  allNinjas={state.ninjas}
                  activeTeam={state.ninjas.slice(0, 4)}
                  busy={busy}
                  onSave={handleSaveFormation}
                  onLoad={(slot, ids) => void handleLoadFormation(slot, ids)}
                />
                <BondsPanel
                  allNinjas={state.ninjas}
                  activeTeam={state.ninjas.slice(0, 4)}
                />
                <div className="search-fav-toolbar ninja-search-bar">
                  <div className="sf-input-wrap">
                    <Search size={14} aria-hidden="true" />
                    <input
                      type="search"
                      value={ninjaSearch}
                      onChange={(e) => setNinjaSearch(e.target.value)}
                      placeholder="Rechercher par nom, rôle, élément ou rang…"
                      aria-label="Rechercher un shinobi"
                    />
                    {ninjaSearch && (
                      <button
                        type="button"
                        className="sf-clear"
                        onClick={() => setNinjaSearch("")}
                        aria-label="Effacer la recherche"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className={`sf-fav-toggle ${ninjaOnlyFavs ? "is-active" : ""}`}
                    onClick={() => setNinjaOnlyFavs((v) => !v)}
                    aria-pressed={ninjaOnlyFavs}
                  >
                    <Star size={13} />
                    Favoris ({favoriteNinjaIds.length})
                  </button>
                </div>

                <div className="ninja-filter-bar" role="region" aria-label="Filtres et tri des shinobis">
                  <div className="nf-group">
                    {["all", "Feu", "Foudre", "Terre", "Vent", "Taijutsu"].map((el) => (
                      <button
                        key={el}
                        type="button"
                        className={`nf-chip ${ninjaElementFilter === el ? "is-active" : ""}`}
                        onClick={() => setNinjaElementFilter(el)}
                      >
                        {el === "all" ? "Tous" : el}
                      </button>
                    ))}
                  </div>
                  <div className="nf-group">
                    {["all", "SR", "SSR", "UR"].map((rar) => (
                      <button
                        key={rar}
                        type="button"
                        className={`nf-chip rarity-${rar.toLowerCase()} ${ninjaRarityFilter === rar ? "is-active" : ""}`}
                        onClick={() => setNinjaRarityFilter(rar)}
                      >
                        {rar === "all" ? "Rareté" : rar}
                      </button>
                    ))}
                  </div>
                  <div className="nf-group nf-sort-group">
                    <button
                      type="button"
                      className={`nf-chip ${ninjaSort === "power" ? "is-active" : ""}`}
                      onClick={() => setNinjaSort(ninjaSort === "power" ? "team" : "power")}
                    >
                      Puissance ↓
                    </button>
                    <button
                      type="button"
                      className={`nf-chip ${ninjaSort === "level" ? "is-active" : ""}`}
                      onClick={() => setNinjaSort(ninjaSort === "level" ? "team" : "level")}
                    >
                      Niveau ↓
                    </button>
                    {hasNinjaFilters && (
                      <button
                        type="button"
                        className="nf-reset"
                        onClick={() => {
                          setNinjaElementFilter("all");
                          setNinjaRarityFilter("all");
                          setNinjaSort("team");
                          setNinjaSearch("");
                          setNinjaOnlyFavs(false);
                        }}
                      >
                        Réinit.
                      </button>
                    )}
                    <span className="nf-count">
                      {filteredNinjas.length}/{state.ninjas.length}
                    </span>
                  </div>
                </div>
                {filteredNinjas.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">
                    Aucun shinobi ne correspond à ces filtres.
                  </p>
                ) : (
                  <div className="collection-grid">
                    {filteredNinjas.map((item) => (
                      <NinjaCard
                        key={item.id}
                        item={item}
                        dispatched={dispatchedIds.has(item.id)}
                        isFavorite={favoriteNinjaIds.includes(item.id)}
                        maxPower={maxNinjaPower}
                        veteranInfo={getVeteranRankInfo(veteranAffinity, item.id)}
                        onSelect={handleSelectNinja}
                        onToggleFavorite={handleToggleFavNinja}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <ExpeditionsPanel
                state={state}
                act={act}
                busy={busy}
                notify={setNotice}
                onGoSummon={() => setView("summons")}
                onScrollReveal={handleQuietReveal}
              />
            )}
          </>
        )}

        {view === "campagne" && (
          <div className="max-w-5xl w-full">
            <div className="ninjas-subtabs" role="tablist" aria-label="Modes de campagne">
              <Button
                variant={campaignTab === "atlas" ? "default" : "outline"}
                size="sm"
                role="tab"
                aria-selected={campaignTab === "atlas"}
                onClick={() => setCampaignTab("atlas")}
              >
                <Flag className="w-4 h-4" />
                Atlas & Missions
              </Button>
              <Button
                variant={campaignTab === "chronicles" ? "default" : "outline"}
                size="sm"
                role="tab"
                aria-selected={campaignTab === "chronicles"}
                onClick={() => setCampaignTab("chronicles")}
              >
                <BookOpen className="w-4 h-4" />
                Chroniques
                <em className="subtab-active-count">
                  {loadStoryProgress().claimedEndings.length}/{totalStoryEndings()}
                </em>
              </Button>
            </div>

            {campaignTab === "chronicles" ? (
              <StoryChroniclesPanel
                act={act}
                busy={busy}
                notify={setNotice}
                onSound={(kind) => sound.play(kind)}
                onScrollReveal={handleQuietReveal}
              />
            ) : (
              <>
            <WorldMap
              state={state}
              onSelectStage={(nodeId) => setActiveCampaignId(nodeId)}
            />
            <div className="section-heading">
              <h2>La route du shinobi</h2>
              <span>
                {state.campaign?.progress ?? 0}/{CAMPAIGN.length} missions accomplies
              </span>
            </div>
            <div className="section-heading">
              <h2>Équipe d’assaut</h2>
              <span>Ajustez vos postes avant la mission</span>
            </div>
            <div className="team-grid">
              {state.ninjas.slice(0, 4).map((item) => (
                <NinjaCard
                  key={item.id}
                  item={item}
                  dispatched={dispatchedIds.has(item.id)}
                  isFavorite={favoriteNinjaIds.includes(item.id)}
                  maxPower={maxNinjaPower}
                  onSelect={handleSelectNinja}
                  onToggleFavorite={handleToggleFavNinja}
                />
              ))}
            </div>
            <div className="campaign-list">
              {CAMPAIGN.map((node) => {
                const progress = state.campaign?.progress ?? 0;
                const cleared = node.id <= progress;
                const current = node.id === progress + 1;
                const encounter = buildCampaignEncounter(node);
                return (
                  <div
                    key={node.id}
                    className={`campaign-node ${
                      cleared ? "cleared" : current ? "current" : "locked"
                    }`}
                  >
                    <div className="campaign-node-main">
                      <strong>
                        {node.boss ? "BOSS · " : ""}
                        {node.id}. {node.name}
                      </strong>
                      <small>
                        Chap. {node.chapter} · {encounter.kanji} {encounter.element} (faibl.{" "}
                        {encounter.weakness}) · {encounter.modifierTitle} · Puissance{" "}
                        {fmt(node.need)}
                        {node.challenge ? " · Défi : " + challengeText(node) : ""}
                      </small>
                    </div>
                    <div className="campaign-node-rewards">
                      <span>{fmt(node.gold)} ryō</span>
                      <span>+{node.gems} gemmes</span>
                      {node.items?.medal ? <span>+{node.items.medal} médailles</span> : null}
                      {node.items?.potion ? <span>+{node.items.potion} potions</span> : null}
                      {node.items?.scroll ? <span>+{node.items.scroll} parchemins</span> : null}
                    </div>
                    {current ? (
                      <Button onClick={() => setActiveCampaignId(node.id)}>
                        <Swords className="w-4 h-4" />
                        Combattre
                      </Button>
                    ) : cleared ? (
                      <Button variant="secondary" size="sm" onClick={() => setActiveCampaignId(node.id)}>
                        <Check className="w-4 h-4" />
                        Rejouer
                      </Button>
                    ) : (
                      <Lock />
                    )}
                  </div>
                );
              })}
            </div>
            <BagPanel
              state={state}
              act={act}
              busy={busy}
              notify={setNotice}
              onScrollReveal={handleQuietReveal}
            />
              </>
            )}
          </div>
        )}

        {view === "summons" && (
          <SummonShrines
            gems={state.gems}
            pity={state.pity ?? 0}
            history={summonHistory}
            onSummon={summon}
            onSummonTen={summonTen}
          />
        )}

        {view === "missions" && (() => {
          const dailyDot =
            loginCalStatus.canClaim ||
            (done === missions.length && !state.missionClaimed) ||
            claimableAchCount > 0;
          const challengesDot = readyRaidChests > 0;
          const seasonDot = readySeasonTiers > 0 || readySecretCount > 0;
          const filteredAchievements = ACHIEVEMENTS.filter((a) => {
            const progress = Math.min(achievementProgress(state, a), a.target);
            const claimed = state.achievements?.includes(a.id) ?? false;
            if (achFilter === "ready") return !claimed && progress >= a.target;
            if (achFilter === "active") return !claimed && progress < a.target;
            if (achFilter === "done") return claimed;
            return true;
          });
          return (
            <div className="max-w-2xl w-full">
              <div className="missions-subtabs" role="tablist" aria-label="Catégories de missions">
                {(
                  [
                    { id: "daily", label: "Quotidien", dot: dailyDot },
                    { id: "challenges", label: "Défis", dot: challengesDot },
                    { id: "season", label: "Saison & Records", dot: seasonDot },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={missionsTab === t.id}
                    className={`msub-btn ${missionsTab === t.id ? "is-active" : ""}`}
                    onClick={() => {
                      setMissionsTab(t.id);
                      sound.play("ui");
                    }}
                  >
                    <span>{t.label}</span>
                    {t.dot && <i className="msub-dot" aria-label="Récompense disponible" />}
                  </button>
                ))}
              </div>

              {missionsTab === "daily" && (
                <div className="view-enter">
                  <LoginCalendarPanel
                    calendar={loginCalendar}
                    onClaimSuccess={() => {
                      setLoginCalendar((prev) => markLoginCalendarClaimed(prev));
                      japaneseChime.play("streak", sound.enabled);
                    }}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={handleQuietReveal}
                  />
                  <MissionListPanel
                    missions={missions}
                    done={done}
                    missionClaimed={state.missionClaimed}
                    onClaimDaily={() => void claimDailyMissions()}
                  />
                  <div className="stat-row">
                    <span>Combats remportés</span>
                    <strong>{state.wins}</strong>
                  </div>
                  <div className="stat-row">
                    <span>Invocations réalisées</span>
                    <strong>{state.summons}</strong>
                  </div>
                  <div className="section-heading">
                    <h2>Exploits</h2>
                    <span>
                      {state.achievements?.length ?? 0}/{ACHIEVEMENTS.length} réclamés
                    </span>
                  </div>
                  <div className="ach-filters" role="tablist" aria-label="Filtrer les exploits">
                    {(
                      [
                        { id: "all", label: "Tous" },
                        { id: "ready", label: "À réclamer" },
                        { id: "active", label: "En cours" },
                        { id: "done", label: "Terminés" },
                      ] as const
                    ).map((f) => (
                      <Button
                        key={f.id}
                        size="sm"
                        variant={achFilter === f.id ? "default" : "outline"}
                        onClick={() => setAchFilter(f.id)}
                      >
                        {f.label}
                      </Button>
                    ))}
                  </div>
                  {filteredAchievements.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-6">
                      Aucun exploit dans cette catégorie pour le moment.
                    </p>
                  ) : (
                    filteredAchievements.map((a) => {
                      const progress = Math.min(achievementProgress(state, a), a.target);
                      const claimed = state.achievements?.includes(a.id) ?? false;
                      return (
                        <div className="mission-item ach-item" key={a.id}>
                          <div className="mission-icon">
                            <Gift />
                          </div>
                          <div className="mission-info">
                            <strong>{a.name}</strong>
                            <small>
                              {progress}/{a.target} · {a.gems} gemmes
                            </small>
                            <Progress value={(progress / a.target) * 100} className="mt-1.5 h-1.5" />
                          </div>
                          {claimed ? (
                            <Check className="mission-check" />
                          ) : (
                            <Button
                              variant="secondary"
                              disabled={progress < a.target}
                              onClick={() => void claimAchievement(a.id)}
                            >
                              Réclamer
                            </Button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {missionsTab === "challenges" && (
                <div className="view-enter">
                  <FiveShadowsPanel
                    team={state.ninjas.slice(0, 4)}
                    teamPower={totalPower}
                    progress={fiveShadows}
                    onProgressChange={setFiveShadows}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                  />
                  <WeeklyRaidPanel
                    team={state.ninjas.slice(0, 4)}
                    teamPower={totalPower}
                    raid={weeklyRaid}
                    onRaidChange={setWeeklyRaid}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={handleQuietReveal}
                  />
                  <SurvivalPanel
                    team={state.ninjas.slice(0, 4)}
                    teamPower={totalPower}
                    progress={survival}
                    onProgressChange={setSurvival}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={handleQuietReveal}
                  />
                  <ShadowTowerPanel
                    team={state.ninjas.slice(0, 4)}
                    teamPower={totalPower}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={handleQuietReveal}
                  />
                </div>
              )}

              {missionsTab === "season" && (
                <div className="view-enter">
                  <SeasonPassPanel
                    state={state}
                    pass={seasonPass}
                    onPassChange={setSeasonPass}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={handleQuietReveal}
                  />
                  <SecretAchievementsPanel
                    ctx={secretCtx}
                    secretState={secretAch}
                    onSecretStateChange={setSecretAch}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                  />
                  <RecordsPanel
                    state={state}
                    totalPower={totalPower}
                    maxCombo={maxCombo}
                  />
                </div>
              )}
            </div>
          );
        })()}

        {view === "village" && (() => {
          const activeDecor = getSeasonalDecorById(seasonalShop.equippedId);
          const gardenDot = countReadyPlots(greenhouse, expTick) > 0;
          const commerceDot = false;
          return (
            <div
              className="village-decor-wrap hub-panel-wrap"
              style={{
                ['--decor-accent' as string]: activeDecor.accentHex,
                ['--decor-tint' as string]: activeDecor.bgTint,
              }}
            >
              {activeDecor.id !== "default_leaf" && (
                <div className="village-season-ribbon" role="note">
                  <span className="vsr-kanji" aria-hidden="true">{activeDecor.kanji}</span>
                  <strong>{activeDecor.name}</strong>
                  <small>{activeDecor.season}</small>
                </div>
              )}

              <div className="missions-subtabs hub-subtabs" role="tablist" aria-label="Quartiers du village">
                {(
                  [
                    { id: "konoha", label: "Konoha", dot: false },
                    { id: "garden", label: "Serre & Alchimie", dot: gardenDot },
                    { id: "commerce", label: "Marchands", dot: commerceDot },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={villageTab === t.id}
                    className={`msub-btn ${villageTab === t.id ? "is-active" : ""}`}
                    onClick={() => {
                      setVillageTab(t.id);
                      sound.play("ui");
                    }}
                  >
                    <span>{t.label}</span>
                    {t.dot && <i className="msub-dot" aria-label="Récolte prête" />}
                  </button>
                ))}
              </div>

              {villageTab === "konoha" && (
                <div className="view-enter hub-stack">
                  <VillagePanel
                    state={state}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                  />
                  <VillageDoctrinesPanel
                    state={state}
                    doctrines={doctrines}
                    onDoctrinesChange={setDoctrines}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                  />
                  <BenchTrainingPanel
                    state={state}
                    bench={benchTraining}
                    onBenchChange={handleBenchChange}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onGoSummon={() => setView("summons")}
                  />
                </div>
              )}

              {villageTab === "garden" && (
                <div className="view-enter hub-stack">
                  <GreenhousePanel
                    state={state}
                    greenhouse={greenhouse}
                    onGreenhouseChange={setGreenhouse}
                    now={expTick}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                  />
                  <AlchemyPanel
                    state={state}
                    alchemy={alchemy}
                    onAlchemyChange={setAlchemy}
                    greenhouse={greenhouse}
                    onGreenhouseChange={setGreenhouse}
                    now={expTick}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                  />
                </div>
              )}

              {villageTab === "commerce" && (
                <div className="view-enter hub-stack">
                  <MerchantPanel
                    state={state}
                    merchant={merchant}
                    onMerchantChange={setMerchant}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={handleQuietReveal}
                  />
                  <SeasonalShopPanel
                    state={state}
                    shop={seasonalShop}
                    onShopChange={setSeasonalShop}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                  />
                </div>
              )}
            </div>
          );
        })()}

        {view === "hero" && (
          <div className="hub-panel-wrap">
            <div className="missions-subtabs hub-subtabs" role="tablist" aria-label="Sections du héros">
              {(
                [
                  { id: "profile", label: "Héros & Sac" },
                  { id: "forge", label: "Forge & Maîtrise" },
                  { id: "archives", label: "Codex & Bestiaire" },
                  { id: "dojo", label: "Dojo & Défis" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={heroTab === t.id}
                  className={`msub-btn ${heroTab === t.id ? "is-active" : ""}`}
                  onClick={() => {
                    setHeroTab(t.id);
                    sound.play("ui");
                  }}
                >
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {heroTab === "profile" && (
              <div className="view-enter hub-stack">
                <CharacterPanel state={state} act={act} busy={busy} notify={setNotice} />
                <HeroRosterFilter
                  ninjas={state.ninjas}
                  onSelectNinja={handleSelectNinja}
                />
                <BagPanel
                  state={state}
                  act={act}
                  busy={busy}
                  notify={setNotice}
                  onScrollReveal={handleQuietReveal}
                  compact
                />
                <RecyclerPanel
                  state={state}
                  act={act}
                  busy={busy}
                  notify={setNotice}
                  onSound={(kind) => sound.play(kind)}
                />
              </div>
            )}

            {heroTab === "forge" && (
              <div className="view-enter hub-stack">
                <ForgePanel
                  state={state}
                  forge={forge}
                  onForgeChange={setForge}
                  act={act}
                  busy={busy}
                  notify={setNotice}
                  onSound={(kind) => sound.play(kind)}
                  onScrollReveal={handleQuietReveal}
                />
                <ElementalMasteryPanel
                  state={state}
                  mastery={mastery}
                  onMasteryChange={setMastery}
                  act={act}
                  busy={busy}
                  notify={setNotice}
                  onSound={(kind) => sound.play(kind)}
                />
                <PrestigePanel
                  state={state}
                  act={act}
                  busy={busy}
                  notify={setNotice}
                  onSound={(kind) => sound.play(kind)}
                  onScrollReveal={handleQuietReveal}
                />
              </div>
            )}

            {heroTab === "archives" && (
              <div className="view-enter hub-stack">
                <ArtifactCodexPanel
                  codex={artifactCodex}
                  onCodexChange={setArtifactCodex}
                  ctx={artifactCtx}
                  act={act}
                  busy={busy}
                  notify={setNotice}
                  onSound={(kind) => sound.play(kind)}
                />
                <BestiaryPanel kills={bestiary} />
              </div>
            )}

            {heroTab === "dojo" && (
              <div className="view-enter hub-stack">
                <div className="section-heading">
                  <h2>Duel d’entraînement</h2>
                  <span>Pratique sans impact sur la progression idle</span>
                </div>
                <DojoDuel name={state.profile.codename} onSound={(kind) => sound.play(kind)} />
                <div className="section-heading">
                  <h2>Défis du dojo</h2>
                </div>
                <div className="minigame-grid">
                  <ExtraMinigames state={state} act={act} busy={busy} notify={setNotice} />
                </div>
              </div>
            )}
          </div>
        )}

        {view === "hub" && (
          <>
            <RhythmSealsPanel
              act={act}
              busy={busy}
              notify={setNotice}
              onSound={(kind) => sound.play(kind)}
            />
            <NinjaHub
              state={state}
              act={act}
              busy={busy}
              userId={userId}
              notify={setNotice}
              requestedSection={hubSectionRequest}
              onImportSave={importSave}
              onOpenAuth={() => setAuthOpen(true)}
              onSyncNow={() => {
                void syncCloudNow().then((ok) =>
                  setNotice(ok ? "Sauvegarde cloud synchronisée !" : "Synchronisation cloud impossible.")
                );
              }}
              syncStatus={saveStatus}
              onSound={(kind) => sound.play(kind)}
              themeId={themeId}
              onThemeChange={setThemeId}
              fxEnabled={fxEnabled}
              onToggleFx={() => setFxEnabled((v) => !v)}
              chakraFxMode={chakraFxMode}
              onChangeChakraFxMode={setChakraFxMode}
              seasonAtmosphere={seasonAtmosphere}
              onChangeSeasonAtmosphere={setSeasonAtmosphere}
              soundEnabled={sound.enabled}
              onToggleSound={sound.toggle}
              largeText={largeText}
              onToggleLargeText={toggleLargeText}
              highContrast={highContrast}
              onToggleHighContrast={toggleHighContrast}
              onReplayIntro={() => setShowIntro(true)}
              cosmetics={cosmetics}
              onChangeCosmetics={handleUpdateCosmetics}
              honorTitleLabel={`${equippedHonorTitle.kanji} ${equippedHonorTitle.label}`}
              honorTitleId={equippedHonorTitleId}
              onEquipHonorTitle={handleEquipHonorTitle}
              honorTitleCtx={honorTitleCtx}
            />
          </>
        )}
        </div>

        <footer className="footer">
          <span>
            <span className="live-dot" />
            {ready ? saveStatus : "Restauration de votre aventure…"}
          </span>
          <div className="footer-quick-links">
            <button type="button" onClick={() => chooseTab("adventure")}>Aventure</button>
            <button type="button" onClick={() => chooseTab("missions")}>Missions</button>
            <button type="button" onClick={() => chooseTab("hero")}>Reliques</button>
            <button type="button" onClick={() => setShowIntro(true)}>
              <Volume2 size={11} />
              Intro
            </button>
          </div>
          <span>SHINOBI · IDLE CHRONICLES</span>
        </footer>
      </main>

      <nav className="mobile-nav mobile-nav-wide" aria-label="Navigation mobile">
        {tabs.map((t) => {
          const isActive = view === t.id;
          const badge = tabBadge(t.id);
          return (
            <Button
              key={t.id}
              ref={isActive ? activeMobileNavRef : null}
              variant="ghost"
              className="nav-button"
              data-active={isActive}
              aria-current={isActive ? "page" : undefined}
              onClick={() => chooseTab(t.id)}
            >
              <t.icon />
              <span>{t.shortLabel}</span>
              {badge ? (
                <span className={`nav-ready-dot tone-${badge.kind}`} aria-label={badge.label} />
              ) : null}
            </Button>
          );
        })}
      </nav>

      {/* Narrow phone 5-button ergonomic dock */}
      <nav className="mobile-nav-compact" aria-label="Navigation rapide mobile">
        {tabs.slice(0, 4).map((t) => {
          const isActive = view === t.id;
          const badge = tabBadge(t.id);
          return (
            <Button
              key={t.id}
              variant="ghost"
              className="nav-button"
              data-active={isActive}
              aria-current={isActive ? "page" : undefined}
              onClick={() => chooseTab(t.id)}
            >
              <t.icon />
              <span>{t.shortLabel}</span>
              {badge ? (
                <span className={`nav-ready-dot tone-${badge.kind}`} aria-label={badge.label} />
              ) : null}
            </Button>
          );
        })}
        <Button
          variant="ghost"
          className="nav-button"
          data-active={tabs.slice(4).some((t) => t.id === view) || mobileMenuOpen}
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Ouvrir le menu complet"
        >
          <Menu />
          <span>Menu</span>
          {menuHasBadge ? (
            <span className="nav-ready-dot tone-gold" aria-label="Actions disponibles dans le menu" />
          ) : null}
        </Button>
      </nav>

      {/* Mobile Full-Screen Readable Navigation Grid */}
      {mobileMenuOpen && (
        <div
          className="mobile-fullscreen-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation Shinobi"
        >
          <div className="mfs-head">
            <div className="mfs-brand">
              <ShinobiLogoMark size="sm" animated={false} />
              <div>
                <strong>{state.profile.codename}</strong>
                <span>{rank} · Niv. {level}</span>
              </div>
            </div>
            <button
              type="button"
              className="mfs-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fermer le menu"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mfs-wallet" aria-label="Ressources rapides">
            <span><Coins size={14} className="text-primary" />{fmt(state.gold)}</span>
            <span><Gem size={14} className="text-chakra" />{fmt(state.gems)}</span>
            <span><Flame size={14} className="text-success" />{fmt(state.chakra)}</span>
            <span><ScrollText size={14} className="text-primary" />{rareScrollCount}</span>
          </div>

          <div className="mfs-quick-section" aria-label="Raccourcis rapides">
            <span className="mfs-quick-label">Raccourcis directs</span>
            <div className="mfs-quick-grid">
              {[
                { label: "Arène PvP", kanji: "闘", run: () => { chooseTab("hub"); setHubSectionRequest({ section: "arena", nonce: Date.now() }); } },
                { label: "Invocation", kanji: "召", run: () => { chooseTab("summons"); } },
                { label: "Dojo & Tour", kanji: "塔", run: () => { chooseTab("hero"); setHeroTab("dojo"); } },
                { label: "Forge", kanji: "鍛", run: () => { chooseTab("hero"); setHeroTab("forge"); } },
                { label: "Raid hebdo", kanji: "討", run: () => { chooseTab("missions"); setMissionsTab("challenges"); } },
                { label: "Passe", kanji: "季", run: () => { chooseTab("missions"); setMissionsTab("season"); } },
                { label: "Expéditions", kanji: "旅", run: () => { chooseTab("ninjas"); setNinjaTab("expeditions"); } },
                { label: "Serre & Alch.", kanji: "薬", run: () => { chooseTab("village"); setVillageTab("garden"); } },
                { label: "Marchands", kanji: "商", run: () => { chooseTab("village"); setVillageTab("commerce"); } },
                { label: "Atlas", kanji: "図", run: () => { chooseTab("campaign"); setCampaignTab("atlas"); } },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  className="mfs-quick-chip"
                  onClick={() => {
                    s.run();
                    setMobileMenuOpen(false);
                  }}
                >
                  <em aria-hidden="true">{s.kanji}</em>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mfs-grid">
            {tabs.map((t) => {
              const isActive = view === t.id;
              const badge = tabBadge(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`mfs-tile ${isActive ? "active" : ""}`}
                  onClick={() => chooseTab(t.id)}
                >
                  <span className="mfs-tile-icon">
                    <t.icon size={22} />
                    {badge ? (
                      <em
                        className={`mfs-ready-dot tone-${badge.kind}`}
                        aria-label={badge.label}
                      />
                    ) : null}
                  </span>
                  <strong>{t.label}</strong>
                  <small>{t.desc}</small>
                </button>
              );
            })}
          </div>

          <div className="mfs-footer">
            <Button
              variant="secondary"
              onClick={() => {
                setMobileMenuOpen(false);
                setShowIntro(true);
              }}
            >
              <Play size={15} />
              Intro animée
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthOpen(true);
              }}
            >
              <UserRound size={15} />
              {user ? "Mon compte" : "Connexion"}
            </Button>
          </div>
        </div>
      )}

      {/* Interactive Campaign Battle & Tactical Reflection */}
      <CampaignBattle
        node={activeCampaignId ? CAMPAIGN.find((n) => n.id === activeCampaignId) ?? null : null}
        team={state.ninjas.slice(0, 4)}
        teamPower={totalPower}
        alreadyCleared={Boolean(activeCampaignId && activeCampaignId <= (state.campaign?.progress ?? 0))}
        onClose={() => setActiveCampaignId(null)}
        onVictory={(nodeId, tacticalWin) => fightNode(nodeId, tacticalWin)}
        onNextNode={(nextId) => setActiveCampaignId(nextId)}
        onSound={(kind) => sound.play(kind)}
        chakraFxMode={chakraFxMode}
        onChangeChakraFxMode={setChakraFxMode}
        themeId={themeId}
      />

      {/* Ninja Detail Modal */}
      <Dialog
        open={Boolean(ninja)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="game-modal ninja-detail-modal">
          {ninja && (() => {
            const freePts = getTalentPointsAvailable(ninja);
            const handleUnlockTalent = async (talentId: TalentNodeId) => {
              const res = await act({ type: "unlock-talent", id: ninja.id, talentId });
              if (res?.message) {
                setNotice(res.message);
                sound.play("upgrade");
              }
            };
            const handleResetTalents = async () => {
              const res = await act({ type: "reset-talents", id: ninja.id });
              if (res?.message) {
                setNotice(res.message);
                sound.play("ui");
              }
            };
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="modal-title">{ninja.name}</DialogTitle>
                  <DialogDescription>
                    {ninja.rarity} · {ninja.role} · {ninja.element}
                  </DialogDescription>
                </DialogHeader>
                <div className="ninja-modal-tabs" role="tablist" aria-label="Options du shinobi">
                  <Button
                    size="sm"
                    variant={ninjaModalTab === "info" ? "default" : "outline"}
                    role="tab"
                    aria-selected={ninjaModalTab === "info"}
                    onClick={() => setNinjaModalTab("info")}
                  >
                    Fiche & équipe
                  </Button>
                  <Button
                    size="sm"
                    variant={ninjaModalTab === "talents" ? "default" : "outline"}
                    role="tab"
                    aria-selected={ninjaModalTab === "talents"}
                    onClick={() => setNinjaModalTab("talents")}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Talents & Ninjutsu
                    {freePts > 0 ? <em className="subtab-ready-count">{freePts}</em> : null}
                  </Button>
                </div>

                {ninjaModalTab === "talents" ? (
                  <TalentTree
                    ninja={ninja}
                    gold={state.gold}
                    busy={busy}
                    onUpgradeTalent={(id) => void handleUnlockTalent(id)}
                    onResetTalents={() => void handleResetTalents()}
                  />
                ) : (() => {
                  const isFav = favoriteNinjaIds.includes(ninja.id);
                  const tr = getTranscendenceBonuses(ninja);
                  const effPower = Math.round(ninja.power * (1 + tr.powerPct / 100));
                  const nextTrCost = ninja.rarity === "UR" && tr.rank < TRANSCENDENCE_MAX ? transcendenceCost(tr.rank) : null;
                  const canTr = canTranscendNinja(ninja, state.items?.medal ?? 0, state.gold);
                  const elKanji = SKILLS[ninja.element]?.kanji ?? "忍";
                  return (
                  <div className="ndm-sheet" data-rarity={ninja.rarity} data-element={ninja.element}>
                    <div className="ndm-hero">
                      <Portrait ninja={ninja} className="modal-portrait ndm-portrait" />
                      <div className="ndm-hero-overlay" aria-hidden="true" />
                      <span className="ndm-hero-kanji" aria-hidden="true">{elKanji}</span>
                      <button
                        type="button"
                        className={`fav-pin-btn ndm-fav-btn ${isFav ? "is-fav" : ""}`}
                        onClick={() => handleToggleFavNinja(ninja.id)}
                        aria-label={isFav ? `Retirer ${ninja.name} des favoris` : `Ajouter ${ninja.name} aux favoris`}
                        aria-pressed={isFav}
                      >
                        <Star size={15} />
                        <span>{isFav ? "Favori" : "Épingler"}</span>
                      </button>
                      <div className="ndm-hero-meta">
                        <span className={`nc-rarity-mark rarity-${ninja.rarity.toLowerCase()}`}>
                          {ninja.rarity}{tr.crest ? ` · ${tr.crest}` : ""}
                        </span>
                        <span className="ndm-subline">
                          {ninja.role} · {ninja.element} · {rankName(ninja.level)}
                        </span>
                      </div>
                    </div>

                    <div className="ndm-kpi-row">
                      <div className="ndm-kpi">
                        <small>Puissance</small>
                        <strong className="text-primary">{fmt(effPower)}</strong>
                      </div>
                      <div className="ndm-kpi">
                        <small>Niveau</small>
                        <strong>{ninja.level}</strong>
                      </div>
                      <div className="ndm-kpi">
                        <small>Éveil / Doublons</small>
                        <strong>{ninja.grade ?? 0}</strong>
                      </div>
                    </div>

                    <div className="ndm-actions-row">
                      <Button onClick={upgrade}>
                        <Zap />
                        +1 Niv. · {fmt(upgradeCost(ninja.level))} ryō
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={busy || state.chakra < TRAIN_CHAKRA_COST}
                        onClick={trainNinja}
                      >
                        <Wind />
                        Entraînement · {TRAIN_CHAKRA_COST} ch.
                      </Button>
                    </div>
                    <div className="ndm-multi-upgrade">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy || state.gold < totalUpgradeCost(ninja.level, 5)}
                        onClick={() => void upgradeMulti(5)}
                      >
                        +5 Niv. · {fmt(totalUpgradeCost(ninja.level, 5))} ryō
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy || state.gold < totalUpgradeCost(ninja.level, 10)}
                        onClick={() => void upgradeMulti(10)}
                      >
                        +10 Niv. · {fmt(totalUpgradeCost(ninja.level, 10))} ryō
                      </Button>
                    </div>

                    {evolutionPath(ninja) && (
                      <Button
                        variant="secondary"
                        className="w-full"
                        onClick={evolve}
                        disabled={
                          Math.max(state.items?.medal ?? 0, ninja.grade ?? 0) <
                            evolutionPath(ninja)!.medals || ninja.level < evolutionPath(ninja)!.level
                        }
                      >
                        <Sparkles />
                        Éveiller en {evolutionPath(ninja)!.rarity} · {evolutionPath(ninja)!.medals} médailles ou paliers d’éveil
                      </Button>
                    )}

                    {ninja.rarity === "UR" && (
                      <div className="ndm-transcend-card">
                        <div className="ndm-tr-head">
                          <div>
                            <span className="eyebrow">Éveil avancé UR</span>
                            <strong>
                              <Crown size={14} className="inline mr-1.5 text-primary" />
                              Transcendance {tr.crest || "0"} / {TRANSCENDENCE_ROMAN[TRANSCENDENCE_MAX - 1]}
                            </strong>
                          </div>
                          <div className="ndm-tr-pips" aria-hidden="true">
                            {TRANSCENDENCE_ROMAN.map((r, i) => (
                              <span key={r} className={i < tr.rank ? "is-lit" : ""}>
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>
                        <small className="ndm-tr-bonus">
                          Bonus actuel : +{tr.powerPct} % puissance · +{tr.ultPct} % dégâts Rasengan
                        </small>
                        {nextTrCost ? (
                          <>
                            <div className="ndm-tr-cost">
                              <span>Doublons : {ninja.grade ?? 0}/{nextTrCost.grades}</span>
                              <span aria-hidden="true">ou</span>
                              <span>Médailles : {state.items?.medal ?? 0}/{nextTrCost.medals}</span>
                              <span aria-hidden="true">·</span>
                              <span>{fmt(nextTrCost.gold)} ryō</span>
                            </div>
                            <Button
                              size="sm"
                              className="w-full"
                              disabled={busy || !canTr}
                              onClick={() => void transcend()}
                            >
                              <Crown size={14} />
                              Transcender en {TRANSCENDENCE_ROMAN[tr.rank]}
                            </Button>
                          </>
                        ) : (
                          <div className="ndm-tr-maxed">Rang mythique maximal atteint</div>
                        )}
                      </div>
                    )}

                    {state.ninjas.indexOf(ninja) >= 4 && dispatchedIds.has(ninja.id) && (
                      <p className="auth-feedback">
                        Ce shinobi est actuellement en expédition secondaire. Rappelez-le depuis l’onglet
                        Expéditions pour l’intégrer à l’équipe active.
                      </p>
                    )}
                    {state.ninjas.indexOf(ninja) >= 4 && (
                      <Button
                        variant="secondary"
                        className="w-full"
                        disabled={dispatchedIds.has(ninja.id)}
                        onClick={async () => {
                          const result = await act({ type: "team", id: ninja.id });
                          if (result) {
                            setNotice(result.message || `${ninja.name} rejoint l’équipe active !`);
                            if (!result.message) setSelected(null);
                          }
                        }}
                      >
                        Intégrer à l’équipe
                      </Button>
                    )}
                    {state.ninjas.indexOf(ninja) >= 4 && (
                      <div className="flex gap-2 flex-wrap">
                        {[1, 2, 3].map((slot) => (
                          <Button
                            key={slot}
                            variant="secondary"
                            size="sm"
                            disabled={dispatchedIds.has(ninja.id)}
                            onClick={async () => {
                              const result = await act({ type: "team", id: ninja.id, slot });
                              if (result) {
                                setNotice(result.message || `${ninja.name} prend le poste ${slot + 1} !`);
                                if (!result.message) setSelected(null);
                              }
                            }}
                          >
                            Poste {slot + 1}
                          </Button>
                        ))}
                      </div>
                    )}
                    {state.ninjas.indexOf(ninja) >= 0 &&
                      state.ninjas.indexOf(ninja) < 4 &&
                      state.ninjas.length > 4 && (
                        <div className="flex gap-2 flex-wrap">
                          {[0, 1, 2, 3]
                            .filter((slot) => slot !== state.ninjas.indexOf(ninja))
                            .map((slot) => (
                              <Button
                                key={slot}
                                variant="secondary"
                                size="sm"
                                onClick={async () => {
                                  const result = await act({ type: "team", id: ninja.id, slot });
                                  if (result) {
                                    setNotice(
                                      `${ninja.name} échange son poste avec le poste ${slot + 1} !`
                                    );
                                    setSelected(null);
                                  }
                                }}
                              >
                                Échanger · Poste {slot + 1}
                              </Button>
                            ))}
                        </div>
                      )}
                  </div>
                  );
                })()}
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Full-Screen Summon Ritual Cinematic */}
      <SummonRitual
        payload={summonRitual}
        gems={state.gems}
        busy={busy}
        onClose={() => setSummonRitual(null)}
        onViewCollection={() => {
          setSummonRitual(null);
          setView("ninjas");
        }}
        onResummon={(pool) => {
          setSummonRitual(null);
          void summon(pool);
        }}
      />

      {/* Full-Screen x10 Multi-Summon Grid Reveal */}
      <SummonMultiReveal
        payload={multiSummon}
        gems={state.gems}
        busy={busy}
        onClose={() => setMultiSummon(null)}
        onViewCollection={() => {
          setMultiSummon(null);
          setView("ninjas");
        }}
        onResummonTen={(pool) => {
          setMultiSummon(null);
          void summonTen(pool);
        }}
      />

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        syncStatus={saveStatus}
        syncError={lastSyncError}
        isSyncing={isSyncing}
        onExportLocal={() => {
          try {
            const json = exportSaveJson(state, Date.now());
            const blob = new Blob([json], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `shinobi-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            setNotice("Sauvegarde locale exportée !");
          } catch {
            setNotice("Export impossible sur ce navigateur.");
          }
        }}
        onSyncNow={() => {
          void syncCloudNow().then((ok) =>
            setNotice(
              ok
                ? "Sauvegarde cloud synchronisée !"
                : lastSyncError || "Synchronisation cloud impossible."
            )
          );
        }}
      />

      <SynergyGuideModal
        open={synergyGuideOpen}
        onOpenChange={setSynergyGuideOpen}
        activeTeam={state.ninjas.slice(0, 4)}
      />

      <NinjaCompareModal
        open={compareOpen}
        ninjas={state.ninjas}
        onClose={() => setCompareOpen(false)}
      />

      <OfflineReportModal
        open={offlineReportOpen}
        seconds={state.seconds}
        idleGold={state.idleGold}
        idleChakra={state.idleChakra}
        goldMult={getPrestigeStats(state).goldMultiplier}
        idleMult={getPrestigeStats(state).idleMultiplier}
        busy={busy}
        onClaim={async () => {
          setOfflineReportOpen(false);
          await claim();
        }}
        onClose={() => setOfflineReportOpen(false)}
      />

      <ActiveBonusesModal
        open={bonusesModalOpen}
        onOpenChange={setBonusesModalOpen}
        totalPower={totalPower}
        totalCritPct={totalCritBonusPct}
        goldIdleRate={liveIncomeRates.goldPerSec}
        chakraIdleRate={liveIncomeRates.chakraPerSec}
        rows={(() => {
          const rows: BonusRow[] = [];
          if (stanceDef.powerPct !== 0 || stanceDef.critPct !== 0) {
            rows.push({
              source: `Posture · ${stanceDef.label}`,
              effect: `${stanceDef.powerPct >= 0 ? "+" : ""}${stanceDef.powerPct} % puiss. · ${stanceDef.critPct >= 0 ? "+" : ""}${stanceDef.critPct} % crit`,
              tone: "crimson",
            });
          }
          if (elixirBonuses.active.length > 0) {
            rows.push({
              source: `Élixirs actifs (${elixirBonuses.active.length})`,
              effect: [
                elixirBonuses.powerPct ? `+${elixirBonuses.powerPct} % puiss.` : "",
                elixirBonuses.critPct ? `+${elixirBonuses.critPct} % crit` : "",
                elixirBonuses.goldIdlePct ? `+${elixirBonuses.goldIdlePct} % ryō` : "",
                elixirBonuses.chakraIdlePct ? `+${elixirBonuses.chakraIdlePct} % ch.` : "",
              ]
                .filter(Boolean)
                .join(" · "),
              tone: "gold",
            });
          }
          if (doctrineBonuses.teamPowerPct > 0 || doctrineBonuses.critBonusPct > 0 || doctrineBonuses.jutsuDmgPct > 0) {
            rows.push({
              source: `Doctrines du Village (${doctrineBonuses.totalRanks})`,
              effect: `+${doctrineBonuses.teamPowerPct} % puiss. · +${doctrineBonuses.critBonusPct} % crit · +${doctrineBonuses.jutsuDmgPct} % jutsu`,
              tone: "gold",
            });
          }
          if (artifactBonuses.powerPct > 0 || artifactBonuses.critPct > 0 || artifactBonuses.guardBreakPct > 0) {
            rows.push({
              source: `Artefacts du Codex (${artifactCodex.claimedIds.length})`,
              effect: `+${artifactBonuses.powerPct} % puiss. · +${artifactBonuses.critPct} % crit · +${artifactBonuses.guardBreakPct} % rupture`,
              tone: "violet",
            });
          }
          if (masteryBonuses.teamPowerPct > 0) {
            rows.push({
              source: "Maîtrises élémentaires",
              effect: `+${masteryBonuses.teamPowerPct} % puissance d’équipe`,
              tone: "azure",
            });
          }
          if (veteranTeamBonusPct > 0) {
            rows.push({
              source: "Affinité de vétéran",
              effect: `+${veteranTeamBonusPct} % puissance escouade`,
              tone: "jade",
            });
          }
          if (bestiaryBonusPct > 0) {
            rows.push({
              source: "Bestiaire illustré",
              effect: `+${bestiaryBonusPct} % puissance permanente`,
              tone: "gold",
            });
          }
          if (bondInfo.totalPowerPct > 0 || bondInfo.totalCritPct > 0) {
            rows.push({
              source: "Liens d’équipe",
              effect: `+${bondInfo.totalPowerPct} % puiss. · +${bondInfo.totalCritPct} % crit`,
              tone: "crimson",
            });
          }
          if (forgeBonuses.totalBonusPower > 0 || forgeBonuses.critBonusPct > 0) {
            rows.push({
              source: "Forge & raffinage",
              effect: `+${fmt(forgeBonuses.totalBonusPower)} puiss. · +${forgeBonuses.critBonusPct} % crit`,
              tone: "gold",
            });
          }
          if (arenaWeather.id !== "clear") {
            rows.push({
              source: `Météo · ${arenaWeather.label}`,
              effect: arenaWeather.shortBonus,
              tone: "azure",
            });
          }
          const equippedDecor = getSeasonalDecorById(seasonalShop.equippedId);
          if (equippedDecor.id !== "default_leaf") {
            rows.push({
              source: `Décor du village · ${equippedDecor.kanji}`,
              effect: equippedDecor.name,
              tone: "jade",
            });
          }
          return rows;
        })()}
      />

      {notice && (
        <div className="notice notice-unified" role="status" aria-live="polite">
          <span className="notice-dot" aria-hidden="true" />
          <span className="notice-text">{notice}</span>
          <button
            type="button"
            className="notice-dismiss"
            onClick={() => setNotice("")}
            aria-label="Fermer la notification"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
