// src/components/Button.tsx
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { Colors, Radius, Spacing, Type } from "@/theme";

type Variant = "primary" | "secondary" | "danger";

type Props = {
    label: string;
    onPress: () => void;
    variant?: Variant;
    loading?: boolean;
    disabled?: boolean;
};

export function Button({ label, onPress, variant = "primary", loading = false, disabled = false }: Props) {
    const inactive = disabled || loading;
    // White on the coral accent is 3.7:1, so primary labels stay 18px bold
    // (large text) and never get smaller.
    const textColor =
        variant === "primary" ? Colors.onAccent : variant === "danger" ? Colors.dangerText : Colors.ink;

    return (
        <Pressable
            onPress={onPress}
            disabled={inactive}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled: inactive, busy: loading }}
            style={({ pressed }) => [
                styles.base,
                variant === "primary" && styles.primary,
                variant === "secondary" && styles.secondary,
                variant === "danger" && styles.danger,
                pressed && styles.pressed,
                disabled && styles.disabled,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={textColor} />
            ) : (
                <Text style={[styles.label, { color: textColor }]}>{label}</Text>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        minHeight: 56,
        paddingHorizontal: Spacing.lg,
        borderRadius: Radius.control,
        alignItems: "center",
        justifyContent: "center",
    },
    primary: { backgroundColor: Colors.accent },
    secondary: { backgroundColor: Colors.surfaceRaised, borderWidth: 1, borderColor: Colors.line },
    danger: { backgroundColor: Colors.dangerWash },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
    disabled: { opacity: 0.5 },
    label: { ...Type.heading, fontSize: 18, lineHeight: 24 },
});
