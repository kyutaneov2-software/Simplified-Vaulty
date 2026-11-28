# Vaulty — design.md

> Every screen reads this file first. Status: **PROPOSED, awaiting approval.**
> Items marked **[ASSUMPTION]** are my recommendations, not facts from the codebase. Items marked **[UNKNOWN]** need your input.
> No competitor research has been run yet, so nothing here claims to reflect other apps (see §3).

---

## 1. Product summary

Vaulty is a mobile app for renting, paying for, monitoring and unlocking physical ESP32-connected vaults, where people open the app to get one thing done: **get into their vault, or get a vault.**

## 2. Primary genre: **Quiet**

**User behavior:** opens the app to finish a task (find a vault → pay → unlock → check time left → leave). They are not here to browse, bond with a mascot, or study metrics.

**Why not the others**
- *Data:* the app shows a few numbers (price, time left) but nobody opens it to understand a trend.
- *Atmosphere / Character / Loud:* no immersive, habit, or self-expression behavior.

**Secondary features stay subordinate:** Profile and security settings are utility surfaces. They do not get their own visual genre.

**What Quiet means here:** neutral surfaces, one accent that marks *what matters now*, hierarchy from type size and weight, big numbers with small labels, generous space.

## 3. Design gap (the thing Vaulty owns)

**Hypothesis [ASSUMPTION, unverified by research]:** rental/locker/utility apps tend to read as generic "trust blue on white." Vaulty can own **physical certainty**: the app always makes the state of a real metal box legible, and the moment it changes feel mechanical and final.

- **Material:** brushed silver / steel (already in your "Silver + Blue" concept). Used as a quiet surface texture on the vault object only, never as page decoration.
- **Character:** none. A mascot would fail the character test; this is a Quiet app.

**Before this is final:** run research Steps 1–4 of the skill (leaders in smart-locker / parking / scooter-unlock / hotel-key apps) to confirm the gap is real. **[UNKNOWN: not yet done]**

## 4. Color tokens

One neutral direction, **one accent**, and status colors that each have a single defined meaning.

### Light (default)

| Token | Hex | Role | Contrast (computed) |
|---|---|---|---|
| `bg` | `#F1F5F9` | App background (current `silverLight`) | — |
| `surface` | `#FFFFFF` | Cards, inputs | — |
| `line` | `#CBD5E1` | Borders, dividers (current `silver`) | decorative only |
| `ink` | `#0F172A` | Primary text, hero numbers | high |
| `ink-2` | `#475569` | Secondary text, captions | 6.92 on `bg` |
| `ink-3` | `#5B6B80` | Tertiary labels on white | 5.44 on `surface` |
| `accent` | `#2563EB` | The one thing that matters now: primary button, active tab, "ready to unlock" | white on it 5.17 |
| `accent-text` | `#1D4ED8` | Accent used as text/links | 6.70 on `surface` |
| `accent-wash` | `#DBEAFE` | Accent tinted background (selected, icon wells) | — |
| `ok-text` / `ok-wash` | `#047857` / `#ECFDF5` | "Verified", "Connected" | 5.48 on `surface` |
| `warn-text` / `warn-wash` | `#B45309` / `#FEF3C7` | "Waiting for vault", "Ending soon" | **[UNKNOWN: verify]** |
| `danger-text` / `danger-wash` | `#B91C1C` / `#FEE2E2` | Errors and destructive actions **only** | 6.47 on `surface` |

### Dark **[ASSUMPTION]**
`app.json` sets `userInterfaceStyle: "automatic"` but the theme is light-only, so dark-mode phones currently get a light UI with a dark status bar. Either add these tokens or lock the app to light.

| Token | Hex |
|---|---|
| `bg` | `#0B1220` |
| `surface` | `#111A2E` |
| `line` | `#243049` |
| `ink` | `#E2E8F0` (15.19 on `bg`) |
| `ink-2` | `#94A3B8` (7.30 on `bg`) |
| `accent` | `#60A5FA` (7.36 on `bg`) |

### Semantic rule that changes current behavior
**Locked is the safe state, not an error.** Locked = `ink` + lock icon on neutral. Red appears only when something is wrong or destructive. Accent appears when the user can act (unlock now).

## 5. Typography

**One family [ASSUMPTION]:** Inter (via `@expo-google-fonts/inter`) for everything, with tabular numerals on price, time, and codes. If you'd rather avoid a font dependency, use the platform system font and still apply this scale. **[UNKNOWN: your call]**

