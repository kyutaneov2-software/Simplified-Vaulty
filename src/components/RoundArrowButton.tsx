// src/components/RoundArrowButton.tsx
// The big coral circle with a thin arrow (sign-in). Needs an accessibility
// label because it has no text.
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius } from "@/theme";

type Props = {
    onPress: () => void;
    accessibilityLabel: string;
    loading?: boolean;
    disabled?: boolean;
};

export function RoundArrowButton({ onPress, accessibilityLabel, loading = false, disabled = false }: Props) {
    const inactive = disabled || loading;
    return (
        <Pressable
            onPress={onPress}
            disabled={inactive}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled: inactive, busy: loading }}
            style={({ pressed }) => [styles.base, pressed && styles.pressed, disabled && styles.disabled]}
        >
            {loading ? (
                <ActivityIndicator color={Colors.onAccent} />
            ) : (
                <Ionicons name="arrow-forward" size={28} color={Colors.onAccent} />
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        width: 72,
        height: 72,
        borderRadius: Radius.full,
        backgroundColor: Colors.accent,
        alignItems: "center",
        justifyContent: "center",
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.95 }] },
    disabled: { opacity: 0.5 },
});
