// src/components/Notice.tsx
// Inline message for errors, waiting states and confirmations. Replaces
// Alert.alert for everything except destructive confirmations.
import { StyleSheet, Text } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius, Spacing, Type } from "@/theme";

export type NoticeTone = "error" | "warn" | "ok";

const TONES = {
    error: { bg: Colors.dangerWash, fg: Colors.dangerText, icon: "alert-circle-outline" },
    warn: { bg: Colors.warnWash, fg: Colors.warnText, icon: "time-outline" },
    ok: { bg: Colors.okWash, fg: Colors.okText, icon: "checkmark-circle-outline" },
} as const;

export function Notice({ tone, message }: { tone: NoticeTone; message: string }) {
    const t = TONES[tone];
    return (
        <Animated.View
            entering={FadeInDown.springify().damping(18)}
            style={[styles.box, { backgroundColor: t.bg }]}
            accessibilityRole={tone === "error" ? "alert" : undefined}
            accessibilityLiveRegion="polite"
        >
            <Ionicons name={t.icon} size={18} color={t.fg} />
            <Text style={[styles.text, { color: t.fg }]}>{message}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    box: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
        borderRadius: Radius.control,
        padding: Spacing.md,
        marginBottom: Spacing.md,
    },
    text: { ...Type.label, flex: 1 },
});