| Style | Size / line | Weight | Use |
|---|---|---|---|
| `hero` | 56 / 60 | 700 | The one number or state on a screen (time left, "Unlocked") |
| `title` | 28 / 34 | 700 | Screen titles |
| `heading` | 18 / 24 | 600 | Card titles, vault names |
| `body` | 16 / 24 | 400 | Paragraphs, inputs |
| `label` | 13 / 18 | 500 | Small labels over big numbers; section headers (no all-caps tracking) |
| `code` | 32 / 40 | 600, tabular, +8 tracking | 6-digit TOTP entry |

Current theme uses weight `"900"` for h1 and mixes `bold` / `"600"` / `"normal"` ad hoc. Collapse to 400 / 500 / 600 / 700.

## 6. Spacing scale

`4 / 8 / 16 / 24 / 32` (tokens `xs, sm, md, lg, xl`).
Documented exception: `48` is allowed for top-of-screen breathing room on welcome/auth only. Remove one-offs currently in code: `40`, `60`, `15`, `10`, `6`, `12` margins/paddings that are not on the scale.

## 7. Radius system

Three tokens only.

| Token | px | Applies to |
|---|---|---|
| `r-control` | 12 | Buttons, inputs, icon wells, status chips' inner shapes |
| `r-card` | 16 | Cards, sheets, the vault object |
| `r-full` | 999 | Pills, avatars, status badges |

Current code uses 10, 12, 15, 16, 20, 40, 50, 60 and 70. Collapse to the three above.

## 8. Motion rules

- **Intent:** motion confirms that something *physical* happened. Nothing appears from nowhere.
- **Spring:** one shared spring for UI (`damping ≈ 18, stiffness ≈ 180`, tuned in device testing), slight overshoot then settle. Use `react-native-reanimated` (already a dependency, currently unused).
- **Durations:** state changes 200–300 ms; the unlock moment may run up to ~700 ms. Press feedback ≤ 100 ms.
- **Allowed:** card entry (fade + 8px rise, springs), status chip crossfade, number changes, the unlock bolt (§11).
- **Not allowed:** linear slides, looping decoration, bounce on errors.
- **Reduce motion:** respect the OS setting; fall back to crossfade.
- **Haptics [ASSUMPTION]:** one light haptic on press, one success haptic on unlock. (Needs `expo-haptics`.)

## 9. Icon style

One set: **Ionicons** (already in use). Outline for inactive/neutral, filled for active/selected. 20 px in rows, 24 px in tabs, 64 px max in empty/success states. No emoji in the UI. (Remove emoji from README headings if you want the repo to match the brand.)

## 10. Voice

**Attributes:** calm · specific · plain.
It talks like a locker attendant who knows exactly what's going on: short sentences, no hype, no "oops!".

**Example lines**
1. Home, vault rented: **"Locker 4 is locked. 1h 12m left."**
2. Home, nothing rented: **"No vault yet. Pick one nearby and it's yours in a minute."**
3. Payment success: **"Paid. Locker 4 is yours until 3:40 PM."**
4. Waiting on hardware: **"Locker 4 hasn't answered yet. We'll keep trying, you don't need to stay on this screen."**
5. Wrong 2FA code: **"That code didn't match. Codes refresh every 30 seconds, so try the new one."**

