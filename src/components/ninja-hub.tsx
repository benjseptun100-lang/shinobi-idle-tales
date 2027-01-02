import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { HonorTitlesPanel } from "@/src/components/honor-titles-panel";
import type { HonorTitleCtx } from "@/src/lib/honor-titles";
import {
  Check,
  Cloud,
  Contrast,
  Crown,
  Download,
  Flame,
  Gamepad2,
  Leaf,
  LogOut,
  Map,
  Moon,
  Palette,
  Play,
  RefreshCw,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Trophy,
  Type,
  Upload,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Progress } from "@/src/components/ui/progress";
import {
  ACHIEVEMENTS,
  CAMPAIGN,
  ROGUES,
  SPIRITS,
  WEEKLY_RAID_MILESTONES,
  guildBossPower,
  guildIdleBonus,
  guildLevel,
  guildNextLevelXp,
  guildPowerBonus,
  isoWeekKey,
  ninjaCatalog,
} from "@/src/lib/game";
import {
  createCloudGuild,
  deleteCloudGuild,
  loadCloudGuilds,
  loadLeaderboard,
  type CloudGuild,
  type LeaderboardRow,
} from "@/src/lib/cloud-sync";
import { exportSaveJson, importSaveJson, type GameSave } from "@/src/lib/game-save";
import type { SoundKind } from "@/src/lib/game-sound";
import { playerLevel, rankName } from "@/src/lib/rpg";
import { useAuth } from "./auth-provider";
import { CHAKRA_FX_META, type ChakraFxMode } from "./chakra-particle-canvas";
import { SEASON_ATMOSPHERE_OPTIONS, type SeasonAtmosphereId } from "./ambient-atmosphere";
import { PortraitGalleryPanel } from "./portrait-gallery-panel";
import { WorldMap } from "./world-map";
import { PvpArenaPanel } from "./pvp-arena-panel";
import guildHallBannerAsset from "@/src/assets/images/guild_hall_banner_1798919742990.jpg.asset.json";
const guildHallBanner = guildHallBannerAsset.url;
import type { ClanCosmetics } from "@/src/lib/clan-seals";
import type { GamePanelProps } from "./rpg-world";

type LocalGuild = {
  id: string;
  name: string;
  motto: string;
  emblem: string;
  ownerId?: string;
  isCloud?: boolean;
};

const GUILD_STORAGE_KEY = "shinobi-local-guilds-v1";
const MY_GUILD_STORAGE_KEY = "shinobi-local-my-guild-v1";

const DEFAULT_GUILDS: LocalGuild[] = [
  {
    id: "guild-konoha",
    name: "Garde du Torii",
    motto: "La volonté du feu éclaire les chroniques.",
    emblem: "flame",
  },
  {
    id: "guild-azur",
    name: "Lames d'Azur",
    motto: "Frapper avant l'écho de la lame.",
    emblem: "leaf",
  },
  {
    id: "guild-lune",
    name: "Veilleurs Lunaires",
    motto: "Sous la pleine lune, nul sceau ne cède.",
    emblem: "moon",
  },
];

const emblems = { leaf: Leaf, flame: Flame, moon: Moon };
const titles = [
  "Genin prometteur",
  "Maître du chakra",
  "Héros du village",
  "Ombre légendaire",
] as const;

const THEME_OPTIONS = [
  { id: "gold", label: "Or Impérial", swatch: "linear-gradient(135deg,#e5b557,#9a6f1d)" },
  { id: "azure", label: "Chakra Azur", swatch: "linear-gradient(135deg,#45b7f7,#1b5f9e)" },
  { id: "crimson", label: "Feu Vermillon", swatch: "linear-gradient(135deg,#ee5c4b,#992622)" },
  { id: "jade", label: "Jade Nocturne", swatch: "linear-gradient(135deg,#47d19f,#1d7556)" },
] as const;

export type AppThemeId = (typeof THEME_OPTIONS)[number]["id"];

