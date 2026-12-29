# Shinobi Idle Tales — Guidelines

## Components

The design system exports these components — import them from `@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90` and compose them before building anything from scratch:

`AdminPanel`, `BagPanel`, `Button`, `CharacterPanel`, `ChatPanel`, `ClickImpact`, `Constants`, `ContactLink`, `DatabaseMonitoring`, `DialogClose`, `DialogContent`, `DialogDescription`, `DialogFooter`, `DialogHeader`, `DialogOverlay`, `DialogPortal`, `DialogTitle`, `DialogTrigger`, `Dialog`, `DojoDuel`, `ExtraMinigames`, `GameAccount`, `Input`, `LegalLinks`, `LegalPage`, `NinjaCodex`, `NinjaHub`, `NinjaPortrait`, `PixelShinobi`, `Progress`, `RpgOverview`, `SeasonalEvent`, `SoundToggle`, `SummonShrines`, `TalentTree`, `Textarea`, `TooltipContent`, `TooltipProvider`, `TooltipTrigger`, `Tooltip`, `VillagePanel`, `VillageShop`, `VipHelp`, `VipPanel`, `WorldMap`

Per-component details (import stanzas, props, variants, examples) live in `.lovable/rules/libraries/{slug}/components.md` — on disk, not auto-loaded. Read that file or the component source when the name alone isn't enough.

## Theme Files

The design system's theme is delivered through the following files. The author's original source files carry the full wiring the design system needs — variable declarations, framework-specific directives, provider objects, etc. — and are the canonical import target.

- `@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90/styles.css` (source — preferred import)
- `@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90/dist/tokens.css` (auto-generated flat list of CSS custom properties — a raw-values fallback only; does NOT carry framework-specific wiring that the source files above provide)

