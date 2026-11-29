// src/components/ColorCard.tsx
// Saturated rounded card with a ghost watermark and a faint diagonal band.
// Shared by the vault carousel (Vaults) and the active rental (Home).
import { ReactNode } from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { Colors, fonts, Radius, Spacing } from "@/theme";

export type CardColor = "blue" | "purple";
export const CARD_COLORS: CardColor[] = ["blue", "purple"];

const FILL = { blue: Colors.blue, purple: Colors.purple } as const;

type Props = {
    color: CardColor;
    /** Big low-opacity word behind the content. Decorative only. */
    ghostText?: string;
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
};

export function ColorCard({ color, ghostText, children, style }: Props) {
    return (
        <View style={[styles.card, { backgroundColor: FILL[color] }, style]}>
            <View pointerEvents="none" style={styles.band} />
            {!!ghostText && (
                <Text
                    style={styles.ghost}
                    numberOfLines={1}
                    allowFontScaling={false}
                    accessible={false}
                    importantForAccessibility="no"
                >
                    {ghostText}
                </Text>
            )}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.hero,
        padding: Spacing.lg,
        overflow: "hidden",
    },
    band: {
        position: "absolute",
        left: -60,
        bottom: 40,
        width: 420,
        height: 120,
        backgroundColor: "rgba(255,255,255,0.06)",
        transform: [{ rotate: "-20deg" }],
    },
    ghost: {
        position: "absolute",
        top: 72,
        left: -6,
        fontFamily: fonts.bold,
        fontSize: 96,
        lineHeight: 104,
        color: Colors.ghost,
    },
});
