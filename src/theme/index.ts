// src/theme/index.ts
//
// Vaulty theme — implements design.md (genre: Quiet).
// One neutral direction, ONE accent ("what matters now"), and status colors
// that each have a single meaning. Locked is the safe state, never red.
//
// New code should use: Colors.bg/surface/line/ink/ink2/ink3/accent*/ok*/warn*/danger*,
// Spacing, Radius, Type, Elevation.
// Legacy names (primary, silver, text, error, Typography, Shadows...) are kept as
// aliases so screens that have not been migrated yet keep compiling.

export const Colors = {
    // ---- design.md tokens -------------------------------------------------
    bg: "#F1F5F9",
    surface: "#FFFFFF",
    line: "#CBD5E1",

    ink: "#0F172A",
    ink2: "#475569", // 6.92:1 on bg
    ink3: "#5B6B80", // 5.44:1 on surface

    accent: "#2563EB", // white on it: 5.17:1
    accentText: "#1D4ED8", // as text on surface: 6.70:1
    accentWash: "#DBEAFE",

    okText: "#047857",
    okWash: "#ECFDF5",
    warnText: "#B45309", // contrast not yet verified (see design.md)
    warnWash: "#FEF3C7",
    dangerText: "#B91C1C",
    dangerWash: "#FEE2E2",

    // ---- legacy aliases (migrate screen by screen, then delete) -----------
    primary: "#2563EB",
    primaryDark: "#1D4ED8",
    primaryLight: "#DBEAFE",
    silver: "#CBD5E1",
    silverDark: "#5B6B80", // was #94A3B8 (2.56:1 on white); now matches ink3
    silverLight: "#F1F5F9",
    white: "#FFFFFF",
    text: "#0F172A",
    textMuted: "#475569", // was #64748B; now matches ink2
    success: "#047857", // was #10B981 (2.41:1 on its wash)
    error: "#B91C1C", // was #EF4444
    warning: "#B45309", // was #F59E0B (2.15:1 on white)
} as const;

// 4 / 8 / 16 / 24 / 32. 48 is a documented exception for top-of-screen
// breathing room on welcome/auth only.
export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
} as const;

// Three radii only.
export const Radius = {
    control: 12, // buttons, inputs, icon wells
    card: 16, // cards, sheets, the vault object
    full: 999, // pills, avatars, badges
} as const;

// One family. System font for now (no extra dependency); swap `family` here
// if you later add Inter. Weights limited to 400 / 500 / 600 / 700.
const family = undefined; // platform default

export const Type = {
    hero: { fontFamily: family, fontSize: 56, lineHeight: 60, fontWeight: "700" as const, color: Colors.ink, fontVariant: ["tabular-nums" as const] },
    title: { fontFamily: family, fontSize: 28, lineHeight: 34, fontWeight: "700" as const, color: Colors.ink },
    heading: { fontFamily: family, fontSize: 18, lineHeight: 24, fontWeight: "600" as const, color: Colors.ink },
    body: { fontFamily: family, fontSize: 16, lineHeight: 24, fontWeight: "400" as const, color: Colors.ink2 },
    label: { fontFamily: family, fontSize: 13, lineHeight: 18, fontWeight: "500" as const, color: Colors.ink2 },
    code: { fontFamily: family, fontSize: 32, lineHeight: 40, fontWeight: "600" as const, color: Colors.ink, letterSpacing: 8, fontVariant: ["tabular-nums" as const] },
} as const;

// Legacy typography (kept so existing screens compile). Weights normalised.
export const Typography = {
    h1: { fontSize: 32, fontWeight: "700" as const, color: Colors.text },
    h2: { fontSize: 24, fontWeight: "700" as const, color: Colors.text },
    h3: { fontSize: 18, fontWeight: "600" as const, color: Colors.text },
    body: { fontSize: 16, color: Colors.textMuted, lineHeight: 24 },
    caption: { fontSize: 14, color: Colors.silverDark },
} as const;

// design.md: one `line` border instead of shadows. A soft shadow is allowed
// only on the vault object (Elevation.vault).
export const Elevation = {
    vault: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 4,
    },
} as const;

// Legacy shadows (unmigrated screens).
export const Shadows = {
    card: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    button: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
} as const;
