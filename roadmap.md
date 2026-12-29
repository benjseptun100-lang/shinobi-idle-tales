# Shinobi - Idle Chronicles
## Reprise de l’archive : talents, sacoche et dojo
- [x] Afficher les talents dans la fiche ninja et la sacoche avec artisanat en Campagne.
- [x] Rendre Brise-garde et Concentration accessibles et brancher les sons existants.
- [x] Tester les règles ajoutées, la compatibilité des sauvegardes et les écrans sur petit format.
- [x] Préserver l’ambiance statique existante et ajouter la révélation du parchemin ; effets courts du dojo, sans média téléchargé ni animation permanente.
- Vérification : 132 tests réussis ; talents, forge, consommation et dojo vérifiés en invité à 414 px et navigation à 1280 px. Aucun paiement ni compte réel utilisé.
## MCP URL
- [x] Verify https://idlechronicles.com/mcp without changing permissions: published GET 404 / POST 406, local POST 401 (OAuth required); republish needed before checking the hosted revision again.

## Stripe switch
- [ ] Switch to built-in Stripe owner confirmed the trade-offs; waiting for disconnection of the current provider and built-in Stripe activation in Payments.

## Cinematic game advertisement
- [x] Film the approved duel/invocation storyboard — two clips inspected and joined, title and original music/effects mixed; 19.6 s at 720×1280, no detected black/frozen frames.

## Requested mobile, VIP and guild checks
- [x] Implement server-calculated connected progression and device-only guest progression, as approved; prevent arbitrary snapshot currency/guild funding.
- [x] Restrict guild roster reads to the player's own guild and verify outsider/member/anonymous access.
- [x] Recheck mobile attacks, summons, remembered mute and reduced-motion mode, including a connected player; audio scheduling/pagehide corrected, guest/mobile/desktop checks passed.
- [ ] Recheck test checkout and paid VIP benefits; actual payment, renewal and cancellation require a completed test-card checkout.
## Selected security findings
- [x] Harden role lookups with caller-bound invoker rights; own-admin and ordinary-player cross-account/anonymous checks passed, four admin tests passed, both selected role findings marked fixed.
- [x] Replace client-authoritative saved gains and guild contribution funding with verified server actions — server commit, deduplication and atomic contribution checks passed.
## Purchase and account audit
- [x] Audit catalog, authentication, account changes, checkout, entitlements, renewals and virtual-item purchases; findings in .lovable/reviews/purchase-account-audit.md.
- [x] Record the repair plan and implement confirmed account/payment repairs; 39 automated tests plus rollback database checks and signed-in checkout/market UI verification.
- [x] Provide a preview test guide with test-card instructions in PAYMENT_TESTING.md.
- [ ] Implement refund reward/access consequences — waiting for the owner's refund choice; app adjustment-event synchronization also needs registration.
- [ ] Implement safe account deletion — waiting for the owner's active-subscription deletion choice.
- [ ] Complete actual test-card purchase, portal cancellation, renewal and recovery-email flow — waiting for manual checkout and disposable-account email verification; checkout opening is verified, no card submitted.
- [x] Replace client-controlled game wealth with verified actions; approved guest-only device saves are never imported into connected accounts.
- [ ] Enable live purchases — product eligibility currently rejected; publication and seller verification/review remain external requirements.
## Refonte du jeu et nouveaux shinobis
- [x] Ajouter des effets courts aux attaques au clic et aux invocations, sons discrets/muet mémorisé ; 27 tests réussis, signal sonore réel et recrutements vérifiés sur mobile, affichage ordinateur et mouvements réduits vérifiés sans erreur.
- [x] Moderniser les vues du jeu et afficher les portraits individuels.
- [x] Ajouter une attaque manuelle complémentaire avec recharge.
- [x] Ajouter quatre ninjas, trois familles d’invocation et les rangs/niveaux visibles.
- [x] Tester les règles, les sauvegardes locales et les parcours sur mobile et ordinateur (18 tests ; attaque Cloud vérifiée).
- [x] Vérifier une nouvelle invocation sur un compte de test connecté : débit de 150 gemmes et recrutement persisté, sans ajouter de monnaie au compte réel.

