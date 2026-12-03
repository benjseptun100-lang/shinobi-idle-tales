# Purchase and account repair plan

## Confirmed setup
- One optional VIP subscription, €6.99/month, no trial or annual plan.
- Existing app accounts use email/password and Google; guest gameplay stays local.
- VIP promises: badge, one monthly chest with 1,000 market coins and one Mirror of the Ancients per paid period; cancellation retains access until the paid period ends.
- Cloud stores subscriptions and virtual market ownership privately; payments use the managed gateway and signed public payment notifications.

## Repairs
1. Connect a visible VIP panel and pricing CTA to authenticated checkout with the correct account, price and same-origin return URL; clearly label test payments.
2. Show current subscription, billing dates, scheduled cancellation, payment problems, invoices and payment-method management through the hosted portal. Refresh after purchase without granting benefits on a browser success message.
3. Replace the single last-claim marker with an append-only, per-payment reward ledger; require a completed paid transaction and atomically process ordered payment events. Do not grant a fresh chest for unpaid renewals or allow repeated claims by alternating environments.
4. Connect the existing virtual marketplace to player-owned items, balances, listing cancellation and atomic purchases; keep market coins separate from ryō and no cash conversion.
5. Add account email/password updates and password recovery; retain the existing authentication model and isolate account changes.
6. Test policy rules, signatures, notifications, claim replay, account isolation, market actions and signed-in UI flows. Provide a preview test-card checklist.

## Decisions and external limits
- Refund access/reward treatment needs the owner's answer before implementation.
- Account deletion with an active subscription needs the owner's answer; no destructive deletion will run meanwhile.
- Preserving guest/offline progress versus a fresh verified online economy needs the owner's answer before replacing save imports and client-controlled gameplay.
- One plan exists, so do not invent upgrade/downgrade tiers.
- Live payments remain unavailable while product eligibility is rejected and seller verification/review is incomplete. Publishing is a separate owner action.

## Technical approach
Keep the TanStack home shell and current Cloud auth. Add focused account/VIP/market panels, pure payment rule helpers with regression tests, authenticated server functions and SQL RPCs for atomic monetary actions. Preserve the public signature-verifying notification endpoint and managed notification destinations. Use a database event ledger rather than read-then-upsert ordering for concurrent notifications.

## Implemented and verified
Checkout, account portal controls, paid-period rewards, test/live market separation, atomic marketplace transactions, owned equipment, profile badge, account update/recovery controls and cross-account role privacy are implemented. Thirty-nine automated tests passed; database reward/ordering/market fixtures passed and rolled back. Signed-in UI checkout, listing, withdrawal and equipment persistence were verified. Actual card submission, renewal/portal/email completion and owner-dependent refund/deletion/guest-economy policies remain open.
