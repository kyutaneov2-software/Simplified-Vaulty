# CODE_QUALITY.md — Vaulty

Concise, repo-specific. Update it when the architecture or standards change.

## 1. Context and constraints
- Expo 58 / React Native 0.88 / Expo Router, TypeScript (strict), Supabase (Auth, Postgres + RLS, Edge Functions on Deno), PayMongo (QR Ph) for payment, ESP32 hardware (not yet integrated).
- Student project with real money flow and real door-lock intent: payment correctness and access control matter more than polish.
- Genre/visual rules live in `design.md`. Read it before touching UI.

## 2. Architecture
```
src/app/            Routes only (Expo Router). Screens orchestrate; they do not build queries.
src/components/     Reusable UI (Button, TextField, CodeField, Notice, Chip, Skeleton, FormScreen, Bolt).
src/context/        AuthContext: owns the Supabase session. The only global state.
src/lib/
  supabase.ts       Client (AsyncStorage session).
  rentals.ts        Data access for rentals (fetch, wait-for-webhook).
  parsers.ts        Runtime validation of rows from Supabase  (pure, tested)
  format.ts         Display formatters                        (pure, tested)
  validation.ts     Form validators                           (pure, tested)
  errors.ts         Error -> user message mapping             (pure, tested)
src/theme/          Design tokens (see design.md).
supabase/functions/ create-checkout, paymongo-webhook.
supabase/migrations/ SQL to apply by hand or with the CLI.
tests/              Node test runner, pure modules only.
```
Dependency direction: `app -> components/lib/context -> theme/supabase`. `lib/*` pure modules import nothing, so Node can test them.

State ownership: auth session in `AuthContext`; everything else is screen-local and refetched on focus. No other global store is justified.

## 3. Conventions
- 4-space indent (`.prettierrc`). Imports from `src` use the `@/` alias.
- Colors, spacing, radii, type come from `@/theme`. No hardcoded hex or one-off radii in screens.
- No `any` in app code. Data from the network goes through `parsers.ts` before use. (The webhook still types the PayMongo payload loosely; see Risks.)
- User-facing errors come from `friendlyAuthError` / fixed copy, never raw library text. Raw errors go to `console.warn` only, with no tokens, codes, or payment data.
- `Alert.alert` is reserved for destructive confirmations (Sign out).

## 4. Security model (what is actually enforced)
- **Server-side price.** `create-checkout` reads price and availability from the database; the client sends only `vaultId`.
- **Webhook.** Signature verified with a constant-time compare. Vault is claimed with a conditional update, so duplicates and races cannot create two rentals. Failures return 500 (retryable); "paid for an already-taken vault" is logged as `NEEDS REFUND` and returns 200.
- **UI route guard is not access control.** `_layout.tsx` gates screens by AAL, and fails closed if the AAL can't be read, but Postgres RLS must be the real gate. Planned work: require `aal2` in RLS for unlock actions.
- **Secrets.** `supabase/.env` holds PayMongo secrets and is git-ignored (`.env`). The zip you receive does not contain it. Rotate both keys if the original ever left your machine or was committed.
- Not reviewed by a security specialist. No claim of compliance.

## 5. Testing strategy
| Level | What | Status |
|---|---|---|
| Unit | formatters, validators, error mapping, row parsers | 23 tests, `npm run test` |
| Component / screen | Auth flow, Vaults payment flow, Bolt | **Not written** (needs jest-expo + RN testing library) |
| Integration | webhook claim/duplicate/refund paths against a test DB | **Not written** |
| Manual / device | Auth+MFA checklist in README, payment on a phone, Bolt feel, screen reader | **Required** |

## 6. Commands (all exist in `package.json`)
```
npm run typecheck   # tsc --noEmit  (src only; Deno functions are excluded)
npm run test        # node --test tests/*.test.ts
npm run check       # both
npx expo start --clear
```
Edge functions are checked by Deno at deploy time (`supabase functions deploy`). No Deno toolchain was available when this was written.

## 7. Quality gates before a release build
1. `npm run check` passes.
2. Apply `supabase/migrations/*` to the target project; deploy both functions.
3. Run the README auth checklist and one real payment end to end (including cancel and close-browser-early).
4. Review the diff for secrets and generated files.

## 8. Decisions, trade-offs, deferred work
- Light mode only; dark tokens are specified but not built (design.md).
- No ESLint config yet. `expo lint` needs `eslint` + `eslint-config-expo`; add when you want it as a gate.
- Elapsed time, not time left: `rentals` has no `end_time`.
- Unlock is a stub (`TODO(ESP32)` in `HomeScreen.tsx`). Do not show unlock success until hardware acknowledges.
- Webhook payload extraction is carried over from the original and not re-verified against PayMongo's current event schema.
- Waiting for the webhook is a 6 x 2 s poll after checkout. Supabase Realtime on `rentals` would be better once more things are live.