Replace: "Welcome to your vault dashboard," "Select a smart locker to rent," "Payment Successful," "Checking status...," "Verified User" (when it's static).

## 11. Signature moment — **The Bolt**

**Hold to unlock.** The primary action on an active rental is a press-and-hold control shaped like a bolt in a strike plate. Holding drives the bolt across; on completion it retracts with a spring settle, the chip crossfades **Locked → Unlocked**, one success haptic fires, and the accent color floods the vault object once, then relaxes.

- Why it fits Quiet: one calm object, one clear action, one memorable payoff.
- Why hold instead of tap: unlocking a real box should feel deliberate and prevents accidental opens.
- **Dependency:** the unlock is only honest once the ESP32 acknowledges the command. Until then, the final beat must wait for the hardware confirmation (see "waiting" state below). Do not animate success before confirmation.

## 12. State design

| State | Look | Sound |
|---|---|---|
| **Empty (no rental)** | Quiet vault object outline on `bg`, one accent button "Find a vault" | "No vault yet. Pick one nearby and it's yours in a minute." |
| **Empty (no vaults available)** | Same object, `ink-2` text, pull-to-refresh hint | "All vaults are taken right now. Pull down to check again." |
| **Loading** | Skeleton of the real card (same size, `line` blocks, slow 1.2 s fade). No spinner-on-blank screens. | No copy unless > 3 s: "Still looking…" |
| **Waiting for hardware** | Chip in `warn-*`, bolt in half-state, subtle breathing | "Locker 4 hasn't answered yet. We'll keep trying." |
| **Error** | Inline card in `danger-wash`, never a system `Alert`, with one recovery button | State what happened + next step, e.g. "We couldn't reach the payment page. Check your connection and try again." |
| **Success: payment** | Full-width confirmation card, vault object settles, accent used once | "Paid. Locker 4 is yours until 3:40 PM." |
| **Success: unlocked** | The Bolt (§11) | "Unlocked. Locker 4 relocks when you close it." **[UNKNOWN: depends on hardware behavior]** |
| **Success: 2FA enabled** | Shield on `ok-wash`, one-line summary, one button | "Two-factor is on. You'll enter a code each time you sign in." |

## 13. Widget and notification guidance

Relevant, because the value ("how long do I have, can I open it") is glanceable.

**Widget (design this first)**
- One thing: **time left** as the hero number, vault name as label.
- One action: "Unlock" (opens app straight to the Bolt).
- States: no rental → "Find a vault"; ending soon → `warn` tint.

**Notifications**
- "Locker 4 ends in 15 minutes. Extend or head over."
- "Payment received for Locker 4. It's ready."
- Never: "Don't forget to check Vaulty!"
- Only send when something changed or a deadline is near. **[UNKNOWN: requires expo-notifications + rental end_time, neither exists yet.]**

## 14. Do / Don't

**Do**
- Give every screen one job and one hero element.
- Use `accent` only for "what matters now."
- Use tokens for every color, radius, spacing, and type style.
- Show real lock state and connection state on the rental card.
- Design errors and waiting states as real UI.

**Don't**
- Don't use red for "Locked."
- Don't use `ink-3` or lighter for text people must read.
- Don't add gradients, shadows, or tinted badges that don't carry meaning. (Replace per-element shadows with one `line` border; keep a soft shadow only on the vault object.)
- Don't use `Alert.alert` for success, errors, or confirmations except destructive confirms like Sign Out.
- Don't put a static "Verified User" badge on every profile; show real MFA state or nothing.
- Don't invent new radii, font weights, or spacing values per screen.

---

## Appendix A — Screen jobs (current routes)

| Screen | Job | Hero element |
|---|---|---|
| Welcome (`index`) | Get a new user into sign-up in one tap | App name + one-line promise |
| Sign in / Sign up | Get in | Email field → primary button |
| MFA challenge | Prove it's you | The 6-digit entry |
| MFA setup | Turn on 2FA in two steps | The QR code, then the code entry |
| **Home** | **See my vault and open it** | **Rental card + the Bolt** |
| Vaults | Pick one and pay | Price on each card |
| Profile | Check or change my security | The 2FA row |

## Appendix C — Implementation notes

- Tokens live in `src/theme/index.ts`; shared UI in `src/components/` (Button, TextField, CodeField, Notice, Chip, Skeleton, FormScreen, Bolt).
- Light only: `app.json` sets `userInterfaceStyle: "light"`. The dark tokens above are not implemented.
- System font (no custom font dependency).
- Not done yet: haptics (`expo-haptics`), widget, notifications, app icon / splash artwork (still Expo defaults), the real unlock command.

## Appendix B — Token file (drop-in replacement for `src/theme/index.ts`, sketch)

```ts
export const Colors = {
  bg: "#F1F5F9", surface: "#FFFFFF", line: "#CBD5E1",
  ink: "#0F172A", ink2: "#475569", ink3: "#5B6B80",
  accent: "#2563EB", accentText: "#1D4ED8", accentWash: "#DBEAFE",
  okText: "#047857", okWash: "#ECFDF5",
  warnText: "#B45309", warnWash: "#FEF3C7",
  dangerText: "#B91C1C", dangerWash: "#FEE2E2",
} as const;
export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const Radius  = { control: 12, card: 16, full: 999 } as const;
```
