# design.md: Vaulty (dark "premium rental" reskin)

> **Instructions for the coding assistant:** This file is the source of truth for Vaulty's UI. It re-skins the existing app (Expo Router, `src/theme/index.ts`, `src/components/*`) from the current light "Quiet" look into the dark, premium look of the reference design (a luxury car-rental UI: near-black navy, huge bold titles, saturated colour cards, one coral action colour).
>
> **Follow it literally.** Change styling, not behaviour. Do not change data fetching, auth, MFA, payment, or routing logic unless a section below says so. Keep existing component names and props so screens keep compiling.

---

## 0. Ground truths about this codebase (do not violate)

These are inferred from the current code. They override anything in the visual reference.

1. **Payment is server-trusted.** `Vaults.tsx` calls the `create-checkout` edge function, opens the **hosted PayMongo page** with `WebBrowser.openAuthSessionAsync`, and the webhook creates the rental. The app only confirms after `waitForActiveRental` finds it. **Do not build an in-app card/GCash form or a fake "payment successful" screen.** The "Rent Now" button must call the existing `handleRent` flow.
2. **Never fake data.** The `vaults` table has only `id, name, location, status, price_per_hour`. Price is **per hour, in centavos**, formatted by `formatPeso`. No ratings, "offers", photos, or spec columns exist. Do not invent them in the UI. (Reference elements that need such data are marked *optional / needs data* below.)
3. **Unlock is not wired to the ESP32 yet.** Keep the honest message in `HomeScreen.requestUnlock`. Never show an "Unlocked" success without hardware acknowledgement.
4. **Locked is the safe state: neutral, never red.** Keep the "Locked" chip neutral.
5. **Inline `Notice` instead of `Alert.alert`**, except destructive confirmations (sign-out).
6. **Route guard.** `src/app/_layout.tsx` redirects any signed-in route outside the `(app)` group (other than `mfa-setup`/`mfa-challenge`) to `/(app)/HomeScreen`. **New signed-in screens must live inside `src/app/(app)/`.**
7. **Pure lib files stay pure.** `src/lib/format.ts`, `parsers.ts`, `validation.ts` are tested by plain Node (`node --test tests/*.test.ts`). Do not add React Native or Expo imports to them.
8. **Copy voice (keep):** plain, sentence case, specific, no apologies in errors ("We couldn't load your vault. Check your connection and try again.").
9. Run `npm run check` (typecheck + tests) after changes.

> Note: this file replaces the previous `design.md`. If the old one had rules not captured here (for example section numbers referenced in code comments such as "design.md §11 The Bolt" and "§8 spring"), keep those rules and merge them in.

---

## 1. Design personality

Dark, quiet, premium. Big bold white titles over muted second lines. Surfaces are near-black navy stepped by tone, never shadowed. The **only loud things** are the saturated colour cards (blue, purple) and the single coral action colour. Everything is a rounded rectangle; circles are reserved for the sign-in arrow, avatars, pills and dots.

---

## 2. Tokens

### 2.1 Colour

Values marked **(ref)** are exact from the reference palette sheet (`EA4E4A`, `0351E9`, `7F0DFF`, `0E0F1A`, `F6F6F6`, `FFFFFF`). The rest were measured by eye and adjusted for contrast.

