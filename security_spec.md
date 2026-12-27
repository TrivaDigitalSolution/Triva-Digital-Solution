# Security Specification & Invariants — TrivaCloud Creator Hub

## 1. Data Invariants
1. Every document in `profiles`, `channels`, `videos`, and `uploads` has an immutable `ownerId` strictly matching `request.auth.uid` on creation.
2. Public promotional documents (`profiles`, `channels`, `videos`) may only be read publicly when `isPublic == true`. No PII (email, phone, API keys, webhooks) is permitted in public documents.
3. Private `uploads` documents (multi-platform upload drafts, schedules, and distribution logs) are strictly restricted to the owning user (`isSignedIn() && resource.data.ownerId == request.auth.uid`) for `get`, `list`, `create`, `update`, and `delete`.
4. All writes require `isSignedIn()` and `request.auth.token.email_verified == true`.
5. All `create` timestamps (`createdAt`) and `update` timestamps (`updatedAt`) must equal `request.time`.
6. Document IDs must match `^[a-zA-Z0-9_\-]+$` with maximum length 128 characters.
7. Every array (`targetChannelIds`, `publishedChannelIds`) is strictly bounded to `<= 20` items with string element validation when non-empty.
8. Every `allow create` validates strict required and allowed keys via `hasAll` and `hasOnly`. Every `allow update` wraps the validation helper and restricts changed keys via `affectedKeys().hasOnly(...)`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous request creates `/uploads/up1` without `request.auth`.
2. **Unverified Email Write**: Signed-in user with `email_verified: false` creates `/channels/ch1`.
3. **Owner Spoofing**: User A creates `/videos/v1` with `ownerId: "user-b-uid"`.
4. **Cross-User Private Read**: User B executes `get` on User A's `/uploads/up1`.
5. **Blanket List Scrape**: User B lists `/uploads` without `where('ownerId', '==', userB.uid)`.
6. **Shadow Field Injection**: Owner creates `/channels/ch2` with unexpected extra field `isAdmin: true`.
7. **Owner Mutation on Update**: Owner updates `/profiles/uid` changing `ownerId` to another UID.
8. **Invalid Enum Value**: Owner creates `/channels/ch3` with `type: "pirate-site"`.
9. **Client Timestamp Forgery**: Owner creates `/uploads/up2` with forged `createdAt` not matching `request.time`.
10. **Oversized Caption / Resource Poisoning**: Owner writes 50KB string into `title` or `captionThread` (`> 300` chars).
11. **ID Poisoning**: Owner creates `/channels/<150-char-junk-id>` violating `isValidId()`.
12. **Unbounded Array Attack**: Owner writes `/uploads/up3` with 25 entries in `targetChannelIds` (`> 20`).