export function NinjaHub({
  state,
  act,
  busy,
  notify,
  onImportSave,
  onOpenAuth,
  onSyncNow,
  syncStatus,
  onSound,
  themeId = "gold",
  onThemeChange,
  fxEnabled = true,
  onToggleFx,
  chakraFxMode = "sparks",
  onChangeChakraFxMode,
  seasonAtmosphere = "auto",
  onChangeSeasonAtmosphere,
  soundEnabled = true,
  onToggleSound,
  largeText = false,
  onToggleLargeText,
  highContrast = false,
  onToggleHighContrast,
  onReplayIntro,
  cosmetics,
  onChangeCosmetics,
  honorTitleLabel,
  honorTitleId,
  onEquipHonorTitle,
  honorTitleCtx,
  requestedSection,
}: GamePanelProps & {
  userId?: string | null;
  onImportSave?: (save: GameSave) => void;
  onOpenAuth?: () => void;
  onSyncNow?: () => void;
  syncStatus?: string;
  onSound?: (kind: SoundKind) => void;
  themeId?: AppThemeId;
  onThemeChange?: (next: AppThemeId) => void;
  fxEnabled?: boolean;
  onToggleFx?: () => void;
  chakraFxMode?: ChakraFxMode;
  onChangeChakraFxMode?: (mode: ChakraFxMode) => void;
  seasonAtmosphere?: SeasonAtmosphereId;
  onChangeSeasonAtmosphere?: (next: SeasonAtmosphereId) => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  largeText?: boolean;
  onToggleLargeText?: () => void;
  highContrast?: boolean;
  onToggleHighContrast?: () => void;
  onReplayIntro?: () => void;
  cosmetics?: ClanCosmetics;
  onChangeCosmetics?: (next: ClanCosmetics) => void;
  honorTitleLabel?: string;
  honorTitleId?: string;
  onEquipHonorTitle?: (id: string) => void;
  honorTitleCtx?: HonorTitleCtx;
  requestedSection?: {
    section: "profile" | "gallery" | "games" | "guild" | "ranking" | "arena" | "hunt" | "map";
    nonce: number;
  } | null;
}) {
  const { user, providerLabels } = useAuth();
  const [codenameDraft, setCodenameDraft] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const commitCodename = () => {
    const name = codenameDraft?.trim();
    setCodenameDraft(null);
    if (name && name !== state.profile.codename) {
      void act({ type: "profile", profile: { codename: name } });
    }
  };

  const [section, setSection] = useState<"profile" | "gallery" | "games" | "guild" | "ranking" | "arena" | "hunt" | "map">("profile");

  useEffect(() => {
    if (requestedSection) {
      setSection(requestedSection.section);
    }
  }, [requestedSection?.nonce, requestedSection?.section]);
  const [guilds, setGuilds] = useState<LocalGuild[]>(() => {
    try {
      const raw = localStorage.getItem(GUILD_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as LocalGuild[]) : DEFAULT_GUILDS;
    } catch {
      return DEFAULT_GUILDS;
    }
  });
  const [cloudGuilds, setCloudGuilds] = useState<CloudGuild[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [guildId, setGuildId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(MY_GUILD_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [guildName, setGuildName] = useState("");
  const [reflex, setReflex] = useState<"idle" | "waiting" | "ready">("idle");
  const [seal, setSeal] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(GUILD_STORAGE_KEY, JSON.stringify(guilds));
    } catch {
      // Optional
    }
  }, [guilds]);

  useEffect(() => {
    try {
      if (guildId) localStorage.setItem(MY_GUILD_STORAGE_KEY, guildId);
      else localStorage.removeItem(MY_GUILD_STORAGE_KEY);
    } catch {
      // Optional
    }
  }, [guildId]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  useEffect(() => {
    if (section !== "guild" || !user) return;
    let cancelled = false;
    loadCloudGuilds()
      .then((list) => {
        if (!cancelled) setCloudGuilds(list);
      })
      .catch(() => {
        // Keep local guilds silently if cloud list fails
      });
    return () => {
      cancelled = true;
    };
  }, [section, user]);

  useEffect(() => {
    if (section !== "ranking" || !user) return;
    let cancelled = false;
    setRankingLoading(true);
    loadLeaderboard()
      .then((rows) => {
        if (!cancelled) setLeaderboard(rows);
      })
      .catch(() => {
        if (!cancelled) setLeaderboard([]);
      })
      .finally(() => {
        if (!cancelled) setRankingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [section, user]);

  async function refreshLeaderboard() {
    if (!user) return;
    setRankingLoading(true);
    try {
      setLeaderboard(await loadLeaderboard());
    } catch {
      notify("Impossible de charger le classement cloud.");
    } finally {
      setRankingLoading(false);
    }
  }

  async function createGuild() {
    if (guildName.trim().length < 3) {
      notify("Choisissez un nom de guilde de 3 lettres minimum.");
      return;
    }
    if (guildId) {
      notify("Vous faites déjà partie d’une guilde.");
      return;
    }
    if (user && user.emailVerified) {
      try {
        const created = await createCloudGuild(
          user,
          guildName.trim(),
          "Chroniques partagées sur le cloud.",
          state.profile.emblem
        );
        setCloudGuilds((prev) => [created, ...prev]);
        setGuildId(created.id);
        setGuildName("");
        setConfirmLeave(false);
        onSound?.("upgrade");
        notify("Votre guilde cloud est créée et visible par la communauté !");
        return;
      } catch {
        notify("Impossible de créer la guilde cloud, création locale effectuée.");
      }
    }
    const newGuild: LocalGuild = {
      id: `guild-${Date.now()}`,
      name: guildName.trim(),
      motto: "Chroniques forgées sur cet appareil.",
      emblem: state.profile.emblem,
    };
    setGuilds((prev) => [newGuild, ...prev]);
    setGuildId(newGuild.id);
    setGuildName("");
    setConfirmLeave(false);
    onSound?.("upgrade");
    notify("Votre guilde est née !");
  }

  async function removeCloudGuild(id: string) {
    try {
      await deleteCloudGuild(id);
      setCloudGuilds((prev) => prev.filter((g) => g.id !== id));
      if (guildId === id) setGuildId(null);
      notify("Guilde cloud supprimée.");
    } catch {
      notify("Impossible de supprimer cette guilde.");
    }
  }

  function join(id: string) {
    if (guildId === id) return;
    setGuildId(id);
    setConfirmLeave(false);
    onSound?.("ui");
    notify(guildId ? "Vous avez changé de guilde !" : "Bienvenue dans votre nouvelle guilde !");
  }

  function leaveGuild() {
    if (!guildId) return;
    setGuildId(null);
    setConfirmLeave(false);
    onSound?.("ui");
    notify("Vous avez quitté votre guilde. Votre niveau et vos avantages d’ordre sont conservés.");
  }

  function handleExportSave() {
    try {
      const json = exportSaveJson(state, Date.now());
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shinobi-save-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onSound?.("ui");
      notify("Sauvegarde exportée au format JSON.");
    } catch {
      notify("Impossible d’exporter la sauvegarde sur cet appareil.");
    }
  }

  function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = importSaveJson(text);
      if (!parsed) {
        notify("Fichier de sauvegarde invalide ou corrompu.");
        onSound?.("hurt");
        return;
      }
      onImportSave?.(parsed);
      onSound?.("victory");
      notify("Sauvegarde importée avec succès !");
    };
    reader.onerror = () => {
      notify("Lecture du fichier impossible.");
    };
    reader.readAsText(file);
  }

  async function contribute() {
    if (!guildId || state.gold < 500) {
      notify("Il faut 500 ryō et une guilde pour contribuer.");
      return;
    }
    const result = await act({ type: "guild-contribute" });
    if (result?.message) {
      notify(result.message);
      if (result.message.includes("enregistrée") || result.message.includes("niveau")) {
        onSound?.("upgrade");
      }
    }
  }

  async function raidBoss() {
    if (busy) return;
    const result = await act({ type: "guild-boss" });
    if (result?.message) {
      notify(result.message);
      onSound?.(result.message.includes("vaincu") ? "victory" : "hurt");
    } else {
      notify("Action non confirmée.");
    }
  }

  async function claimWeekly(wins: number) {
    if (busy) return;
    const result = await act({ type: "guild-weekly-claim", wins });
    if (result?.message) {
      notify(result.message);
      onSound?.("victory");
    } else {
      notify("Action non confirmée.");
    }
  }

  async function hitReflex() {
    if (busy) return;
    if (reflex === "idle") {
      const result = await act({ type: "reflex-start" });
      if (!result || result.runtime.reflexAt === null) return;
      setReflex("waiting");
      timer.current = setTimeout(
        () => setReflex("ready"),
        Math.max(0, result.runtime.reflexAt - result.serverNow)
      );
    } else {
      if (timer.current) clearTimeout(timer.current);
      const result = await act({ type: "reflex-hit" });
      setReflex("idle");
      notify(result?.message ?? "Action non confirmée.");
    }
  }

  async function sealTap() {
    const result = await act({ type: "seal" });
    if (!result) return;
    setSeal(result.runtime.seal);
    if (result.message) notify(result.message);
  }

  const Emblem = emblems[state.profile.emblem];
  const allGuilds: LocalGuild[] = [
    ...cloudGuilds.map((g) => ({
      id: g.id,
      name: g.name,
      motto: g.motto,
      emblem: g.emblem,
      ownerId: g.ownerId,
      isCloud: true,
    })),
    ...guilds,
  ];
  const currentGuild = allGuilds.find((g) => g.id === guildId) ?? null;
  const gXp = state.guild?.xp ?? 0;
  const gLevel = guildLevel(gXp);
  const gFloor = (gLevel - 1) ** 2 * 100;
  const gNext = guildNextLevelXp(gLevel);
  const todayKey = new Date().toISOString().slice(0, 10);
  const contributedToday = state.guild?.lastContributionKey === todayKey;
  const bossDoneToday = state.guildBossKey === todayKey;
  const thisWeek = isoWeekKey(Date.now());
  const weeklyWins = state.guild?.weekKey === thisWeek ? (state.guild?.weeklyBossWins ?? 0) : 0;
  const weeklyClaims = state.guild?.weekKey === thisWeek ? (state.guild?.weeklyClaims ?? []) : [];

  return (
    <section className={`hub-view accent-${state.profile.accent}`}>
      <div className="hub-tabs">
        <Button
          variant={section === "profile" ? "default" : "ghost"}
          onClick={() => setSection("profile")}
        >
          <Shield />
          Mon shinobi
        </Button>
        <Button
          variant={section === "gallery" ? "default" : "ghost"}
          onClick={() => setSection("gallery")}
        >
          <Palette />
          Portraits & Sceaux
        </Button>
        <Button
          variant={section === "games" ? "default" : "ghost"}
          onClick={() => setSection("games")}
        >
          <Gamepad2 />
          Mini-jeux
        </Button>
        <Button
          variant={section === "guild" ? "default" : "ghost"}
          onClick={() => setSection("guild")}
        >
          <Users />
          Guilde
        </Button>
        <Button
          variant={section === "ranking" ? "default" : "ghost"}
          onClick={() => setSection("ranking")}
        >
          <Trophy />
          Classement
        </Button>
        <Button
          variant={section === "arena" ? "default" : "ghost"}
          onClick={() => setSection("arena")}
        >
          <Swords />
          Arène PvP
        </Button>
        <Button
          variant={section === "hunt" ? "default" : "ghost"}
          onClick={() => setSection("hunt")}
        >
          <Target />
          Chasse
        </Button>
        <Button
          variant={section === "map" ? "default" : "ghost"}
          onClick={() => setSection("map")}
        >
          <Map />
          Carte
        </Button>
      </div>

      {section === "profile" && (
        <div className="hub-grid">
          <div className="identity-banner">
            <div className="profile-emblem">
              <Emblem />
            </div>
            <div>
              <span className="eyebrow">Carte de shinobi</span>
              <h2>{state.profile.codename}</h2>
              <p>{honorTitleLabel || state.profile.title}</p>
            </div>
            <strong>{state.wins} victoires</strong>
          </div>

          <div className="customizer">
            <label htmlFor="codename">Nom de shinobi</label>
            <Input
              id="codename"
              maxLength={24}
              value={codenameDraft ?? state.profile.codename}
              onFocus={() => setCodenameDraft(state.profile.codename)}
              onChange={(e) => setCodenameDraft(e.target.value)}
              onBlur={commitCodename}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
            />
            <span>Votre titre</span>
            <div className="choice-row">
              {titles.map((title) => (
                <Button
                  key={title}
                  variant={state.profile.title === title ? "default" : "outline"}
                  onClick={() =>
                    void act({ type: "profile", profile: { title } })
                  }
                >
                  {title}
                </Button>
              ))}
            </div>
            <span>Emblème</span>
            <div className="icon-choices">
              {(Object.keys(emblems) as Array<keyof typeof emblems>).map((key) => {
                const Icon = emblems[key];
                return (
                  <Button
                    key={key}
                    size="icon"
                    variant={state.profile.emblem === key ? "default" : "outline"}
                    aria-label={`Emblème ${key}`}
                    onClick={() =>
                      void act({ type: "profile", profile: { emblem: key } })
                    }
                  >
                    <Icon />
                  </Button>
                );
              })}
            </div>
            <span>Couleur de chakra</span>
            <div className="swatches">
              {(["gold", "cyan", "green"] as const).map((color) => (
                <Button
                  key={color}
                  variant="ghost"
                  aria-label={`Chakra ${color}`}
                  className={`swatch swatch-${color}`}
                  data-active={state.profile.accent === color}
                  onClick={() =>
                    void act({ type: "profile", profile: { accent: color } })
                  }
                />
              ))}
            </div>
          </div>

          {honorTitleCtx && honorTitleId && onEquipHonorTitle && (
            <HonorTitlesPanel
              ctx={honorTitleCtx}
              equippedId={honorTitleId}
              onEquip={onEquipHonorTitle}
              onSound={(kind) => onSound?.(kind)}
              compact
            />
          )}

          <div className="customizer">
            <span>Trophées de progression</span>
            <div className="stat-row">
              <span>Rang</span>
              <strong>{rankName(playerLevel(state.rpg.xp))}</strong>
            </div>
            <div className="stat-row">
              <span>Exploits réclamés</span>
              <strong>
                {state.achievements?.length ?? 0}/{ACHIEVEMENTS.length}
              </strong>
            </div>
            <div className="stat-row">
              <span>Route du shinobi</span>
              <strong>
                {state.campaign?.progress ?? 0}/{CAMPAIGN.length}
              </strong>
            </div>
            <div className="stat-row">
              <span>Collection</span>
              <strong>
                {state.ninjas.length}/{ninjaCatalog.length}
              </strong>
            </div>
            <div className="stat-row">
              <span>Paliers d’éveil</span>
              <strong>{state.ninjas.reduce((sum, n) => sum + (n.grade ?? 0), 0)}</strong>
            </div>
            <div className="stat-row">
              <span>Boss de guilde</span>
              <strong>Niveau {state.guildBosses ?? 0}</strong>
            </div>

            <div className="save-backup-box">
              <span className="eyebrow">Compte & sauvegarde cloud</span>
              <p>
                {user
                  ? `Connecté (${providerLabels.join(", ") || "compte"}) · ${syncStatus ?? "Sauvegarde cloud prête"}`
                  : "Connectez-vous via Google, Apple ID, GitHub, Microsoft ou e-mail pour synchroniser votre progression."}
              </p>
              <div className="save-backup-actions">
                <Button size="sm" variant={user ? "secondary" : "default"} onClick={onOpenAuth}>
                  <Cloud />
                  {user ? "Gérer mon compte" : "Se connecter"}
                </Button>
                {user && user.emailVerified && onSyncNow && (
                  <Button size="sm" variant="outline" onClick={onSyncNow}>
                    <RefreshCw />
                    Synchroniser
                  </Button>
                )}
              </div>
            </div>

            <div className="save-backup-box">
              <span className="eyebrow">Sauvegarde locale (.json)</span>
              <p>Exportez ou restaurez votre progression sur cet appareil.</p>
              <div className="save-backup-actions">
                <Button size="sm" variant="secondary" onClick={handleExportSave}>
                  <Download />Exporter
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!onImportSave}
                >
                  <Upload />Importer
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </div>
            </div>
          </div>

          {/* Theme Customization & Tools */}
          <div className="customizer hub-full-card">
            <div className="hub-tools-grid">
              <div>
                <span className="eyebrow flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" />
                  Thème visuel du jeu
                </span>
                <p className="text-xs text-muted-foreground mt-1 mb-3">
                  Transformez instantanément l’atmosphère lumineuse de l’interface.
                </p>
                <div className="theme-grid" role="radiogroup" aria-label="Thème visuel">
                  {THEME_OPTIONS.map((t) => {
                    const active = themeId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`theme-chip ${active ? "active" : ""}`}
                        onClick={() => {
                          onThemeChange?.(t.id);
                          onSound?.("ui");
                        }}
                      >
                        <span className="theme-dot" style={{ background: t.swatch }} />
                        <span>{t.label}</span>
                        {active ? <Check className="w-3.5 h-3.5 ml-auto text-primary" /> : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="eyebrow">Outils & préférences</span>
                <p className="text-xs text-muted-foreground mt-1 mb-3">
                  Ajustez les animations, l’audio et les raccourcis visuels.
                </p>
                <div className="prefs-grid">
                  <Button
                    size="sm"
                    variant={fxEnabled ? "secondary" : "outline"}
                    onClick={() => {
                      onToggleFx?.();
                      onSound?.("ui");
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Animations : {fxEnabled ? "Enrichies" : "Calmes"}
                  </Button>
                  <Button
                    size="sm"
                    variant={soundEnabled ? "secondary" : "outline"}
                    onClick={() => onToggleSound?.()}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    Audio : {soundEnabled ? "Actif" : "Muet"}
                  </Button>
                  {onToggleLargeText && (
                    <Button
                      size="sm"
                      variant={largeText ? "secondary" : "outline"}
                      aria-pressed={largeText}
                      onClick={() => onToggleLargeText()}
                    >
                      <Type className="w-3.5 h-3.5" />
                      Texte : {largeText ? "Agrandi" : "Standard"}
                    </Button>
                  )}
                  {onToggleHighContrast && (
                    <Button
                      size="sm"
                      variant={highContrast ? "secondary" : "outline"}
                      aria-pressed={highContrast}
                      onClick={() => onToggleHighContrast()}
                    >
                      <Contrast className="w-3.5 h-3.5" />
                      Contraste : {highContrast ? "Renforcé" : "Standard"}
                    </Button>
                  )}
                  {onReplayIntro && (
                    <Button size="sm" variant="outline" onClick={onReplayIntro}>
                      <Play className="w-3.5 h-3.5" />
                      Rejouer l’introduction
                    </Button>
                  )}
                  {onChangeChakraFxMode && (
                    <div className="chakra-fx-picker" role="radiogroup" aria-label="Particules de chakra au clic">
                      <small>Particules de combat</small>
                      <div className="chakra-fx-row">
                        {(["off", "sparks", "storm"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            role="radio"
                            aria-checked={chakraFxMode === m}
                            className={`chakra-fx-opt ${chakraFxMode === m ? "active" : ""}`}
                            onClick={() => {
                              onChangeChakraFxMode(m);
                              onSound?.("ui");
                            }}
                          >
                            {CHAKRA_FX_META[m].shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {onChangeSeasonAtmosphere && (
                    <div className="season-fx-picker" role="radiogroup" aria-label="Ambiance saisonnière">
                      <small>Ambiance saisonnière</small>
                      <div className="season-fx-row">
                        {SEASON_ATMOSPHERE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={seasonAtmosphere === opt.id}
                            className={`season-fx-opt ${seasonAtmosphere === opt.id ? "active" : ""}`}
                            onClick={() => {
                              onChangeSeasonAtmosphere(opt.id);
                              onSound?.("ui");
                            }}
                          >
                            <span aria-hidden="true">{opt.kanji}</span>
                            <em>{opt.label}</em>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <span className="eyebrow">Bonus actifs cumulés</span>
                <div className="bonus-recap mt-2">
                  <div>
                    <small>Guilde</small>
                    <strong>+{Math.round(guildPowerBonus(gXp) * 100)}% puiss.</strong>
                  </div>
                  <div>
                    <small>Dojo (Niv. {state.rpg.buildings.dojo ?? 1})</small>
                    <strong>−{Math.min(25, (state.rpg.buildings.dojo ?? 1) * 5)} s entr.</strong>
                  </div>
                  <div>
                    <small>Bibliothèque</small>
                    <strong>+{((state.rpg.buildings.bibliotheque ?? 1) - 1) * 10}% XP</strong>
                  </div>
                  <div>
                    <small>Grenier (ryō)</small>
                    <strong>+{((state.rpg.buildings.grenier ?? 1) - 1) * 25}% idle</strong>
                  </div>
                  <div>
                    <small>Tour & Sanctuaire</small>
                    <strong>
                      Niv. {state.rpg.buildings.tower ?? 1} · +{((state.rpg.buildings.sanctuaire ?? 1) - 1) * 20}% chakra
                    </strong>
                  </div>
                  <div>
                    <small>Parchemins rares</small>
                    <strong>{state.items?.rareScroll ?? 0}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {section === "gallery" && cosmetics && onChangeCosmetics && (
        <PortraitGalleryPanel
          ownedNinjas={state.ninjas}
          cosmetics={cosmetics}
          onChange={(next) => {
            onChangeCosmetics(next);
            onSound?.("ui");
          }}
        />
      )}

      {section === "games" && (
        <div className="minigame-grid">
          <article className="minigame-card">
            <Target />
            <span className="eyebrow">Entraînement éclair</span>
            <h2>Réflexe du shinobi</h2>
            <p>Frappez uniquement lorsque le sceau s’illumine.</p>
            <Button
              className={`reflex-target ${reflex}`}
              disabled={busy}
              onClick={hitReflex}
            >
              {reflex === "idle"
                ? "Commencer"
                : reflex === "waiting"
                  ? "Patience…"
                  : "FRAPPE !"}
            </Button>
            <small>
              Record : {state.minigames.reflexBest ? `${state.minigames.reflexBest} ms` : "—"}
            </small>
          </article>

          <article className="minigame-card">
            <ScrollText />
            <span className="eyebrow">Maîtrise du chakra</span>
            <h2>Sceau du parchemin</h2>
            <p>Enchaînez huit signes pour sceller le parchemin.</p>
            <div className="seal-track">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className={i < seal ? "done" : ""} />
              ))}
            </div>
            <Button variant="secondary" disabled={busy} onClick={sealTap}>
              <Sparkles />
              Composer le signe
            </Button>
            <small>Parchemins : {state.minigames.scrollScore}</small>
          </article>
        </div>
      )}

      {section === "guild" && (
        <div className="guild-layout">
          <div className="panel-art-banner is-guild">
            <img src={guildHallBanner} alt="Sanctuaire de l’Ordre" loading="eager" />
            <div className="panel-art-veil" aria-hidden="true" />
            <div className="panel-art-caption">
              <span className="eyebrow">
                {currentGuild ? `${currentGuild.name} · Niv. ${gLevel}` : "Sanctuaire des Ordres"}
              </span>
              <strong>
                {currentGuild
                  ? `+${Math.round(guildPowerBonus(gXp) * 100)} % puiss. · +${Math.round(guildIdleBonus(gXp) * 100)} % idle`
                  : "Rejoignez un ordre pour vos raids"}
              </strong>
            </div>
          </div>

          <div className="guild-goals-strip" aria-label="Objectifs collectifs hebdomadaires">
            <article className="guild-goal-card">
              <small>Dons</small>
              <strong>{contributedToday ? "1/1" : "0/1"}</strong>
              <Progress value={contributedToday ? 100 : 0} />
            </article>
            <article className="guild-goal-card">
              <small>Boss du jour</small>
              <strong>{bossDoneToday ? "1/1" : "0/1"}</strong>
              <Progress value={bossDoneToday ? 100 : 0} />
            </article>
            <article className="guild-goal-card">
              <small>Raid hebdo</small>
              <strong>{weeklyWins}/{WEEKLY_RAID_MILESTONES[WEEKLY_RAID_MILESTONES.length - 1]?.wins ?? 7}</strong>
              <Progress
                value={Math.min(
                  100,
                  (weeklyWins / Math.max(1, WEEKLY_RAID_MILESTONES[WEEKLY_RAID_MILESTONES.length - 1]?.wins ?? 7)) * 100
                )}
              />
            </article>
            <article className="guild-goal-card">
              <small>Palier d’ordre</small>
              <strong>Niv. {gLevel}</strong>
              <Progress value={gLevel >= 10 ? 100 : ((gXp - gFloor) / Math.max(1, gNext - gFloor)) * 100} />
            </article>
          </div>

          <div className="guild-perks-card">
            <div className="guild-perks-top">
              <div>
                <span className="eyebrow">
                  {currentGuild ? currentGuild.name : "Aucun ordre"}
                </span>
                <h2>
                  Ordre · Niv. {gLevel}
                  {gLevel >= 10 ? " (MAX)" : ""}
                </h2>
              </div>
              {currentGuild && !confirmLeave && (
                <Button size="sm" variant="outline" onClick={() => setConfirmLeave(true)}>
                  <LogOut />Quitter
                </Button>
              )}
              {currentGuild && confirmLeave && (
                <div className="guild-confirm-leave">
                  <Button size="sm" variant="destructive" onClick={leaveGuild}>
                    Confirmer
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmLeave(false)}>
                    Annuler
                  </Button>
                </div>
              )}
            </div>
            <Progress value={gLevel >= 10 ? 100 : ((gXp - gFloor) / Math.max(1, gNext - gFloor)) * 100} />
            <div className="guild-perks-stats">
              <span>+{Math.round(guildPowerBonus(gXp) * 100)} % puiss.</span>
              <span>+{Math.round(guildIdleBonus(gXp) * 100)} % idle</span>
              <span>{gXp.toLocaleString("fr-FR")} / {gNext.toLocaleString("fr-FR")} XP</span>
            </div>
          </div>

          <div className="guild-quest">
            <span className="eyebrow">Quête du jour</span>
            <h2>Reconstruire le dojo</h2>
            <p>500 ryō → +25 gemmes · +50 XP ordre · +40 XP héros</p>
            <Button
              disabled={busy || !guildId || state.gold < 500 || contributedToday}
              onClick={contribute}
            >
              <Check />
              {contributedToday ? "Fait" : "Contribuer (500 ryō)"}
            </Button>
          </div>

          {guildId && (
            <div className="guild-quest">
              <span className="eyebrow">Raid · S{thisWeek}</span>
              <h2>Boss de guilde</h2>
              <p>
                Niv. {(state.guildBosses ?? 0) + 1} · Puiss.{" "}
                {guildBossPower((state.guildBosses ?? 0) + 1).toLocaleString("fr-FR")} · +35 XP ordre
              </p>
              <Button variant="secondary" disabled={busy || bossDoneToday} onClick={raidBoss}>
                <Swords />
                {bossDoneToday ? "Vaincu" : "Combattre"}
              </Button>
            </div>
          )}

          <div className="guild-weekly-card">
            <div className="section-heading mt-0">
              <h2><Trophy size={16} className="inline mr-2 text-primary" />Jalons hebdomadaires du raid</h2>
              <span>{weeklyWins} victoire(s) cette semaine</span>
            </div>
            <div className="guild-weekly-grid">
              {WEEKLY_RAID_MILESTONES.map((m) => {
                const reached = weeklyWins >= m.wins;
                const claimed = weeklyClaims.includes(m.wins);
                return (
                  <article key={m.wins} className={`guild-milestone ${claimed ? "claimed" : ""}`}>
                    <div>
                      <strong>{m.label}</strong>
                      <small>
                        {m.wins} victoire{m.wins > 1 ? "s" : ""} · +{m.gems} gemmes · +{m.medals} médailles
                      </small>
                    </div>
                    <Button
                      size="sm"
                      variant={claimed ? "secondary" : reached ? "default" : "outline"}
                      disabled={busy || !reached || claimed}
                      onClick={() => void claimWeekly(m.wins)}
                    >
                      {claimed ? <Check /> : null}
                      {claimed ? "Réclamé" : reached ? "Réclamer" : `${weeklyWins}/${m.wins}`}
                    </Button>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="guild-create">
            <Input
              placeholder="Nom de votre guilde"
              value={guildName}
              onChange={(e) => setGuildName(e.target.value)}
            />
            <Button onClick={createGuild} disabled={Boolean(guildId)}>
              Créer
            </Button>
          </div>
          <div className="guild-list">
            {allGuilds.map((guild) => {
              const Icon = emblems[guild.emblem as keyof typeof emblems] ?? Leaf;
              const isCurrent = guild.id === guildId;
              const isOwner = Boolean(user && guild.isCloud && guild.ownerId === user.uid);
              return (
                <article key={guild.id} className={isCurrent ? "joined" : ""}>
                  <Icon />
                  <div>
                    <h3>
                      {guild.name}
                      {guild.isCloud ? <small className="cloud-chip">Cloud</small> : null}
                    </h3>
                    <p>{guild.motto}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isOwner && (
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Supprimer ${guild.name}`}
                        onClick={() => void removeCloudGuild(guild.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant={isCurrent ? "secondary" : "outline"}
                      disabled={isCurrent}
                      onClick={() => join(guild.id)}
                    >
                      {isCurrent ? "Votre guilde" : guildId ? "Changer" : "Rejoindre"}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {section === "ranking" && (
        <div className="leaderboard-panel">
          <div className="section-heading mt-0">
            <h2>
              <Trophy size={16} className="inline mr-2 text-primary" />
              Classement cloud
            </h2>
            {user && (
              <Button size="sm" variant="outline" onClick={() => void refreshLeaderboard()} disabled={rankingLoading}>
                <RefreshCw className={rankingLoading ? "animate-spin" : ""} />
                Actualiser
              </Button>
            )}
          </div>
          {!user ? (
            <div className="leaderboard-empty">
              <Cloud className="w-8 h-8 text-primary" />
              <h3>Rejoignez le podium</h3>
              <p>Connectez-vous pour synchroniser votre puissance en temps réel.</p>
              <Button onClick={onOpenAuth}>Se connecter</Button>
            </div>
          ) : rankingLoading ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              Chargement…
            </p>
          ) : leaderboard.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              Aucun classement disponible.
            </p>
          ) : (
            <>
              <div className="lb-podium" aria-label="Podium Top 3">
                {[1, 0, 2].map((pos) => {
                  const row = leaderboard[pos];
                  if (!row) return null;
                  const Icon = emblems[row.emblem] ?? Leaf;
                  const isMe = row.uid === user.uid;
                  const rankNum = pos + 1;
                  return (
                    <article
                      key={row.uid}
                      className={`lb-podium-slot rank-${rankNum} ${isMe ? "is-me" : ""}`}
                    >
                      <div className="lb-podium-crown" aria-hidden="true">
                        {rankNum === 1 ? <Crown size={18} /> : <Trophy size={14} />}
                      </div>
                      <span className="lb-podium-rank">#{rankNum}</span>
                      <div className="lb-podium-crest">
                        <Icon size={rankNum === 1 ? 22 : 18} />
                      </div>
                      <strong className="lb-podium-name">
                        {row.codename}
                        {isMe ? <em className="lb-me-tag">Vous</em> : null}
                      </strong>
                      <small className="lb-podium-title">{row.title}</small>
                      <div className="lb-podium-power">{row.power.toLocaleString("fr-FR")}</div>
                      <div className="lb-podium-pedestal" aria-hidden="true">
                        <span>Niv. {row.level} · Ét. {row.stage}</span>
                      </div>
                    </article>
                  );
                })}
              </div>

              {leaderboard.length > 3 && (
                <div className="leaderboard-list">
                  {leaderboard.slice(3).map((row, idx) => {
                    const Icon = emblems[row.emblem] ?? Leaf;
                    const isMe = row.uid === user.uid;
                    return (
                      <article key={row.uid} className={`leaderboard-row ${isMe ? "is-me" : ""}`}>
                        <span className="lb-rank">#{idx + 4}</span>
                        <Icon className="lb-emblem" />
                        <div className="lb-main">
                          <strong>
                            {row.codename}
                            {isMe ? <em className="lb-me-tag">Vous</em> : null}
                          </strong>
                          <small>
                            {row.title} · Niv. {row.level} · Ét. {row.stage}
                          </small>
                        </div>
                        <div className="lb-score">
                          <strong>{row.power.toLocaleString("fr-FR")}</strong>
                          <small>{row.wins} vict.</small>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {section === "arena" && (
        <PvpArenaPanel
          state={state}
          act={act}
          busy={busy}
          notify={notify}
          userId={user?.uid ?? null}
          {...(onSound ? { onSound } : {})}
        />
      )}

      {section === "map" && <WorldMap state={state} />}

      {section === "hunt" && (
        <div className="hub-grid">
          <div className="customizer">
            <span className="eyebrow">Ordre de la chasse</span>
            <h2>Esprits sauvages</h2>
            <p>Scellez chaque esprit pour affaiblir toutes les proies suivantes de 6 %.</p>
            {SPIRITS.map((s) => {
              const sealed = (state.hunts?.spirits ?? []).includes(s.id);
              return (
                <div className="stat-row" key={s.id}>
                  <span>
                    {s.kanji} {s.name} · Puissance {s.power.toLocaleString("fr-FR")}
                  </span>
                  {sealed ? (
                    <strong>Scellé</strong>
                  ) : (
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        void act({ type: "hunt-spirit", id: s.id }).then((r) =>
                          notify(r?.message ?? "Action non confirmée.")
                        )
                      }
                    >
                      Sceller
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="customizer">
            <span className="eyebrow">Ordre de la chasse</span>
            <h2>Réprouvés</h2>
            <p>Chaque capture fait hériter la pupille héréditaire du déserteur à votre ordre.</p>
            {ROGUES.map((r) => {
              const captured = (state.hunts?.rogues ?? []).includes(r.id);
              return (
                <div className="stat-row" key={r.id}>
                  <span>
                    {r.name} · {r.pupil}
                  </span>
                  {captured ? (
                    <strong>Capturé</strong>
                  ) : (
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        void act({ type: "hunt-rogue", id: r.id }).then((x) =>
                          notify(x?.message ?? "Action non confirmée.")
                        )
                      }
                    >
                      Capturer
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}