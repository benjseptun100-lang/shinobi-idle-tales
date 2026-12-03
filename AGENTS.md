<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Application architecture
- Keep idle-game rules in a browser-safe pure module and persist validated snapshots locally plus in the authenticated player’s private Cloud row; this makes progression resilient and testable.
- Use the existing TanStack home route as the game shell and switch game panels within it; this preserves the continuous battle session across views.
- Store uploaded intro media through Lovable Assets and import generated illustrations locally; this keeps user media outside the repository.
- Store guild membership in Cloud tables protected by owner/member policies while keeping mini-game mechanics in the game state; this supports multiplayer guild data without slowing moment-to-moment play.
- Server validates every game_progress write (trigger caps gains by elapsed time, server sets saved_at) and guild contributions go only through the contribute_guild RPC; clients must never be trusted for currency.
- Cloud saves go through the save_progress RPC, which logs refusals in refused_saves; admins (user_roles + has_role) read them and AI Gateway summaries are filled server-side, because refusals must be auditable without trusting clients.
- RPG panels (Village, Héros) are tabs in the home route and idleTick from rpg.ts drives the per-second loop, so training and building bonuses progress live.
- MCP server lives in src/lib/mcp (OAuth via managed Cloud Auth, caller-scoped client, read-only tools); consent page at src/routes/[.]lovable.oauth.consent.tsx signs in inline via GameAccount with returnPath, because the app has no separate login route.
- Legal/pricing pages (/pricing, /terms, /privacy, /refund) share src/components/legal-page.tsx with the seller name constant, so Paddle readiness content stays in one place.
- VIP help uses an authenticated server function and AI Gateway, grounded in raw legal/pricing sources and their shared contact value; preserve full session history, discard superseded or failed drafts, and require a completed generation plus player review before email handoff to prevent stale contacts or silent sends.
- App emails use the scaffolded server-only managed sender and registry; keep /lovable/* self-authenticating routes outside app guards and pin the entities deep-path aliases so email previews render without a local delivery queue.
- Cloud saving deduplicates exact state snapshots per account (excluding timestamp-only changes), retries transport errors, and sends every changed state through save_progress; this reduces redundant writes without changing recovery cadence or server validation.
- The save validation trigger applies initial caps only to genuinely new rows; existing-player upserts must reach the UPDATE trigger's elapsed-time checks, because PostgreSQL also runs BEFORE INSERT on conflicts.
- Invocation pools and manual-attack cooldowns live in game.ts; portrait indices are stable catalog keys and the shared portrait component resolves individual images, preserving older saved ninjas.
- Payment notifications use an atomic database event ledger and paid-period reward claims; environment-scoped wallets/items keep test rewards out of the live economy and prevent repeat claims.
- VIP and marketplace panels use authenticated server account reads and Cloud RPCs for monetary/equipment actions; equipment bonuses are read separately from local game snapshots to preserve server-owned item ownership.
- Account transitions clear the previous player's state before remote reads; this prevents failed restores from persisting one player's data under another identity.
- Database monitoring stores one daily SQL statistics snapshot, read through admin RLS and authenticated server checks; compute hours and credits stay separate from operation counts to avoid fictitious savings and per-save telemetry writes.
- Gesture-only game effects use short CSS transform/opacity animations and lazy Web Audio synthesis with device-local mute, bounded voices and hidden-page cleanup; this avoids media downloads, background audio and changes to game rules.
- Role lookups are caller-bound security-invoker functions over the protected role table; this preserves administrator checks without bypassing the caller's row permissions or exposing other accounts' roles.
