# Shinobi Idle Tales — Guidelines

## Components

The design system exports these components — import them from `@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90` and compose them before building anything from scratch:

`ActiveBonusesModal`, `AlchemyPanel`, `AmbientAtmosphere`, `ArtifactCodexPanel`, `AuthDialog`, `AuthProvider`, `BagPanel`, `BenchTrainingPanel`, `BestiaryPanel`, `BondsPanel`, `Button`, `CampaignBattle`, `ChakraParticleCanvas`, `ChapterCurtain`, `CharacterPanel`, `ChestRewardOverlay`, `CinematicIntro`, `ClanSealBadge`, `ClickImpact`, `Constants`, `DialogClose`, `DialogContent`, `DialogDescription`, `DialogFooter`, `DialogHeader`, `DialogOverlay`, `DialogPortal`, `DialogTitle`, `DialogTrigger`, `Dialog`, `DojoDuel`, `ElementalMasteryPanel`, `ErrorBoundary`, `ExpeditionsPanel`, `ExtraMinigames`, `FiveShadowsPanel`, `FloatingDamageLayer`, `ForgePanel`, `FormationsBar`, `GreenhousePanel`, `HeroRosterFilter`, `HonorTitlesPanel`, `IncomeSimulatorCard`, `Input`, `KineticTitle`, `LiveIncomeTicker`, `LoginCalendarPanel`, `MerchantPanel`, `NinjaCompareModal`, `NinjaHub`, `NinjaPortrait`, `OfflineReportModal`, `PixelShinobi`, `PortraitGalleryPanel`, `PrestigePanel`, `Progress`, `PvpArenaPanel`, `ReadyRewardsBar`, `RecordsPanel`, `RecyclerPanel`, `RhythmSealsPanel`, `RpgOverview`, `SakuraCanvas`, `ScrollFrame`, `ScrollRevealModal`, `SeasonPassPanel`, `SeasonalShopPanel`, `SecretAchievementsPanel`, `ShadowTowerPanel`, `ShinobiLogoMark`, `ShrineChakraCanvas`, `SmartUpgradeBanner`, `SoundToggle`, `StageBanner`, `StoryChroniclesPanel`, `SummonMultiReveal`, `SummonRitual`, `SummonShrines`, `SurvivalPanel`, `SynergyGuideModal`, `TalentTree`, `TooltipContent`, `TooltipProvider`, `TooltipTrigger`, `Tooltip`, `UltimateCutIn`, `VillageDoctrinesPanel`, `VillagePanel`, `WeeklyRaidPanel`, `WorldMap`

Per-component details (import stanzas, props, variants, examples) live in `.lovable/rules/libraries/{slug}/components.md` — on disk, not auto-loaded. Read that file or the component source when the name alone isn't enough.

## Theme Files

The design system's theme is delivered through the following files. The author's original source files carry the full wiring the design system needs — variable declarations, framework-specific directives, provider objects, etc. — and are the canonical import target.

- `@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90/index.css` (source — preferred import)
- `@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90/dist/tokens.css` (auto-generated flat list of CSS custom properties — a raw-values fallback only; does NOT carry framework-specific wiring that the source files above provide)

