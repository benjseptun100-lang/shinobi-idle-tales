# GitHub Copilot Instructions — Shinobi · Idle Chronicles

## Aperçu du projet
- **Application** : RPG idle tactique shinobi en **français** (domaine de production : `https://idlechronicles.com/`).
- **Stack** : React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), TypeScript, Firebase (Auth + Firestore optionnels avec mode invité / sauvegarde locale).
- **Scripts** :
  - `npm run dev` — serveur Vite sur le port `3000`
  - `npm run lint` — vérification TypeScript (`tsc --noEmit`)
  - `npm run build` — build de production dans `dist/`

## Conventions strictes
1. **Langue** : Tout le texte visible par l’utilisateur doit rester en **français** soigné.
2. **TypeScript** : Respecter les imports `@/...` (alias racine configuré dans `vite.config.ts` et `tsconfig.json`). Ne pas assigner `undefined` aux propriétés optionnelles (`exactOptionalPropertyTypes`).
3. **UI & Accessibilité** :
   - Ne jamais utiliser `window.alert`, `window.confirm` ou `window.open`.
   - Préserver le mode calme `[data-fx="calm"]` et `@media (prefers-reduced-motion: reduce)`.
   - Ajouter les nouveaux styles dans `src/index.css` ou avec les classes Tailwind v4 existantes (pas de fichiers CSS séparés par composant).
4. **Architecture & état** :
   - `src/App.tsx` — shell principal, navigation, boucle de combat et câblage des panneaux.
   - `src/components/` — panneaux modulaires (intro cinématique `CinematicIntro.tsx`, forge, survie, raid, passe de saison, maîtrise élémentaire, invocations, hub, etc.).
   - `src/lib/game-actions.ts` — actions et réducteurs typés avec validation `zod` (toute dépense ou gain de ressource doit passer par `act(...)`).
   - `src/lib/` — logique métier et persistance `localStorage` par fonctionnalité (ex. `elemental-mastery.ts`, `summon-history.ts`, `formations.ts`, `bonds.ts`, `season-pass.ts`, `intro-audio.ts`).
   - `src/assets/` et `public/assets/` — ne pas supprimer le plugin `copy-unbundled-src-assets` dans `vite.config.ts`.
5. **Firebase & Sécurité** :
   - Ne jamais committer de secrets serveur ou de fichiers `.env` contenant de vraies clés.
   - Si `firestore.rules` change, maintenir le principe du moindre privilège.
   - Le frontend doit fonctionner hors-ligne / en mode invité sans erreur si Firebase n’est pas connecté.

## Avant de proposer une PR
- Exécuter `npm run lint` et `npm run build` et s’assurer qu’aucune erreur TypeScript ou Vite n’est introduite.
- Limiter les changements aux fichiers nécessaires pour la tâche demandée (éviter les refactorisations globales non demandées).
