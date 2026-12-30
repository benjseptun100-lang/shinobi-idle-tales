# Security Spec — Shinobi Idle Chronicles

## 1. Data Invariants
- Every document in `/users/{userId}`, `/users/{userId}/private/{docId}`, and `/users/{userId}/saves/{saveId}` belongs strictly to `userId == request.auth.uid`.
- PII (`email`, `providerIds`) is strictly isolated inside `/users/{userId}/private/info` and never exposed in `/users/{userId}`, `/guilds/{guildId}`, or `/leaderboards/{userId}`.
- All write operations require `request.auth != null && request.auth.token.email_verified == true`.
- Timestamps (`createdAt`, `updatedAt`) are strictly bound to `request.time`.
- All IDs match `^[a-zA-Z0-9_\-]+$` and are at most 128 characters.
- No blanket reads on PII or saves; `list` is enabled only on `/guilds` and `/leaderboards` where `resource.data.visibility == 'public'` is explicitly enforced by rules.
- Every `update` validates the complete payload via `isValid[Entity](incoming())`, locks immutable fields (`uid`, `ownerId`, `createdAt`), and restricts mutations with `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user profile read**: User B calls `get /users/userA`.
2. **Cross-user save overwrite**: User B calls `set /users/userA/saves/main` with User B's `uid`.
3. **Unverified email write**: User A with `email_verified: false` attempts `set /users/userA/saves/main`.
4. **Shadow field injection on profile**: User A updates `/users/userA` adding `isAdmin: true`.
5. **Immutable ownerId hijack on guild**: User B updates `/guilds/guild1` changing `ownerId` to User B.
6. **Client timestamp forgery**: User A creates `/guilds/guild2` with `createdAt: 2020-01-01T00:00:00Z`.
7. **PII leak attempt**: User B reads `/users/userA/private/info`.
8. **Poisoned document ID**: User A creates `/guilds/<200-char string with spaces>`.
9. **Wrong saveId path**: User A writes `/users/userA/saves/extra`.
10. **Leaderboard stat type poisoning**: User A writes `/leaderboards/userA` with `power: "999999"`.
11. **Oversized guild motto**: User A creates `/guilds/g3` with a 500-char `motto`.
12. **Guild non-public visibility bypass**: User A creates `/guilds/g4` with `visibility: "private"`.

## 3. Red Team Audit Summary
- **Identity Spoofing**: Closed via `isVerifiedOwner(userId)` and `incoming().uid == request.auth.uid` / `incoming().ownerId == request.auth.uid`.
- **Email Spoofing**: Closed via `request.auth.token.email_verified == true` on all writes.
- **PII Isolation**: Closed via split `/users/{userId}/private/info` restricted strictly to `isOwner(userId)`.
- **Query Trust**: Closed — `allow list` on `/guilds` and `/leaderboards` enforces `isSignedIn() && existing().visibility == 'public'`.
- **Shadow/Value Poisoning**: Closed via `hasAll` + `hasOnly` on create, `isValid[Entity]` + `affectedKeys().hasOnly(...)` on update.