| Theme key | Value | Notes |
|---|---|---|
| `bg` | `#0E0F1A` (ref) | App background on every screen |
| `surface` | `#161828` | Cards, list rows, tab bar, inputs-on-bg |
| `surfaceRaised` | `#1B1D2E` | Icon buttons, spec tiles, input fill |
| `surfaceActive` | `#2A2D4B` | The one highlighted spec tile |
| `line` | `rgba(255,255,255,0.08)` | Hairline borders, skeleton blocks |
| `ink` | `#FFFFFF` (ref) | Titles, prices, key values |
| `ink2` | `#A9AEC6` | Body / secondary text |
| `ink3` | `#8087A5` | Labels, placeholders (≥4.5:1 on `bg` and `surface`) |
| `iconMuted` | `#4F5470` | **Decorative icon strokes only** (spec tile icons next to a text label). Fails text contrast; never use for text or for icon-only controls |
| `accent` | `#EA4E4A` (ref) | The one primary action; active tab; Bolt |
| `onAccent` | `#FFFFFF` | Text/icons on `accent` (new key; see §3) |
| `accentText` | `#FF8581` | Links/text in accent hue on dark |
| `accentWash` | `rgba(234,78,74,0.14)` | Soft accent backgrounds |
| `blue` | `#0351E9` (ref) | Hero card colour #1 |
| `blueText` | `#5B8CFF` | Blue as text/link on dark (≥6:1) |
| `purple` | `#7F0DFF` (ref) | Hero card colour #2 |
| `onColor` | `#FFFFFF` | Text on colour cards |
| `onColorMuted` | `rgba(255,255,255,0.7)` | "Per hour", "View details" on colour cards |
| `ghost` | `rgba(255,255,255,0.04)` | Giant watermark text behind hero content |
| `okText` / `okWash` | `#34D399` / `rgba(52,211,153,0.12)` | Available, confirmed |
| `warnText` / `warnWash` | `#FBBF24` / `rgba(251,191,36,0.12)` | Waiting, no signal |
| `dangerText` / `dangerWash` | `#FF7A93` / `rgba(255,122,147,0.12)` | Errors (pinker than `accent` so errors and the action colour are not confused) |

**Rules**
- Background is always `bg`. No light mode, no pure `#000`.
- Depth = tone steps (`bg` → `surface` → `surfaceRaised` → `surfaceActive`), plus `line` hairlines. **No card shadows.** The only shadow is `Elevation.vault`, on the vault object.
- `accent` is for the **one primary action per screen**, the active tab icon, and the Bolt. Never for decoration or status.
- Status colours keep one meaning each (ok = available/confirmed, warn = waiting/no signal, danger = error). Status is always shown as wash + icon + text, never colour alone.
- Colour cards cycle `blue`, `purple`, then repeat. Text on them is always white.
- **Contrast note:** white on `accent` is ≈3.7:1. That passes only for large text, so **button labels on `accent` must be 18px Bold** (large text) or larger. Do not use small accent buttons with 14–16px labels.

### 2.2 Typography

**Family:** Gilroy in the reference. It is commercial, so use **Urbanist** (free, closest geometric match) via `@expo-google-fonts/urbanist`. To switch to licensed Gilroy later, change only the `fonts` map in the theme.

```
npx expo install expo-font @expo-google-fonts/urbanist
```

Custom fonts in React Native need **one family name per weight**. Never rely on `fontWeight` with them. Remove every `fontWeight` that sits next to a themed `fontFamily` (known spots: `Chip.tsx`, `(app)/_layout.tsx`, `sign-in.tsx`, `sign-up.tsx`, `index.tsx` link styles, `Button.tsx` label spread). Use the right family instead.

| Token | Family | Size / Line | Colour | Use |
|---|---|---|---|---|
| `Type.display` | Bold | 44 / 48 | `ink` | Welcome/sign-in headline |
| `Type.hero` | Bold | 56 / 60, tabular-nums | `ink` (or `onColor` on a card) | The rental timer (existing) |
| `Type.titleXL` | Bold | 40 / 44 | `ink` | Vault detail name |
| `Type.titleXLSub` | Regular | 26 / 30 | `ink3` | Line under the detail name |
| `Type.title` | Bold | 28 / 34 | `ink` | Screen titles ("Choose a vault") |
| `Type.heading` | Bold | 20 / 26 | `ink` | Section titles, row titles, button labels at 18 |
| `Type.cardTitle` | Bold | 22 / 26 | `onColor` | Name on colour card |
| `Type.cardSub` | Regular | 16 / 20 | `rgba(255,255,255,.8)` | Location on colour card |
| `Type.price` | Bold | 28 / 32, tabular-nums | `onColor` | Price on card / action bar |
| `Type.body` | Regular | 16 / 24 | `ink2` | Body text |
| `Type.label` | Medium | 13 / 18 | `ink3` | Labels, captions, helper text |
| `Type.code` | SemiBold | 32 / 40, tracking 8, tabular-nums | `ink` | MFA code (existing) |

