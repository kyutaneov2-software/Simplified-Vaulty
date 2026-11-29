// src/theme/index.ts
//
// Vaulty theme: dark premium reskin (see design.md).
// Near-black navy surfaces stepped by tone, saturated colour cards, and ONE
// coral action colour. Status colours each keep a single meaning, and Locked
// is the safe state, never red.
//
// New code should use: Colors.bg/surface/surfaceRaised/surfaceActive/line/ink/
// ink2/ink3/accent*/blue/purple/ok*/warn*/danger*, Spacing, Radius, Type, fonts.
// Legacy names (primary, silver, text, error, Typography, Shadows...) are kept
// as aliases so unmigrated code keeps compiling.

export const Colors = {
    // ---- surfaces ---------------------------------------------------------
    bg: "#0E0F1A",
    surface: "#161828",
    surfaceRaised: "#1B1D2E",
    surfaceActive: "#2A2D4B",
    line: "rgba(255,255,255,0.08)",

    // ---- text -------------------------------------------------------------
    ink: "#FFFFFF",
    ink2: "#A9AEC6", // body text
    ink3: "#8087A5", // labels, placeholders (>= 4.5:1 on bg and surface)
    iconMuted: "#4F5470", // decorative icon strokes only, never text

    // ---- the one action colour -------------------------------------------
    accent: "#EA4E4A",
    onAccent: "#FFFFFF", // 3.7:1: large/bold text only (18px bold+)
    accentText: "#FF8581",
    accentWash: "rgba(234,78,74,0.14)",

    // ---- colour cards -----------------------------------------------------
    blue: "#0351E9",
    blueText: "#5B8CFF",
    purple: "#7F0DFF",
    onColor: "#FFFFFF",
    onColorMuted: "rgba(255,255,255,0.7)",
    ghost: "rgba(255,255,255,0.04)",

    // ---- status (one meaning each) ---------------------------------------
    okText: "#34D399",
    okWash: "rgba(52,211,153,0.12)",
    warnText: "#FBBF24",
    warnWash: "rgba(251,191,36,0.12)",
    dangerText: "#FF7A93",
    dangerWash: "rgba(255,122,147,0.12)",

    // ---- legacy aliases (migrate screen by screen, then delete) ----------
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

export const Radius = {
    control: 14, // buttons, inputs, icon buttons, spec tiles
    card: 20, // surface cards, sheets
    hero: 30, // colour cards
    full: 999, // pills, avatars, circles
} as const;

// One family, one name per weight (React Native custom-font requirement).
// Urbanist is a free stand-in for Gilroy. To use licensed Gilroy, change these
// five strings (and the useFonts call in src/app/_layout.tsx) and nothing else.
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

// Legacy typography (unmigrated code).
export const Typography = {
    h1: { fontFamily: fonts.bold, fontSize: 32, color: Colors.text },
    h2: { fontFamily: fonts.bold, fontSize: 24, color: Colors.text },
    h3: { fontFamily: fonts.semibold, fontSize: 18, color: Colors.text },
    body: { fontFamily: fonts.regular, fontSize: 16, color: Colors.textMuted, lineHeight: 24 },
    caption: { fontFamily: fonts.regular, fontSize: 14, color: Colors.silverDark },
} as const;

// Depth comes from surface tone steps, not shadows. The only shadow is on the
// vault object.
export const Elevation = {
    vault: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 8,
    },
} as const;

// Legacy shadows (unmigrated code).
export const Shadows = {
    card: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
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
