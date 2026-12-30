import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  Crown,
  Flag,
  Flame,
  Gem,
  Gift,
  Lock,
  Map as MapIcon,
  Menu,
  Music,
  Pause,
  Play,
  Scale,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Star,
  Sword,
  Swords,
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
import heroHorizonArt from "@/src/assets/images/intro_hero_horizon_1798250657497.jpg";
import { AmbientAtmosphere, type SeasonAtmosphereId } from "@/src/components/ambient-atmosphere";
import { AuthDialog } from "@/src/components/auth-dialog";
import { useAuth } from "@/src/components/auth-provider";
import { CampaignBattle } from "@/src/components/campaign-battle";
import { CinematicIntro } from "@/src/components/CinematicIntro";
import {
  ClickImpact,
  FloatingDamageLayer,
  SoundToggle,
  StageBanner,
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
import { ScrollRevealModal, type ScrollRevealPayload, type ScrollRewardLine } from "@/src/components/scroll-reveal";
import { ShadowTowerPanel } from "@/src/components/shadow-tower-panel";
import { ShinobiLogoMark } from "@/src/components/ShinobiLogoMark";
import { StoryChroniclesPanel } from "@/src/components/story-chronicles-panel";
import { SummonMultiReveal, type MultiSummonPayload } from "@/src/components/summon-multi-reveal";
import { SummonRitual, type SummonRitualPayload } from "@/src/components/summon-ritual";
import { SummonShrines } from "@/src/components/summon-shrines";
import { TalentTree } from "@/src/components/talent-tree";
import { WorldMap } from "@/src/components/world-map";
import { useGameProgress } from "@/src/hooks/use-game-progress";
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
  ninjaCatalog,
  stageReward,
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
  { id: "summons", label: "Invocation", shortLabel: "Invoquer", desc: "3 sanctuaires sacrés", icon: Sparkles },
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
  onSelect,
  onToggleFavorite,
}: {
  item: Ninja;
  dispatched?: boolean;
  isFavorite?: boolean;
  maxPower?: number;
  onSelect: (id: number) => void;
  onToggleFavorite?: (id: number) => void;
}) {
  const freeTalentPts = getTalentPointsAvailable(item);
  const tr = getTranscendenceBonuses(item);
  const effectivePower = Math.round(item.power * (1 + tr.powerPct / 100));
  const powerPct = Math.max(8, Math.min(100, Math.round((effectivePower / Math.max(1, maxPower)) * 100)));
  const elKanji = SKILLS[item.element]?.kanji ?? "忍";

  return (
    <div
      className={`ninja-card-shell ${dispatched ? "is-dispatched" : ""} ${isFavorite ? "is-fav" : ""}`}
      data-rarity={item.rarity}
      data-element={item.element}
    >
      <Button
        variant="ghost"
        className={`ninja-card ${dispatched ? "is-dispatched" : ""}`}
        data-rarity={item.rarity}
        data-element={item.element}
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
            {item.grade ? (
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
  const { state, runtime, act, ready, busy, userId, status: saveStatus, syncCloudNow, importSave } = useGameProgress();
  const auto = runtime.auto;
  const speed = runtime.speed;
  const sound = useGameSound();

  const [selected, setSelected] = useState<number | null>(null);
  const [ninjaModalTab, setNinjaModalTab] = useState<"info" | "talents">("info");
  const [ninjaTab, setNinjaTab] = useState<"collection" | "expeditions">("collection");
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
  const [summonHistory, setSummonHistory] = useState<SummonHistoryEntry[]>(() => loadSummonHistory());
  const [missionsTab, setMissionsTab] = useState<"daily" | "challenges" | "season">("daily");
  const [autoJutsu, setAutoJutsu] = useState<AutoJutsuConfig>(() => loadAutoJutsuConfig());
  const [compareOpen, setCompareOpen] = useState(false);
  const [offlineReportOpen, setOfflineReportOpen] = useState(false);
  const offlineShownRef = useRef(false);
  const [critFlashKey, setCritFlashKey] = useState(0);
  const [synergyGuideOpen, setSynergyGuideOpen] = useState(false);
  const [campaignTab, setCampaignTab] = useState<"atlas" | "chronicles">("atlas");
  const [scrollReveal, setScrollReveal] = useState<ScrollRevealPayload | null>(null);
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
  } | null>(null);
  const [floatingHits, setFloatingHits] = useState<FloatingHit[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [arenaShake, setArenaShake] = useState<"none" | "light" | "heavy">("none");
  const [ghostHealth, setGhostHealth] = useState(state.health);
  const [stageFlash, setStageFlash] = useState(false);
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
  const forgeBonuses = useMemo(
    () => getForgeBonuses(state.rpg, forge, powerInfo.total),
    [state.rpg, forge, powerInfo.total]
  );
  const totalCritBonusPct =
    forgeBonuses.critBonusPct + bondInfo.totalCritPct + captainPassive.critPct;
  const totalPower = Math.round(
    (powerInfo.total + forgeBonuses.totalBonusPower) *
      (1 + (bondInfo.totalPowerPct + captainPassive.powerPct + masteryBonuses.teamPowerPct) / 100)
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
      setOfflineReportOpen(true);
    }
  }, [ready, showIntro, state.seconds, state.idleGold, state.idleChakra]);

  useEffect(() => {
    saveAutoJutsuConfig(autoJutsu);
  }, [autoJutsu]);

  useEffect(() => {
    if (ready && state.stage > prevStageRef.current) {
      setStageFlash(true);
      sound.play("victory");
    }
    prevStageRef.current = state.stage;
  }, [ready, state.stage]);

  useEffect(() => {
    const btn = activeMobileNavRef.current;
    if (btn && btn.offsetParent !== null) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [view]);

  useEffect(() => {
    if (!stageFlash) return;
    const timer = setTimeout(() => setStageFlash(false), 1200);
    return () => clearTimeout(timer);
  }, [stageFlash]);

  useEffect(() => {
    if (!cutIn) return;
    const timer = setTimeout(() => setCutIn(null), 780);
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
      const x = 52 + (Math.random() - 0.5) * 28;
      const y = 37 + (Math.random() - 0.5) * 18;
      const tilt = superCrit ? -6 + Math.random() * 12 : crit ? -4 + Math.random() * 8 : (Math.random() - 0.5) * 4;
      setFloatingHits((prev) => [
        ...prev.slice(-6),
        { id, amount, variant, crit, superCrit, weakness, tilt, label: opts?.label, x, y },
      ]);
      setTimeout(() => {
        setFloatingHits((prev) => prev.filter((h) => h.id !== id));
      }, superCrit ? 1150 : crit ? 1020 : 900);
      setCombo((c) => {
        const next = c + 1;
        setMaxCombo((m) => (next > m ? next : m));
        return next;
      });
      if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
      comboTimerRef.current = setTimeout(() => setCombo(0), 2200);
      if (superCrit || variant === "ultimate") {
        setCritFlashKey((k) => k + 1);
      }
      setArenaShake(variant === "ultimate" || superCrit || crit ? "heavy" : "light");
    },
    []
  );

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
      if (fxEnabled) {
        const leader = state.ninjas[0];
        setCutIn({
          id: Date.now(),
          name: leader ? leader.name : "Chef d'escouade",
          portraitSrc: leader ? ninjaPortraits[leader.portrait] : undefined,
          technique: "RASENGAN",
          kanji: "螺旋",
          variant: "ultimate",
        });
      }
      const ultDmg = Math.round(battleDamage(totalPower, true) * (1 + totalCritBonusPct / 100));
      triggerHitFx(ultDmg, "ultimate", { crit: true, superCrit: true, label: "RASENGAN !" });
      triggerHaptic([18, 28, 36]);
      arenaParticlesRef.current?.spawnAtPercent(54, 42, "ultimate", 1.8);
      sound.play("ultimate");
      setNotice("Rasengan ! Une vague de chakra frappe l’ennemi.");
    } else {
      setNotice(result?.message ?? "Action non confirmée. Réessayez.");
    }
  }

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
      const masteryJutsuPct = masteryBonuses.elementJutsuPct[element] ?? 0;
      const skillDmg = Math.round(
        battleDamage(totalPower, false, def.mult) *
          (isWeak ? 1.25 : 1) *
          (1 + (totalCritBonusPct + masteryJutsuPct) / 100)
      );
      triggerHitFx(skillDmg, element, {
        crit: true,
        superCrit: isWeak,
        weakness: isWeak,
        label: isWeak ? `${def.kanji} FAIBLESSE !` : `${def.kanji} ${def.name}`,
      });
      arenaParticlesRef.current?.spawnAtPercent(54, 42, element, isWeak ? 1.7 : 1.5);
      sound.play("skill");
      setNotice(`${def.kanji} ${def.name} !`);
    } else if (result?.message) {
      setNotice(result.message);
    }
  }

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
      const rewards: ScrollRewardLine[] = [];
      if (gainedGold > 0) rewards.push({ label: "Ryō récoltés", value: `+${fmt(gainedGold)}`, tone: "gold" });
      if (gainedChakra > 0) rewards.push({ label: "Chakra", value: `+${fmt(gainedChakra)}`, tone: "chakra" });
      if (gainedRare > 0) rewards.push({ label: "Parchemin rare", value: `+${gainedRare}`, tone: "gold" });
      if (gainedScroll > 0) rewards.push({ label: "Parchemin sagesse", value: `+${gainedScroll}`, tone: "chakra" });
      if (gainedMedals > 0) rewards.push({ label: "Médailles", value: `+${gainedMedals}`, tone: "success" });
      if (rewards.length > 0) {
        setScrollReveal({
          id: Date.now(),
          kanji: "宝",
          eyebrow: "Récolte d’exploration",
          title: "Parchemin du Butin Ouvert",
          description: "Vos shinobis vous rapportent le fruit de leur veille silencieuse.",
          accent: gainedRare > 0 ? "epic" : "gold",
          rewards,
          actionLabel: "Parfait",
        });
      }
    }
    setNotice(result ? "Butin récupéré !" : "Action non confirmée. Réessayez.");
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
  const missionsReadyCount =
    (done === missions.length && !state.missionClaimed ? 1 : 0) +
    claimableAchCount +
    (loginCalStatus.canClaim ? 1 : 0) +
    readyRaidChests +
    readySeasonTiers;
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
    if (claimedLabels.length > 0) {
      sound.play("victory");
      setNotice(`Réclamé en un clic : ${claimedLabels.join(", ")} !`);
      setScrollReveal({
        id: Date.now(),
        kanji: "祝",
        eyebrow: "Récolte groupée",
        title: `${claimedLabels.length} lot${claimedLabels.length > 1 ? "s" : ""} récupéré${claimedLabels.length > 1 ? "s" : ""} !`,
        description: "Toutes vos récompenses immédiates ont été ajoutées à votre réserve.",
        accent: "gold",
        rewards: claimedLabels.map((lbl) => ({ label: "Réclamé", value: lbl, tone: "success" as const })),
        actionLabel: "Parfait",
      });
    }
  };

  const tabBadge = (id: string): { kind: "green" | "gold" | "cyan"; label: string } | null => {
    if (id === "ninjas" && readyExpeditionsCount > 0) {
      return { kind: "green", label: "Expédition terminée" };
    }
    if (id === "missions" && missionsReadyCount > 0) {
      return { kind: "gold", label: "Récompense à réclamer" };
    }
    if (id === "hero" && prestigeReady) {
      return { kind: "cyan", label: "Sceau ou relique disponible" };
    }
    if (id === "summons" && multiSummonReady) {
      return { kind: "gold", label: "Tirage ×10 disponible" };
    }
    if (id === "village" && merchantReadyCount > 0) {
      return { kind: "gold", label: "Offres du marchand itinérant" };
    }
    return null;
  };
  const menuHasBadge = ["village", "hero", "missions", "hub"].some((id) => Boolean(tabBadge(id)));
  const rareScrollCount = state.items?.rareScroll ?? 0;

  const chapterNum = Math.ceil(state.stage / 10);
  const arenaSlot = (chapterNum - 1) % 3;
  const arenaArt = arenaSlot === 2 ? moonlitBridge : arenaSlot === 1 ? twilightArena : forest;
  const arenaTitle =
    arenaSlot === 2
      ? "Pont de la Lune"
      : arenaSlot === 1
        ? "Sanctuaire du crépuscule"
        : "La forêt des épreuves";
  const arenaPlace =
    arenaSlot === 2
      ? "Rivière aux Carpes Koï"
      : arenaSlot === 1
        ? "Cour des Bambous Pourpres"
        : "Forêt de Konoha";

  return (
    <div className="game-shell">
      <AmbientAtmosphere enabled={fxEnabled} theme={themeId} season={seasonAtmosphere} />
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
              <div className="brand-subtitle">Idle Chronicles</div>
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
              aria-label={user ? "Gérer mon compte cloud" : "Se connecter"}
            >
              {user ? (
                <>
                  <span className="auth-dot" aria-hidden="true" />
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
          <div className="power-chip">
            <Shield />
            <div>
              Puissance totale<strong>{fmt(totalPower)}</strong>
              {(powerInfo.synergyPct > 0 || powerInfo.guildPct > 0 || powerInfo.prestigePct > 0) && (
                <small className="power-bonus">
                  +{powerInfo.synergyPct + powerInfo.guildPct + powerInfo.prestigePct} % bonus
                </small>
              )}
            </div>
          </div>
        </div>

        <div key={view} className="view-enter">
        {view === "adventure" && (
          <>
            <div className="game-grid">
              <div>
                <section
                  className={`battle ${arenaShake !== "none" ? `arena-shake-${arenaShake}` : ""} ${chakraFxMode !== "off" ? "is-interactive-fx" : ""}`}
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
                  <div className="battle-mist" aria-hidden="true" />
                  <div className="battle-aura-sweep" aria-hidden="true" />
                  <div
                    className={`battle-chakra-pulse ${ultimateReady ? "is-charged" : ""} ${combo >= 5 ? "is-frenzy" : ""}`}
                    aria-hidden="true"
                  />
                  <ChakraParticleCanvas
                    ref={arenaParticlesRef}
                    mode={chakraFxMode}
                    theme={themeId}
                  />
                  {hitSequence > 0 && <ClickImpact key={`impact-${hitSequence}`} variant={hitVariant} />}
                  {cutIn && (
                    <UltimateCutIn
                      key={`cutin-${cutIn.id}`}
                      portraitSrc={cutIn.portraitSrc}
                      name={cutIn.name}
                      technique={cutIn.technique}
                      kanji={cutIn.kanji}
                      variant={cutIn.variant}
                    />
                  )}
                  {critFlashKey > 0 && (
                    <div key={`crit-${critFlashKey}`} className="arena-crit-vignette" aria-hidden="true" />
                  )}
                  <FloatingDamageLayer hits={floatingHits} />
                  {combo >= 2 && (
                    <div className="combo-badge" key={`combo-${combo}`} aria-live="polite">
                      <strong>×{combo}</strong>
                      <span>ENCHAÎNEMENT</span>
                    </div>
                  )}
                  {stageFlash && (
                    <StageBanner
                      stage={state.stage}
                      biomeTitle={arenaTitle}
                      kanji={enemyAffinity.kanji}
                      rewardGold={stageReward(Math.max(1, state.stage - 1))}
                    />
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
                  <div className="battle-top">
                    <div>
                      <div className="chapter-label">
                        Chapitre {chapterNum} · La volonté du feu
                      </div>
                      <h2 className="battle-title">{arenaTitle}</h2>
                      <span className="battle-location">
                        Étape {chapterNum}-{((state.stage - 1) % 10) + 1} · {arenaPlace}
                      </span>
                    </div>
                    <div className="auto-badge">
                      <span className="live-dot" />
                      {auto ? "COMBAT AUTO" : "EN PAUSE"}
                    </div>
                  </div>
                  {/* Animated Face-to-Face Combatants */}
                  <div className="arena-versus-stage" aria-hidden="true">
                    <div className={`versus-fighter versus-hero ${hitSequence > 0 ? "is-lunging" : ""}`}>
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
                    </div>

                    <div className={`versus-fighter versus-enemy ${hitSequence > 0 ? "is-hit" : ""}`}>
                      <div className="versus-aura enemy" />
                      <div className="versus-enemy-sprite">
                        <PixelShinobi rival />
                      </div>
                    </div>
                  </div>
                  {(() => {
                    const maxHp = enemyHealth(state.stage);
                    const hpPct = Math.max(0, Math.min(100, (state.health / maxHp) * 100));
                    const ghostPct = Math.max(hpPct, Math.min(100, (ghostHealth / maxHp) * 100));
                    const isLowHp = hpPct <= 30;
                    return (
                      <div className={`enemy-status ${isLowHp ? "is-low-hp" : ""}`}>
                        <div className="enemy-status-head">
                          <strong>
                            Shinobi renégat · Niv. {state.stage + 4}
                            <small className="enemy-hp-readout">
                              {fmt(Math.max(0, Math.round(state.health)))} / {fmt(maxHp)} PV
                            </small>
                          </strong>
                          <span
                            className="enemy-affinity-badge"
                            title={`Faible face à ${enemyAffinity.weakness} (+25 % dégâts jutsu)`}
                          >
                            <span>{enemyAffinity.kanji} {enemyAffinity.element}</span>
                            <em>Faible : {enemyAffinity.weakKanji} {enemyAffinity.weakness}</em>
                          </span>
                        </div>
                        <div className="health-track">
                          <div className="health-ghost" style={{ width: `${ghostPct}%` }} />
                          <div
                            className={`health-value ${isLowHp ? "is-low-hp" : ""}`}
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}
                  {auto && floatingHits.length === 0 && (
                    <span className="damage-number">−{battleDamage(totalPower)}</span>
                  )}
                  <div className="battle-bottom">
                    <div className="battle-progress">
                      <span>Progression du chapitre</span>
                      <div className="stage-dots">
                        {Array.from({ length: 10 }, (_, i) => (
                          <span
                            key={i}
                            className={`stage-dot ${i <= (state.stage - 1) % 10 ? "done" : ""}`}
                          />
                        ))}
                      </div>
                      <span>{((state.stage - 1) % 10) + 1}/10</span>
                    </div>

                    {/* Smooth Ultimate / Chakra Charge Gauge */}
                    <div className={`chakra-charge-strip ${ultimateReady ? "is-ready" : ""}`}>
                      <span className="chakra-charge-label">
                        <Flame size={12} />
                        {ultimateReady ? "Rasengan prêt !" : `Charge Rasengan · ${ultimatePct}%`}
                      </span>
                      <div className="chakra-charge-track">
                        <i style={{ width: `${ultimatePct}%` }} />
                      </div>
                      <span className="chakra-charge-pool">{fmt(state.chakra)} ⚡</span>
                    </div>

                    {teamSkills.length > 0 && (
                      <div className="skills-compact-bar" role="group" aria-label="Jutsus d'équipe">
                        {teamSkills.map(({ element, def }) => {
                          const isWeak = enemyAffinity.weakness === element;
                          const chargePct = Math.min(100, Math.round((state.chakra / def.cost) * 100));
                          const canCast = ready && skillReady && !busy && state.chakra >= def.cost;
                          return (
                            <button
                              key={element}
                              type="button"
                              className={`skill-compact-btn ${isWeak ? "is-weakness" : ""} ${canCast ? "is-ready" : ""}`}
                              style={{ "--skill-fill": `${chargePct}%` } as React.CSSProperties}
                              disabled={!canCast}
                              onClick={() => void castSkill(element)}
                              aria-label={`${def.kanji} ${def.name}${isWeak ? " (Faiblesse +25 %)" : ""}`}
                            >
                              <span className="skill-fill-bar" aria-hidden="true" />
                              <em>{def.kanji}</em>
                              <span>{element}</span>
                              <small>{def.cost}⚡</small>
                              {isWeak && <b>+25%</b>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {teamSkills.length > 0 && (
                      <div className="auto-jutsu-bar" role="group" aria-label="Déclenchement auto des jutsus">
                        <button
                          type="button"
                          className={`aj-toggle ${autoJutsu.enabled ? "is-on" : ""}`}
                          aria-pressed={autoJutsu.enabled}
                          onClick={() => {
                            setAutoJutsu((prev) => ({ ...prev, enabled: !prev.enabled }));
                            sound.play("ui");
                          }}
                        >
                          <Zap size={12} />
                          Auto-Jutsu : {autoJutsu.enabled ? "ACTIF" : "Manuel"}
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
                    <div className="battle-controls">
                      <Button
                        variant="secondary"
                        className="manual-strike"
                        disabled={!manualReady || !ready || busy}
                        onClick={strike}
                        aria-label="Attaque manuelle"
                      >
                        <Swords />
                        {manualReady ? "Frapper" : "0,3 s…"}
                      </Button>
                      <Button
                        className="battle-action"
                        disabled={!ultimateReady || !ready || busy}
                        onClick={ultimate}
                      >
                        <Flame />
                        {ultimateReady ? "Libérer le Rasengan" : "Chakra en recharge…"}
                      </Button>
                      <Button
                        variant="secondary"
                        className="speed-button"
                        onClick={() =>
                          void combatSettings(auto, speed === 1 ? 2 : speed === 2 ? 3 : 1)
                        }
                        aria-label="Vitesse du combat"
                      >
                        ×{speed}
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="speed-button"
                        onClick={() => void combatSettings(!auto, speed as 1 | 2 | 3)}
                        aria-label={auto ? "Mettre le combat en pause" : "Reprendre le combat"}
                      >
                        {auto ? <Pause /> : <Play />}
                      </Button>
                      <Button
                        variant="secondary"
                        className={`fx-mode-btn mode-${chakraFxMode}`}
                        onClick={() => {
                          const next = nextChakraFxMode(chakraFxMode);
                          setChakraFxMode(next);
                          sound.play("ui");
                          setNotice(`Particules de chakra : ${CHAKRA_FX_META[next].label}`);
                          if (next !== "off") {
                            setTimeout(
                              () => arenaParticlesRef.current?.spawnAtPercent(50, 48, undefined, next === "storm" ? 1.4 : 1),
                              40
                            );
                          }
                        }}
                        aria-label={`Mode de particules de chakra : ${CHAKRA_FX_META[chakraFxMode].label}`}
                      >
                        <Sparkles size={14} />
                        <span>{CHAKRA_FX_META[chakraFxMode].shortLabel}</span>
                      </Button>
                    </div>
                  </div>
                </section>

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
                onScrollReveal={setScrollReveal}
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
                onScrollReveal={setScrollReveal}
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
              onScrollReveal={setScrollReveal}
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
          const seasonDot = readySeasonTiers > 0;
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
                    onClaimSuccess={() =>
                      setLoginCalendar((prev) => markLoginCalendarClaimed(prev))
                    }
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={setScrollReveal}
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
                  <WeeklyRaidPanel
                    team={state.ninjas.slice(0, 4)}
                    teamPower={totalPower}
                    raid={weeklyRaid}
                    onRaidChange={setWeeklyRaid}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={setScrollReveal}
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
                    onScrollReveal={setScrollReveal}
                  />
                  <ShadowTowerPanel
                    team={state.ninjas.slice(0, 4)}
                    teamPower={totalPower}
                    act={act}
                    busy={busy}
                    notify={setNotice}
                    onSound={(kind) => sound.play(kind)}
                    onScrollReveal={setScrollReveal}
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
                    onScrollReveal={setScrollReveal}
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

        {view === "village" && (
          <>
            <VillagePanel
              state={state}
              act={act}
              busy={busy}
              notify={setNotice}
            />
            <MerchantPanel
              state={state}
              merchant={merchant}
              onMerchantChange={setMerchant}
              act={act}
              busy={busy}
              notify={setNotice}
              onSound={(kind) => sound.play(kind)}
              onScrollReveal={setScrollReveal}
            />
          </>
        )}

        {view === "hero" && (
          <>
            <CharacterPanel state={state} act={act} busy={busy} notify={setNotice} />
            <ForgePanel
              state={state}
              forge={forge}
              onForgeChange={setForge}
              act={act}
              busy={busy}
              notify={setNotice}
              onSound={(kind) => sound.play(kind)}
              onScrollReveal={setScrollReveal}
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
              onScrollReveal={setScrollReveal}
            />
            <BagPanel
              state={state}
              act={act}
              busy={busy}
              notify={setNotice}
              onScrollReveal={setScrollReveal}
              compact
            />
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
          </>
        )}

        {view === "hub" && (
          <NinjaHub
            state={state}
            act={act}
            busy={busy}
            userId={userId}
            notify={setNotice}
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
            onReplayIntro={() => setShowIntro(true)}
            cosmetics={cosmetics}
            onChangeCosmetics={handleUpdateCosmetics}
          />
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
        onSyncNow={() => {
          void syncCloudNow().then((ok) =>
            setNotice(ok ? "Sauvegarde cloud synchronisée !" : "Synchronisation cloud impossible.")
          );
        }}
      />

      <ScrollRevealModal payload={scrollReveal} onClose={() => setScrollReveal(null)} />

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

      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