**Behaviour:** left-aligned. The signature pairing is **bold white title over a lighter muted second line** ("Vault name" / location). Reuse it for every product header. Sentence case everywhere; the only small-caps-style label is "PER HOUR" on colour cards.

### 2.3 Spacing (keep the existing scale)

`xs 4 · sm 8 · md 16 · lg 24 · xl 32 · xxl 48` (xxl only for top-of-screen breathing room on welcome/auth).

Screen horizontal padding = `Spacing.lg` (24). Section gap = `Spacing.xl`. Gap between cards/rows/tiles = `Spacing.md`. Card inner padding = `Spacing.lg` (or `Spacing.md` for small rows).

### 2.4 Radius

| Key | Value | Used for |
|---|---|---|
| `control` | 14 | Buttons, inputs, icon buttons, spec tiles, list rows, chips' containers, Notice |
| `card` | 20 | Surface cards, sheets |
| `hero` | 30 | **Colour cards** (new key) |
| `full` | 999 | Pills, Bolt, avatars, dots, round arrow button |

### 2.5 Elevation, imagery, effects

- `Elevation.vault`: black shadow at ~0.4 opacity, blur 24, offset y 12. For the vault/product object only.
- **Ghost watermark:** a very large `ghost`-coloured copy of the vault name, cropped by the card/screen edge, behind the content. Decorative: `accessible={false}`, `importantForAccessibility="no"`, `pointerEvents="none"`.
- **Card diagonal:** a subtle lighter diagonal band (white at ~6–8%) across the lower-left of colour cards behind the content. Build with an absolutely positioned rotated `View`.
- **Hero image:** the reference uses a car cut-out. Vaulty has no photos in the data model. Use a vault illustration/asset from `assets/` (transparent PNG/WebP via `expo-image`) or a drawn placeholder (rounded rect in `surfaceActive` with an `accent` lock glyph). Add a soft dark blurred ellipse under it for grounding.
- Optional login background: dark macro image of the vault with a dark gradient overlay (needs `expo-linear-gradient`; skip if you don't want a new dependency and use plain `bg`).

### 2.6 Icons

Use `Ionicons` from `@expo/vector-icons` (already installed). **Outline variants everywhere**, filled only for the active tab. Sizes: header/action 20–22, tab 24, spec tile 28–30. Colours: header icons `ink`; spec icons and inactive tab `iconMuted`; active tab `accent`. Do not add another icon library.

---

## 3. Drop-in `src/theme/index.ts`

Same exports and key names as today, so unmigrated screens still compile. Semantics are re-pointed to the dark palette; a few keys are new (`onAccent`, `surfaceRaised`, `surfaceActive`, `iconMuted`, `blue`, `purple`, `onColor`, …).

```ts
// src/theme/index.ts
// Vaulty theme: dark premium reskin (see design.md).

export const Colors = {
    bg: "#0E0F1A",
    surface: "#161828",
    surfaceRaised: "#1B1D2E",
    surfaceActive: "#2A2D4B",
    line: "rgba(255,255,255,0.08)",

    ink: "#FFFFFF",
    ink2: "#A9AEC6",
    ink3: "#8087A5",
    iconMuted: "#4F5470", // decorative icons only, never text

    accent: "#EA4E4A",
    onAccent: "#FFFFFF", // large/bold text only (3.7:1)
    accentText: "#FF8581",
    accentWash: "rgba(234,78,74,0.14)",

    blue: "#0351E9",
    blueText: "#5B8CFF",
    purple: "#7F0DFF",
    onColor: "#FFFFFF",
    onColorMuted: "rgba(255,255,255,0.7)",
    ghost: "rgba(255,255,255,0.04)",

    okText: "#34D399",
    okWash: "rgba(52,211,153,0.12)",
    warnText: "#FBBF24",
    warnWash: "rgba(251,191,36,0.12)",
    dangerText: "#FF7A93",
    dangerWash: "rgba(255,122,147,0.12)",

    // ---- legacy aliases (migrate screen by screen, then delete) ----
    primary: "#EA4E4A",
    primaryDark: "#FF8581",
    primaryLight: "rgba(234,78,74,0.14)",
    silver: "rgba(255,255,255,0.08)",
    silverDark: "#8087A5",
    silverLight: "#1B1D2E",
    white: "#FFFFFF",
    text: "#FFFFFF",
    textMuted: "#A9AEC6",
    success: "#34D399",
    error: "#FF7A93",
    warning: "#FBBF24",
} as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const Radius = {
    control: 14,
    card: 20,
    hero: 30, // colour cards
    full: 999,
} as const;

// One family, one name per weight (React Native custom-font requirement).
// Licensed Gilroy? Replace these five strings only.
export const fonts = {
    light: "Urbanist_300Light",
    regular: "Urbanist_400Regular",
    medium: "Urbanist_500Medium",
    semibold: "Urbanist_600SemiBold",
    bold: "Urbanist_700Bold",
} as const;

const tabular = ["tabular-nums" as const];

export const Type = {
    display: { fontFamily: fonts.bold, fontSize: 44, lineHeight: 48, color: Colors.ink },
    hero: { fontFamily: fonts.bold, fontSize: 56, lineHeight: 60, color: Colors.ink, fontVariant: tabular },
    titleXL: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 44, color: Colors.ink },
    titleXLSub: { fontFamily: fonts.regular, fontSize: 26, lineHeight: 30, color: Colors.ink3 },
    title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, color: Colors.ink },
    heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: Colors.ink },
    cardTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 26, color: Colors.onColor },
    cardSub: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20, color: "rgba(255,255,255,0.8)" },
    price: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 32, color: Colors.onColor, fontVariant: tabular },
    body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: Colors.ink2 },
    label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: Colors.ink3 },
    code: { fontFamily: fonts.semibold, fontSize: 32, lineHeight: 40, color: Colors.ink, letterSpacing: 8, fontVariant: tabular },
} as const;

// Legacy typography (unmigrated screens)
export const Typography = {
    h1: { fontFamily: fonts.bold, fontSize: 32, color: Colors.text },
    h2: { fontFamily: fonts.bold, fontSize: 24, color: Colors.text },
    h3: { fontFamily: fonts.semibold, fontSize: 18, color: Colors.text },
    body: { fontFamily: fonts.regular, fontSize: 16, color: Colors.textMuted, lineHeight: 24 },
    caption: { fontFamily: fonts.regular, fontSize: 14, color: Colors.silverDark },
} as const;

// Tone steps carry depth. The only shadow is on the vault object.
export const Elevation = {
    vault: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 8,
    },
} as const;

// Legacy shadows (unmigrated screens). Remove once nothing imports them.
export const Shadows = {
    card: { shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 3 },
    button: { shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
} as const;
```

**Load the font in `src/app/_layout.tsx`** (outer `RootLayout`, before `AuthProvider`; the "never return null before the first navigator" rule applies to `RootLayoutNav`, whose redirect effects don't run until fonts are ready, and the splash screen stays up meanwhile):

```tsx
import {
    useFonts,
    Urbanist_300Light,
    Urbanist_400Regular,
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
} from "@expo-google-fonts/urbanist";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [loaded] = useFonts({
        Urbanist_300Light,
        Urbanist_400Regular,
        Urbanist_500Medium,
        Urbanist_600SemiBold,
        Urbanist_700Bold,
    });
    useEffect(() => {
        if (loaded) SplashScreen.hideAsync();
    }, [loaded]);
    if (!loaded) return null;
    return (
        <AuthProvider>
            <RootLayoutNav />
        </AuthProvider>
    );
}
```
Also change `<StatusBar style="dark" />` to `style="light"`, and set the Stack `contentStyle: { backgroundColor: Colors.bg }` so there is no white flash between screens.

---

## 4. Components

### 4.1 Existing components: required changes

| File | Change |
|---|---|
| `Button.tsx` | Primary: `Colors.accent` bg, label colour `Colors.onAccent`, **label 18 Bold** (`Type.heading`, drop the `fontSize: 16` override), `minHeight: 56`, radius `control`. Secondary: `surfaceRaised` bg, `ink` label, no border (or `line`). Danger: `dangerWash` bg, `dangerText` label. Pressed: scale 0.98 (keep). Replace `Colors.surface` as the primary text colour (it would now be dark-on-coral). |
| `Chip.tsx` | Tones: neutral = `surfaceRaised` bg + `ink` fg; ok = `okWash`/`okText`; warn = `warnWash`/`warnText`. Add tone `onColor` (bg `rgba(255,255,255,0.16)`, fg `onColor`) for chips sitting on colour cards. Replace `fontWeight: "600"` with `fontFamily: fonts.semibold`. |
| `TextField.tsx` | Fill `surfaceRaised`, border 1px `line`, radius `control`, `ink` text, placeholder `ink3`. Focus border `accent`; error border `dangerText`. **Keep the visible label above** (accessibility; the reference shows placeholder-only fields, but visible labels and error text win). |
| `CodeField.tsx` | Same fill/border treatment as `TextField`; digits use `Type.code`. |
| `Notice.tsx` | Uses wash backgrounds with matching text/icon colours, which already works on dark with the new tokens. No structural change. |
| `Skeleton.tsx` | `Colors.line` is a translucent white on dark: fine. Keep the pulse. |
| `FormScreen.tsx` | No change (reads `Colors.bg`/`Spacing`). |
| `Bolt.tsx` | Track: `surface` bg, 1px `line` border, radius `full`. Fill and knob: `accent`. Knob icon colour: `Colors.onAccent` (**not** `Colors.surface`). Label: `Type.heading` in `ink`. Behaviour, hold time, spring and accessibility actions unchanged. |
| `(app)/_layout.tsx` | See §4.3. |

### 4.2 New components (put in `src/components/`)

**`IconButton`**: 44×44, radius `control`, `surfaceRaised`, 20px Ionicon in `ink`, pressed scale 0.95. Props: `icon`, `onPress`, `accessibilityLabel` (required). Only use where an action exists (back arrow on detail). **Do not add bell/search/filter buttons that do nothing.**

**`VaultCard`** (colour card used on Vaults and the active-rental card on Home)
- Radius `hero` (30), background from a `color` prop (`blue` | `purple`), padding `Spacing.lg`, `overflow: "hidden"`.
- Top-left: `Type.cardTitle` (vault name) over `Type.cardSub` (location).
- Top-right: `Chip tone="onColor"` or the Available chip.
- Behind content: ghost watermark of the vault name + the faint diagonal band.
- Centre: hero illustration (optional).
- Bottom-left: "PER HOUR" (`Type.label`, `onColorMuted`, uppercase, small) over `Type.price` (`formatPeso(pricePerHour)`); "Not set" if the price is `null` (existing behaviour: not rentable).
- Bottom-right: "View details" in `onColorMuted`.
- Whole card pressable → detail screen. Pressed: scale 0.98.

**`SpecTile`**: ~1/3 width of the grid, aspect ~1:1, radius `control`, `surfaceRaised`. Top-left icon (28, `iconMuted`), bottom-left label (`Type.label`, `ink`) over value (`Type.label`, `ink3`). `highlighted` prop → bg `surfaceActive` and white icon. Only one highlighted at a time.

**`BottomActionBar`**: fixed bottom, `surface` bg, top corners radius `card`, safe-area padded. Left: "PER HOUR" label over `Type.price` in `ink`. Right: **Rent now** button (`accent`, label 18 Bold `onAccent`, full bar height, radius `control`). Takes `loading`/`disabled` so it can reuse `handleRent`'s state.

**`RoundArrowButton`**: 72×72 circle, `accent`, white thin `arrow-forward` icon (28), `accessibilityLabel` required (e.g. "Sign in"), spinner while loading.

---

## 5. Screens

### 5.1 Navigation shell: `(app)/_layout.tsx`

- Tab bar: `surface` bg, top corners radius `card`, **no top border**, height from the navigator (keep safe-area behaviour).
- Order: **Home, Vaults, Profile** (declare `Tabs.Screen` in that order).
- Icons: outline inactive (`ink3`, because icon-only tabs need at least 3:1 contrast), filled active (`accent`), size 24. Existing `tabIcon(filled, outline)` helper stays.
- Follow the reference and hide labels: `tabBarShowLabel: false`, and set `tabBarAccessibilityLabel` on each screen ("Home", "Vaults", "Profile") so screen readers still announce them.
- Register the detail route as hidden: `<Tabs.Screen name="vault/[id]" options={{ href: null, tabBarStyle: { display: "none" } }} />`.

### 5.2 Sign in / Sign up (`(auth)/sign-in.tsx`, `sign-up.tsx`) and `index.tsx`

```
┌───────────────────────────┐
│ (dark photo or plain bg)  │
│                           │
│  Welcome back             │  Type.display (keep existing copy)
│  Sign in to open your     │  Type.body
│  vault.                   │
│                           │
│  Email                    │  TextField (label + filled input)
│  [______________________] │
│  Password                 │
│  [______________________] │
│                           │
│  (  →  )                  │  RoundArrowButton, left-aligned
│                           │
│  New here? Create an acc… │  Type.label + accentText link
└───────────────────────────┘
```
- Content left-aligned at `Spacing.lg`, vertically in the lower-middle (replace the centred `FormScreen` layout via a prop or style override, not by forking the component).
- Keep all validation, error `Notice`, `friendlyAuthError`, `returnKeyType` and autocomplete props as they are.
- Link style: `Type.label` at 15, `fontFamily: fonts.semibold`, colour `accentText` (remove `fontWeight`).
- `index.tsx` (welcome): the lock-icon tile uses `Colors.onAccent` for the glyph on an `accent` tile.
- `mfa-setup.tsx`, `mfa-challenge.tsx`: inherit the tokens; they need no layout changes. `mfa-setup.tsx` line ~170 sets `Colors.surface` for the QR container: **a QR code needs a light background to scan**. Set that wrapper (and the QR's own background) to `#FFFFFF` explicitly with padding `Spacing.md`, radius `control`.

### 5.3 Home (`(app)/HomeScreen.tsx`)

Job: "See my vault and open it." Keep load/error/empty states and all logic.

```
┌───────────────────────────┐
│ Your vault                │  Type.title
│                           │
│ ┌───────────────────────┐ │
│ │ Vault name   [🔒Locked]│ │  blue VaultCard-style panel (radius hero)
│ │ Location               │ │
│ │                        │ │
│ │ 1h 12m                 │ │  Type.hero, onColor
│ │ Rented for             │ │  onColorMuted
│ │ ⚠ hasn't reported in   │ │  warn status row (keep)
│ └───────────────────────┘ │
│                           │
│ [━ 🔒  Hold to unlock   ] │  Bolt
└───────────────────────────┘
```
- The active-rental card becomes a **blue colour card** (`Colors.blue`, radius `hero`, ghost watermark of the vault name, diagonal band). Elapsed time uses `Type.hero` in `onColor`; "Rented for" in `onColorMuted`. The Locked chip uses `tone="onColor"`.
- The warn status row keeps `warnWash`/`warnText` (it already reads "This vault hasn't reported in yet": keep that honest text).
- Empty state: `surface` card, `iconMuted` cube icon in a `surfaceRaised` circle, primary `Button` "Find a vault".
- `Elevation.vault` may stay on the active-rental card.

### 5.4 Vaults (`(app)/Vaults.tsx`): "Choose a vault"

Job: pick a vault and pay. Hero: the price.

```
┌───────────────────────────┐
│ Vaults                    │  Type.title
│ Pick one and it's yours   │  Type.body
│ in a minute.              │
│ [Notice if any]           │
│ ┌──────────────┐ ┌──────  │  horizontal carousel, next card peeks
│ │ Vault name   │ │ Vault  │  VaultCard (blue, purple, blue, …)
│ │ Location     │ │ Loca…  │
│ │   [image]    │ │        │
│ │ PER HOUR     │ │ PER H… │
│ │ ₱50.00       │ │ ₱…     │
│ │ View details │ │        │
│ └──────────────┘ └──────  │
└───────────────────────────┘
```
- Replace the vertical `FlatList` of plain cards with a **horizontal `FlatList`** of `VaultCard`s: `snapToInterval = cardWidth + Spacing.md`, `decelerationRate="fast"`, left padding `Spacing.lg`, card width ≈ 65% of screen width so the next card peeks. Card colour = `[blue, purple][index % 2]`.
- Keep: `RefreshControl` (tint `accent`), skeletons (restyle to card shape, radius `hero`), error + "Try again", empty message, the `Notice` for payment messages, and **all of `handleRent`**.
- Tapping a card opens the detail screen. The **Rent now** button lives on the detail screen (§5.5). If you want a one-tap path from the card, add a small `accent` pill button on the card that calls `handleRent` directly; do not put two primary buttons on one card.
- `handleRent` currently lives in `Vaults.tsx` but the detail screen also needs it. Move it (with its `payingVaultId` and `message` state) into a shared hook at `src/hooks/useRent.ts` (new folder). Do not put it in `src/lib/`, because those files are tested in plain Node and must not import React Native or Expo. Keep behaviour identical.
- *Optional / needs data:* a "Top stations" list (grouping by `location`). Do not render star ratings or "offers" counts; they do not exist.

### 5.5 Vault detail: new `src/app/(app)/vault/[id].tsx`

Must live inside `(app)` (route guard, §0.6) and be registered hidden in the tabs layout (§5.1). Load the vault by `id` with the same supabase query shape as `Vaults.tsx` (`select("id, name, location, status, price_per_hour")`) and parse with `parseVaults`.

```
┌───────────────────────────┐
│ [←]                       │  IconButton (back)
│                           │
│ Vault name                │  Type.titleXL
│ Location                  │  Type.titleXLSub
│  V A U L T  (ghost)       │  ghost watermark behind the image
│        [ vault image ]    │  hero image, grounded shadow
│                           │
│ Specifications            │  Type.heading
│ [cpu ] [lock ] [wifi ]    │  3×2 SpecTile grid, 2nd highlighted
│ [bat ] [cube ] [scale]    │
├───────────────────────────┤
│ PER HOUR      ┌──────────┐│
│ ₱50.00        │ Rent now ││  BottomActionBar → handleRent
└───────────────┴──────────┘
```
Spec tiles only show facts that come from the data or the hardware design (nothing invented):

| Tile | Label | Value |
|---|---|---|
| 1 | Controller | ESP32 |
| 2 (highlighted by default) | Lock | Electronic |
| 3 | Connection | Wi-Fi |
| 4 | Rate | `formatPeso(price_per_hour)/hr` |
| 5 | Status | Available / Not available |
| 6 | Location | the vault's `location` |

Tapping a tile moves the highlight. Add real hardware specs (size, max load, battery) only after the `vaults` table has columns for them.

The gallery strip from the reference is skipped (no images in the data). Add bottom padding to the scroll view equal to the action bar height.

### 5.6 Profile (`(app)/Profile.tsx`)

Job: check or change my security. Rows: `surface` bg, radius `card`, `line` border or none, 56px min height, `iconMuted` leading icons, `ink` titles, `ink3` detail. Two-factor row keeps its status `Chip` (ok/warn). Sign-out stays as `Alert.alert` (destructive confirmation) with a danger-variant `Button`. Avatar = `full` circle in `surfaceRaised`.

---

## 6. Motion

Use the existing Reanimated setup and the existing spring (`damping 18, stiffness 180, mass 1`).

| Interaction | Behaviour |
|---|---|
| Press on cards/buttons | scale 0.96–0.98, spring back |
| Screen content entrance | keep the existing single `FadeInDown.springify().damping(18)`; no per-element stagger |
| Carousel | snap per card; optional neighbour scale 0.95 |
| Bolt | unchanged (700ms hold, spring back on early release) |
| Skeleton | keep the slow pulse |

Respect reduce motion (`AccessibilityInfo.isReduceMotionEnabled` → skip entrance animations).

---

## 7. Accessibility floor

- Touch targets ≥ 44×44.
- Text contrast ≥ 4.5:1 using only `ink`, `ink2`, `ink3`, `onColor` and status `*Text` colours. `iconMuted` is for decorative icons only.
- White on `accent` is 3.7:1: use it only for large/bold text (labels at 18 Bold+).
- Every icon-only control needs `accessibilityLabel` (back, tab icons via `tabBarAccessibilityLabel`, round arrow).
- Status is never colour alone (wash + icon + text).
- Decorative layers (ghost text, diagonal band, hero shadow) are hidden from screen readers.
- Cap `maxFontSizeMultiplier` at ~1.3 on large titles and the hero timer.
- Visible focus/pressed state on every interactive element; keyboard avoiding stays in `FormScreen`.

---

## 8. Migration checklist (do in this order, run `npm run check` after each step)

1. `npx expo install expo-font @expo-google-fonts/urbanist`
2. Replace `src/theme/index.ts` with §3. Add the font loading + `StatusBar style="light"` + Stack `contentStyle` in `src/app/_layout.tsx`.
3. Fix the places that assume a light theme: `Button.tsx` (primary text → `onAccent`), `Bolt.tsx` (knob icon → `onAccent`), `app/index.tsx` (lock glyph → `onAccent`), `mfa-setup.tsx` (QR wrapper stays white).
4. Remove `fontWeight` next to themed text styles (`Chip.tsx`, `(app)/_layout.tsx`, `sign-in.tsx`, `sign-up.tsx`, `index.tsx`).
5. Restyle `TextField`, `CodeField`, `Chip` (add `onColor` tone), `Notice` check, tab bar (§5.1).
6. Add `IconButton`, `VaultCard`, `SpecTile`, `BottomActionBar`, `RoundArrowButton`.
7. Rebuild Home (§5.3), Vaults (§5.4), then add the detail route (§5.5) and the `useRent` hook.
8. Auth screens (§5.2), Profile (§5.6).
9. Grep for leftovers: `Colors.primary`, `Colors.silver*`, `Shadows.`, `Typography.` and migrate screen by screen, then delete the legacy aliases from the theme.

---

## 9. Do / Don't

**Do**
- Keep every screen on `bg`, layering with `surface` → `surfaceRaised` → `surfaceActive`.
- Bold white title over a muted second line.
- Use `accent` for the single primary action and the active tab only.
- Let colour cards and the vault image be the only loud elements.
- Show the next carousel card peeking at the edge.
- Keep honest empty, error and "not connected yet" states.

**Don't**
- Don't add light mode, white cards, or pure black.
- Don't add card shadows, gradients as decoration, or a second accent colour.
- Don't invent ratings, offers, dealers, photos or per-vault specs the database doesn't have.
- Don't build in-app payment forms or a fake success screen; hosted PayMongo + webhook stays.
- Don't use red/accent for the Locked state.
- Don't add controls (bell, search, filter) that do nothing.
- Don't use `fontWeight` with the custom font, or put small text on `accent`.
- Don't create signed-in routes outside `src/app/(app)/`.

---

## 10. Quick reference

```
BG #0E0F1A  SURFACE #161828  RAISED #1B1D2E  ACTIVE #2A2D4B
ACCENT #EA4E4A (labels 18 Bold+)  BLUE #0351E9  PURPLE #7F0DFF
INK #FFFFFF  INK2 #A9AEC6  INK3 #8087A5
Font: Urbanist (Gilroy-like), Bold titles, Regular muted subtitles
Spacing 4/8/16/24/32/48 · Radius 14 control / 20 card / 30 hero / 999 full
Icons: Ionicons outline, filled active tab only
Price: per HOUR, centavos → formatPeso · Payment: hosted PayMongo, server-confirmed
```
