// src/components/Chip.tsx
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius, Spacing, Type } from "@/theme";

type Tone = "neutral" | "ok" | "warn";

const TONES = {
    neutral: { bg: Colors.bg, fg: Colors.ink },
    ok: { bg: Colors.okWash, fg: Colors.okText },
    warn: { bg: Colors.warnWash, fg: Colors.warnText },
} as const;

type Props = {
    label: string;
    tone?: Tone;
    icon?: keyof typeof Ionicons.glyphMap;
};

export function Chip({ label, tone = "neutral", icon }: Props) {
    const t = TONES[tone];
    return (
        <View style={[styles.chip, { backgroundColor: t.bg }]}>
            {icon && <Ionicons name={icon} size={14} color={t.fg} />}
            <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.xs,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
    },
    text: { ...Type.label, fontWeight: "600" },
});
