// src/components/IconButton.tsx
// 44x44 rounded-square icon button (back, and future header actions).
// Only add one where it does something.
import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius } from "@/theme";

type Props = {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    accessibilityLabel: string;
};

export function IconButton({ icon, onPress, accessibilityLabel }: Props) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            style={({ pressed }) => [styles.base, pressed && styles.pressed]}
        >
            <Ionicons name={icon} size={20} color={Colors.ink} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        width: 44,
        height: 44,
        borderRadius: Radius.control,
        backgroundColor: Colors.surfaceRaised,
        alignItems: "center",
        justifyContent: "center",
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.95 }] },
});
