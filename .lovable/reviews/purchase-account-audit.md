# Purchase and account audit

## Existing business setup

Help4us offers a free French-language idle game and one optional VIP subscription at €6.99/month. The test catalog contains `shinobi_vip` / `shinobi_vip_monthly`, a EUR 699-cent price billed monthly, quantity one, with no trial or annual tier. The catalog’s imported external IDs match the application’s identifiers. No upgrade/downgrade tiers exist; adding them is not part of this repair.

VIP includes a badge, 1,000 market coins and one Mirror of the Ancients per paid period. Cancellation keeps access until the existing paid period ends. The published policy provides full refunds requested within 30 days of the order, including each renewal, through the payment order portal or Help4us contact. The consequences of a refund for claimed rewards require the owner’s answer.

## Architecture and verified configuration

- `src/components/game-account.tsx`: existing email/password and Google accounts, confirmation-required signup, sign-out. Google uses the Lovable OAuth broker. Account updates preserve the stable user ID. Password recovery and email/password updates are now available.
- `src/hooks/use-game-progress.ts`: validated local snapshots keyed by account plus private Cloud progression, three-second saving, rejected saves retained locally. Account changes now clear the previous account’s state before remote reads, including failed reads.
- `src/lib/payments.ts`: browser payment script, environment derived from token prefix, test versus production initialization. Credentials remain managed, not embedded in application source.
- `src/utils/payments.functions.ts`: authenticated catalog resolution, current account reads and temporary customer portal sessions. Catalog resolution now validates the advertised monthly EUR amount and refuses another active subscription.
- `src/lib/payments.server.ts`: managed payment gateway requests with environment-specific connection credentials; raw-body HMAC verification and five-minute signature freshness. No provider API key is sent to the browser.
- `src/routes/api/public/payments/webhook.ts`: public endpoint verified by payment signature, then privileged persistence. Test and live app destinations exist alongside the separate payments-analytics destinations; neither was removed or replaced.
- Cloud subscriptions and market ownership are owner-readable, service-written or updated through authenticated security-definer actions. No subscription rows existed at audit time.
- `src/components/vip-panel.tsx`: new authenticated checkout, current billing state, payment issue notice, monthly claim, customer portal and market interface. Checkout passes the server-resolved account ID and same-origin success URL. Browser completion never grants rewards.
- Applied migrations 0007–0010: atomic event ordering/deduplication, completed-payment ledger, unique period claims, separate test/live wallets and items, market transactions and owned equipment. Monetary changes remain database transactions. The previous shared wallet/last-claim marker is deprecated.

## Confirmed defects repaired

1. No checkout-opening call or purchase CTA: connected from pricing and Espace.
2. No subscription-management or billing-period interface: connected to current private data and the hosted portal for cancellation, invoices and payment method updates.
3. Race-prone read-then-upsert payment ordering: replaced with transaction-level subscription locks, event receipt ledger and ordered writes.
4. Rewards granted to unpaid periods: claims now require a completed transaction matching the current subscription period.
5. Repeated claims by alternating environments: unique historical period claim ledger replaces the single last-claim value.
6. Sandbox rewards entering the live marketplace: wallets, items, listings and equipment are environment-scoped.
7. No market controls or usable owned equipment: listing, withdrawal, purchase, ownership-checked equip and separate verified equipment power are connected. Items remain distinct from the local starter inventory; a sale removes its market equipment bonus.
8. Missing account recovery/update controls: added password recovery and confirmed email/password updates without changing auth models.
9. Previous account data surviving a failed account switch: cleared before loading the next private snapshot, covered by a regression test.
10. Cross-account role lookup exposed administrator membership: restricted to the caller's own role or trusted server work, with a database regression check.
11. Missing profile badge: the player strip now reads the account's environment-scoped subscription status and shows its VIP crown.

## Verification performed

- Test checkout visibly renders €6.99 and the Test Mode label with the signed-in owner; no card was entered and no payment submitted.
- Real signed-in test-market wallet opening, item listing, withdrawal, equip and reload persistence checked through the UI.
- Database regression fixtures verified no unpaid reward, exactly +1,000 coins and one mirror, repeat claim refusal, isolated live wallet and older-event refusal; fixtures rolled back.
- Database regression fixtures verified a 400-coin purchase transfers buyer 2,500→2,100 and seller 2,500→2,900, transfers ownership once, refuses repeat/cross-environment purchase and denies equipment to the former owner; fixtures rolled back.
- Automated tests cover price/currency/period, cancellation expiration, signature integrity and environment isolation, checkout attribution, account switch failure, and existing VIP help.
- Actual password changes or email delivery were not submitted on the owner's account. Signup and OAuth provider settings were not reconfigured or independently verified.

## Remaining gaps and limits

- **Refund/reversal synchronization:** owner must select whether to recover claimed rewards or remove access only. Adjustment events are not yet implemented or subscribed at the app destination. Refund requests remain an external/manual flow; do not claim automatic revocation or recovery.
- **Account deletion:** owner must choose coordination with an existing subscription. No destructive deletion flow has been enabled.
- **Full payment lifecycle validation:** a real test-card checkout is still needed to verify actual notifications, subscription activation, portal behavior, renewal and claimed benefits through the player UI. Rollback fixtures do not substitute for a provider transaction.
- **Live eligibility:** policy and pricing checks pass, but the product is marked unsupported for payment processing. Seller verification/review and publication are incomplete. Code changes cannot make live charges available or disguise the product category.
- **Broader game integrity:** the prior security scan reports permissive progression gain limits and initial wealth acceptance, allowing unearned currency/guild scores. The game remains client-simulated, with save caps rather than fully server-authoritative action validation. This requires a separate design for guest import/offline progression and server-validated gameplay; it is not fixed by payment bookkeeping.
- **NPC trading:** no NPC shop was present; the player marketplace is now connected, but no new NPC catalog was invented.
- **Payment catalog price provenance:** the actual imported external metadata works in the test gateway; live catalog sync and tax-inclusive checkout behavior need checking after publication.
- **Operational backfill:** historical subscription/payment rows were empty at audit time. Existing paid customers would require trusted payment reconciliation before reward claims could be enabled; no benefits were inferred from browser state.

## Follow-up plan

Implement the owner's chosen refund/deletion policies, then complete the manual test-card lifecycle checklist. Resolve live product eligibility in Payments without changing the product description to evade review. Design server-authoritative game actions before claiming the whole economy is cheat-resistant.