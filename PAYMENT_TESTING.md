# Preview purchase and account test guide

Use the Lovable preview, not the published site: the preview must display **Paiements de test** and the checkout must say **Test Mode**. Never use a real card in preview or a test card on the live website.

1. Sign into a dedicated test player through **Ma sauvegarde**. Note its resources and email. Open **Tarifs** or **Espace → VIP**.
2. Choose **S’abonner au VIP**. Confirm the checkout shows **€6.99/month**, Test Mode, and the correct account association. Use card **4242 4242 4242 4242**, CVC **123**, any cardholder name and a future expiry such as **12/29**. Provide valid test billing information and submit.
3. On return, open Espace. Wait for server confirmation or use **Actualiser le compte VIP**. Verify active VIP, period start/end and the management button. Do not treat the browser success page alone as proof of a paid subscription.
4. Claim the monthly chest. In **Village → Marché**, verify **+1,000** market coins and one Mirror of the Ancients. A second claim and a reload must not issue more rewards. The mirror requires player level 6 to equip. Test rewards must not appear in a live wallet.
5. Open **Gérer l’abonnement**. In the new tab, verify invoices/payment method management and cancel at period end. Return and refresh: cancellation should show the paid-through date; access should remain until that date. Do not cancel a real customer's subscription while testing.
6. Renewal: in Payments test data, identify the test subscription. Ask the assistant to advance its next billing time to at least 31 minutes ahead; the provider does not permit faster renewal. After renewal completes, verify a new paid period and one new chest, not another claim for the previous period.
7. Decline check: use **4000 0000 0000 0002** in another test checkout. No new paid benefits should appear. For a recurring-failure test, use **4000 0027 6000 3184**, then advance renewal: payment issue notice should appear, and no chest for an unpaid period. Existing access follows the recorded paid-through period.
8. Marketplace: with two test players, list a starter item for 400 coins, buy it from the second account, then reload both. Buyer loses exactly 400, seller gains exactly 400, and only the buyer owns the item. A second purchase fails. Listing your own item should offer **Retirer**, not **Acheter**.
9. Account changes: on a disposable test account, change the email and complete all confirmation links; progress should stay with the same player. Test a new password, sign out and sign back in. Use **Mot de passe oublié** and complete the recovery email. Do not test these by changing the owner's account credentials.
10. Account switching: sign out of player A, sign into B, and confirm A’s profile, items, wallet and private billing do not appear in B. Repeat with a failed network request.

Refund reward treatment and account deletion are pending the owner's choices; do not claim those flows are complete. Live checkout also requires product eligibility and seller approval, and the latest site must be published for public policy URLs to work.

Verified so far: checkout opens with Test Mode; real signed-in market listing/cancellation/equipment persists; database payment and market regression fixtures passed. Card submission, real renewal, cancellation portal and email recovery completion remain manual end-to-end checks.