## Database performance and running usage
- [x] Add daily admin-only database/save activity snapshots, reset-aware comparisons and baseline credit evidence; daily 02:00 UTC schedule active, initial sample and idempotency verified, 14 tests pass, signed-in desktop/mobile and anonymous access checks pass. Billed-hours/credit comparisons remain manual in Cloud usage.
- [x] Measure running usage, database health, queries, indexes, storage, and scheduled work.
- [x] Deduplicate unchanged Cloud snapshots without weakening validation or changing save frequency.
- [x] Fix existing-player upserts incorrectly hitting new-player limits, while retaining update validation.
- [x] Verify authenticated saving and compare request counts for duplicate snapshots (one write for unchanged snapshots; changed gameplay retains three writes per 9.5 seconds).
- [x] Keep the player's chosen three-second online recovery window.

## VIP help and AI Gateway
- [x] Test real VIP policy questions and contact handoff: 11 corrected live answers with the signed-in account, shared contact/privacy sources restored, stale and failed drafts removed, reviewed mailto verified without sending; 12 regression tests pass.
- [x] Audit AI calls and add authenticated VIP help grounded in pricing and terms (existing refusal summaries already use AI Gateway).
- [x] Prepare contact requests and hand off to the owner-supplied email through the player's email application.
- [x] Keep the Paddle-recommended 30-day refund guarantee, as delegated by the owner.
- [x] Verify VIP answers, conversation continuity and mobile layout with a real signed-in account; verify public legal contact links and signed-out protection.

- [x] Create the mobile-first game interface and visual assets inspired by the intro.
- [x] Implement session-based idle battles, ninja upgrades, summons, and rewards.
- [x] Verify gameplay and mobile layout.

- [x] Persist progress with local recovery and private Cloud account saves.
- [x] Refine mobile design and ninja illustrations.
- [x] Test auto battles, summons, upgrades, closing/reopening, and private save access.
- [x] Add a user space with profile personalization.
- [x] Add ninja-themed mini-games and reward progression.
- [x] Add guild membership, contributions, and guild quests.

- [x] Close the save and guild contribution exploit with server-side rules.

## Idle RPG expansion
- [x] Add RPG levels, ranks, statistics, training, equipment (Village & Héros tabs).
- [x] Add an interactive village map, building goals and level-gated NPC quests.
- [x] Admin panel: log refused saves with reason and AI summary, admins only.
- [ ] Add more mini-games and meaningful animations; fix visible errors.
- [x] Add atomic player marketplace transactions, listings, withdrawals and owned equipment; database purchase rules and signed-in UI listing/equip verified.
- [ ] Add NPC trading — no NPC shop catalog/pricing specified; preserve current player marketplace meanwhile.
- [x] Connect €6.99/month VIP checkout, billing/account portal, profile badge and paid-period chest with replay-proof claims.
- [ ] Verify actual payment activation, renewal and portal cancellation — manual test-card lifecycle remains; no additional plan tiers exist.
## GBA-inspired game redesign
- [x] Apply an original pixel-art handheld-RPG style with lightweight battle animations.
- [x] Add separate turn-based dojo duels alongside preserved idle combat, with original pixel art, attack/guard/chakra techniques and replay; no changes to the currency economy. Four duel tests and mobile/desktop flows passed.

## Additional uploaded references and title animation
- [x] Inspect uploaded images and apply a pixel-adapted ninja brand portrait, preserving the confirmed name and GBA style.
- [x] Finish the short film from the approved storyboard.
- [x] Animate the title: 5 s silent MP4 beside title.png; dark background replaces transparency, slight resampling/glow/mist/grain, frames checked by animator; real-time playback not reviewed.

## Légendaires et Tour des Épreuves
- [x] Ajouter quatre héros dans un nouveau bassin à 150 gemmes, sans modifier les anciens bassins.
- [x] Ajouter une tour de cinq étages au dojo, entraînement sans récompense ni persistance.
- [ ] Vérifier les tests, la sauvegarde des nouveaux portraits et le parcours dans l’aperçu.
