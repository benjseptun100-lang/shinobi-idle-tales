# Components

Component catalog for **Shinobi Idle Tales**. Import all components from `@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90`.

### AdminPanel

```ts
import { AdminPanel } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### BagPanel

```ts
import { BagPanel } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

Présenter les objets possédés et la forge de parchemins rares. Réutiliser les coûts des règles de jeu.

**Props:**

| Prop | Type | Default |
|---|---|---|
| `items` | any | `—` |
| `chakra` | number | `—` |
| `busy` | boolean | `—` |
| `onUseItem` | function | `—` |
| `onCraft` | function | `—` |

**Examples:**

_Actions vérifiées_
```tsx
<BagPanel items={state.items} chakra={state.chakra} busy={busy} onUseItem={useItem} onCraft={craftScroll} />
```

**Avoid:**

- Ne pas attribuer des objets ou débiter des ressources dans le composant.

### Button

```ts
import { Button } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

**Props:**

| Prop | Type | Default |
|---|---|---|
| `variant` | default · destructive · outline · secondary · ghost · link | `default` |
| `size` | default · sm · lg · icon | `default` |
| `asChild` | boolean | `false` |

### CharacterPanel

```ts
import { CharacterPanel } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### ChatPanel

```ts
import { ChatPanel } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### ClickImpact

```ts
import { ClickImpact } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### Constants

```ts
import { Constants } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### ContactLink

```ts
import { ContactLink } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DatabaseMonitoring

```ts
import { DatabaseMonitoring } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### Dialog

```ts
import { Dialog } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogClose

```ts
import { DialogClose } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogContent

```ts
import { DialogContent } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogDescription

```ts
import { DialogDescription } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogFooter

```ts
import { DialogFooter } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogHeader

```ts
import { DialogHeader } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogOverlay

```ts
import { DialogOverlay } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogPortal

```ts
import { DialogPortal } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogTitle

```ts
import { DialogTitle } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DialogTrigger

```ts
import { DialogTrigger } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### DojoDuel

```ts
import { DojoDuel } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

Entraînement indépendant de la progression idle ; duel libre ou tour de cinq étages, avec Brise-garde et Concentration.

**Props:**

| Prop | Type | Default |
|---|---|---|
| `name` | string | `—` |
| `onSound` | function | `—` |
| `variant` | duel · tower | `duel` |

**Examples:**

_Duel avec sons_
```tsx
<DojoDuel name="Shinobi" onSound={sound.play} variant="duel" />
```

**Avoid:**

- Ne pas attribuer de monnaie depuis ces composants ; conserver les actions serveur sécurisées.

### ExtraMinigames

```ts
import { ExtraMinigames } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### GameAccount

```ts
import { GameAccount } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### Input

```ts
import { Input } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### LegalLinks

```ts
import { LegalLinks } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### LegalPage

```ts
import { LegalPage } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### NinjaCodex

```ts
import { NinjaCodex } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

**Props:**

| Prop | Type | Default |
|---|---|---|
| `ownedNinjas` | any | `—` |

### NinjaHub

```ts
import { NinjaHub } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### NinjaPortrait

```ts
import { NinjaPortrait } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

Portrait stable du catalogue, avec illustration vectorielle pour les légendaires.

**Props:**

| Prop | Type | Default |
|---|---|---|
| `ninja` | any | `—` |

**Examples:**

_Exemple_
```tsx
<NinjaPortrait ninja={ninja} />
```

**Avoid:**

- Ne pas attribuer de monnaie depuis ces composants ; conserver les actions serveur sécurisées.

### PixelShinobi

```ts
import { PixelShinobi } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### Progress

```ts
import { Progress } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### RpgOverview

```ts
import { RpgOverview } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### SeasonalEvent

```ts
import { SeasonalEvent } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

**Props:**

| Prop | Type | Default |
|---|---|---|
| `state` | any | `—` |

### SoundToggle

```ts
import { SoundToggle } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### SummonShrines

```ts
import { SummonShrines } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

Présente les bassins et transmet leur identifiant à une action vérifiée.

**Props:**

| Prop | Type | Default |
|---|---|---|
| `gems` | number | `—` |
| `pity` | number | `0` |
| `onSummon` | function | `—` |

**Examples:**

_Exemple_
```tsx
<SummonShrines gems={state.gems} onSummon={summon} />
```

**Avoid:**

- Ne pas attribuer de monnaie depuis ces composants ; conserver les actions serveur sécurisées.

### TalentTree

```ts
import { TalentTree } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

Afficher les talents du shinobi sélectionné et les points disponibles. Envoyer les changements via les actions vérifiées.

**Props:**

| Prop | Type | Default |
|---|---|---|
| `ninja` | any | `—` |
| `gold` | number | `—` |
| `busy` | boolean | `—` |
| `onUpgradeTalent` | function | `—` |
| `onResetTalents` | function | `—` |

**Examples:**

_Actions vérifiées_
```tsx
<TalentTree ninja={ninja} gold={state.gold} busy={busy} onUpgradeTalent={unlockTalent} onResetTalents={resetTalents} />
```

**Avoid:**

- Ne pas modifier directement les rangs ni utiliser les points d’un autre shinobi.

### Textarea

```ts
import { Textarea } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### Tooltip

```ts
import { Tooltip } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### TooltipContent

```ts
import { TooltipContent } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### TooltipProvider

```ts
import { TooltipProvider } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### TooltipTrigger

```ts
import { TooltipTrigger } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### VillagePanel

```ts
import { VillagePanel } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### VillageShop

```ts
import { VillageShop } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

**Props:**

| Prop | Type | Default |
|---|---|---|
| `gold` | number | `—` |
| `busy` | boolean | `—` |
| `act` | function | `—` |
| `notify` | function | `—` |

### VipHelp

```ts
import { VipHelp } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### VipPanel

```ts
import { VipPanel } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

### WorldMap

```ts
import { WorldMap } from "@ws-ghsolzpohzirvbvshiwn/2a13eb0a-bdd0-4c57-8184-5cfc8350dd90"
```

