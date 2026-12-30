# Shinobi · Idle Chronicles

RPG idle tactique shinobi développé avec **React 19**, **Vite**, **Tailwind CSS v4**, **TypeScript** et **Firebase** (Auth + Firestore).

## Fonctionnalités principales

- **Aventure & combats tactiques** : 30 étapes, faiblesses élémentaires, auto-jutsu intelligent, coups critiques enrichis et changements rapides de formation (`Farm`, `Boss`, `Tour`).
- **Introduction cinématique** : logo animé chorégraphié, 3 bandes sonores rythmées synthétisées en Web Audio et effets sonores synchronisés.
- **Collection & progression** : 12 shinobis avec portraits, raretés (`SR` / `SSR` / `UR`), transcendance (`Ⅰ–Ⅴ`), arbres de talents, liens de duos, passif de capitaine unique et comparateur côte à côte.
- **Systèmes avancés** : Forge & fusion d’équipement (+1 à +5 avec bonus de set), arbre de maîtrise élémentaire global du clan, marchand itinérant quotidien, passe de saison à 10 paliers, mode Survie infini, Tour des Ombres, raid hebdomadaire, expéditions, chroniques narratives et prestige.
- **Invocations & confort** : 3 sanctuaires (`×1` / `×10`) avec historique compact des derniers tirages, barre de récompenses prêtes en un clic, rapport de retour hors-ligne animé, simulateur de gains/heure, sous-onglets `Missions` (`Quotidien`, `Défis`, `Saison & Records`), 4 thèmes visuels et ambiances saisonnières (`Thème`, `Cerisiers`, `Lanternes`, `Neige`, `Braises`).
- **Sauvegarde hybride** : sauvegarde locale automatique + export/import `.json` + synchronisation cloud Firebase optionnelle (et classement / guildes cloud).

## Démarrage local

```bash
npm cinstall
npm run dev
```

Application disponible sur `http://localhost:3000`.

### Scripts utiles

- `npm run dev` — serveur de développement Vite (port `3000`)
- `npm run build` — build de production dans `dist/`
- `npm run preview` — aperçu local du build de production
- `npm run lint` — vérification TypeScript (`tsc --noEmit`)

## Import dans Lovable depuis GitHub

1. Synchronisez ce projet vers votre dépôt GitHub (bouton **GitHub** dans AI Studio).
2. Dans **Lovable**, importez le dépôt GitHub existant (projet **React + Vite + Tailwind + TypeScript**).
3. Aucune clé secrète serveur n’est requise pour lancer le frontend : l’application démarre immédiatement en mode invité / sauvegarde locale.
4. *(Optionnel — Firebase Auth & Cloud Sync)* : si vous utilisez la connexion utilisateur ou le classement cloud sur `https://idlechronicles.com/` (ou un domaine `*.lovable.app`), ajoutez `idlechronicles.com` (et `www.idlechronicles.com` si utilisé) dans **Firebase Console → Authentication → Settings → Authorized domains**.
5. Si vous déployez votre propre projet Firebase, remplacez `firebase-applet-config.json` par votre configuration Web Firebase et déployez `firestore.rules`.

## Domaine de production (`https://idlechronicles.com/`)

- Les balises `canonical`, OpenGraph (`og:url`, `og:image`), Twitter Card, Schema.org (`VideoGame`), `public/robots.txt` et `public/sitemap.xml` sont configurées pour **`https://idlechronicles.com/`**.
- Dans votre hébergeur (Lovable / Vercel / Cloudflare), connectez `idlechronicles.com` et redirigez `www.idlechronicles.com` vers `https://idlechronicles.com/`.

## Structure rapide

- `src/App.tsx` — shell principal, navigation et boucle de jeu
- `src/components/` — composants UI, panneaux de gameplay, intro cinématique et effets visuels
- `src/lib/` — logique métier, persistance locale, actions de jeu, audio Web Audio et sync Firebase
- `src/assets/` & `public/assets/` — illustrations et médias intégrés
- `firestore.rules` & `firebase-blueprint.json` — règles de sécurité et schéma Firestore
