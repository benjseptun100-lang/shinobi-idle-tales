# Shinobi - Idle Chronicles
## Stripe switch
- [ ] Switch to built-in Stripe after the owner confirms the catalog/subscription trade-offs and disconnects the current provider in Payments.

## Cinematic game advertisement
- [ ] Prepare the story, sound and title, then a storyboard for approval before paid video generation.

## Requested mobile, VIP and guild checks
- [ ] Implement server-calculated connected progression and device-only guest progression, as approved; prevent arbitrary snapshot currency/guild funding.
- [ ] Restrict guild roster reads to the player's own guild and verify outsider/member/anonymous access.
- [ ] Recheck mobile attacks, summons, remembered mute and reduced-motion mode, including a connected player.
- [ ] Recheck test checkout and paid VIP benefits; actual payment, renewal and cancellation require a completed test-card checkout.
## Selected security findings
- [x] Harden role lookups with caller-bound invoker rights; own-admin and ordinary-player cross-account/anonymous checks passed, four admin tests passed, both selected role findings marked fixed.
- [ ] Replace client-authoritative saved gains and guild contribution funding with verified server actions — awaiting owner approval for server-calculated connected progress and device-only guest progress; three selected findings remain open.
## Purchase and account audit
- [x] Audit catalog, authentication, account changes, checkout, entitlements, renewals and virtual-item purchases; findings in .lovable/reviews/purchase-account-audit.md.
- [x] Record the repair plan and implement confirmed account/payment repairs; 39 automated tests plus rollback database checks and signed-in checkout/market UI verification.
- [x] Provide a preview test guide with test-card instructions in PAYMENT_TESTING.md.
- [ ] Implement refund reward/access consequences — waiting for the owner's refund choice; app adjustment-event synchronization also needs registration.
- [ ] Implement safe account deletion — waiting for the owner's active-subscription deletion choice.
- [ ] Complete actual test-card purchase, portal cancellation, renewal and recovery-email flow — waiting for manual checkout and disposable-account email verification; checkout opening is verified, no card submitted.
- [ ] Replace client-controlled game wealth with verified actions/import — waiting for the owner's guest-progress choice; current save caps do not prove legitimate earnings.
- [ ] Enable live purchases — product eligibility currently rejected; publication and seller verification/review remain external requirements.
## Refonte du jeu et nouveaux shinobis
- [x] Ajouter des effets courts aux attaques au clic et aux invocations, sons discrets/muet mémorisé ; 27 tests réussis, signal sonore réel et recrutements vérifiés sur mobile, affichage ordinateur et mouvements réduits vérifiés sans erreur.
- [x] Moderniser les vues du jeu et afficher les portraits individuels.
- [x] Ajouter une attaque manuelle complémentaire avec recharge.
- [x] Ajouter quatre ninjas, trois familles d’invocation et les rangs/niveaux visibles.
- [x] Tester les règles, les sauvegardes locales et les parcours sur mobile et ordinateur (18 tests ; attaque Cloud vérifiée).
- [ ] Vérifier une nouvelle invocation sur le compte connecté : solde réel de 110 gemmes, inférieur aux 150 nécessaires ; aucune monnaie ajoutée pour les tests.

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