---
description: "Brand assets shipped by the Shinobi Idle Tales design system (logos, icons, illustrations, photography, fonts, videos) with exact import paths. Read before adding any logo, icon, illustration, image, video, or font to the app: use these real assets instead of placeholders, stock photos, or generated images."
---

# Shinobi Idle Tales — Assets

These files are copied into `src/design-system/{slug}/assets/` in this project — never generate, placeholder, or substitute an asset that exists here.

Raw files import directly, e.g. `import logo from "@/design-system/{slug}/assets/logos/logo.svg"`.
R2 pointer files (`.asset.json`) are imported as JSON — use the `url` property, e.g. `import hero from "@/design-system/{slug}/assets/hero.png.asset.json"` then `<img src={hero.url} />`.
The full machine-readable catalog lives in this library's `design-system.json` (`assets` array).

## Videos

- `@/design-system/{slug}/assets/shinobi-intro.mp4.asset.json` (mp4, R2 pointer)
- `@/design-system/{slug}/assets/shinobi-intro.webm.asset.json` (webm, R2 pointer)

## Images

- `@/design-system/{slug}/assets/forest-battle-refined.jpg` (jpg)
- `@/design-system/{slug}/assets/forest-battle.jpg` (jpg)
- `@/design-system/{slug}/assets/ninja-roster-refined.jpg` (jpg)
- `@/design-system/{slug}/assets/ninja-roster.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-gaara.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-hinata.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-itachi.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-kakashi.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-lee.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-naruto.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-sakura.jpg` (jpg)
- `@/design-system/{slug}/assets/portrait-sasuke.jpg` (jpg)
- `@/design-system/{slug}/assets/shinobi-intro.jpg.asset.json` (jpg, R2 pointer)
- `@/design-system/{slug}/assets/shinobi-village-map.jpg` (jpg)

