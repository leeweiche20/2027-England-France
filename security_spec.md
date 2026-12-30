# Security Specification — 2027 UK・FR Itinerary

## 1. Data Invariants
1. Every document lives strictly under `/users/{userId}/...` and belongs to the authenticated, email-verified user whose `request.auth.uid == userId` AND `ownerId == request.auth.uid`.
2. No user can read, list, create, update, or delete another user's documents.
3. `ownerId` and `createdAt` are immutable after creation.
4. All timestamps (`createdAt`, `updatedAt`) MUST equal `request.time`.
5. All document IDs (`userId`, `itemId`, `memoId`, `expenseId`) must match `^[a-zA-Z0-9_\-]+$` and stay within 128 chars. `stateId` must equal `'main'`; `metaId` must equal `'settings'`.
6. No shadow/extra fields are allowed on create (`hasAll` + `hasOnly`) or update (`affectedKeys().hasOnly(...)`).
7. All strings and arrays have explicit size bounds. `expenses.amount` is strictly positive and capped; `expenses.day` is an integer 1..15; `category`, `currency`, and `paymentMethod` are strictly allowlisted enums.
8. Default-deny catch-all closes every other path (including `/test/connection`).

## 2. Dirty Dozen Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Cross-user read/write**: User B reads `/users/userA/tripState/main` or lists `/users/userA/expenses`.
2. **Unverified email write**: Auth token with `email_verified: false` creates `/users/userA/expenses/e1`.
3. **Owner spoofing on create**: User A creates `/users/userA/expenses/e1` with `{ ownerId: "userB", ... }`.
4. **Shadow field injection on create**: `{ ownerId: "userA", day: 1, title: "Tea", category: "food", currency: "GBP", amount: 5, rateToTwd: 42, amountTwd: 210, paymentMethod: "card", note: "", isAdmin: true, ... }`.
5. **Shadow field injection on update**: Updating `tripState/main` with extra field `role: "owner"`.
6. **Immutable field tampering**: Updating `expenses/e1` changing `ownerId` or `createdAt`.
7. **Client-forged timestamp**: Creating `expenses/e1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
8. **Negative or zero expense amount**: Creating `expenses/e1` with `amount: -50` or `amount: 0`.
9. **Invalid currency / category enum**: Creating `expenses/e1` with `currency: "USD"` or `category: "crypto"`.
10. **Out-of-range day**: Creating `expenses/e1` with `day: 99` or `day: 1.5`.
11. **Oversized string / array poisoning**: `checkedIds` with 200 items, or `memos.notes` with 5,000 chars.
12. **Invalid document ID poisoning**: Writing `/users/userA/expenses/bad$id%20!` or `/users/userA/tripState/other`.
