// src/components/SpecTile.tsx
// Square spec tile. One tile at a time can be highlighted.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius, Spacing, Type } from "@/theme";

type Props = {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: string;
    size: number;
    highlighted?: boolean;
    onPress?: () => void;
};

export function SpecTile({ icon, label, value, size, highlighted = false, onPress }: Props) {
    return (
        <Pressable
            onPress={onPress}
            disabled={!onPress}
            accessibilityRole={onPress ? "button" : "text"}
            accessibilityLabel={`${label}: ${value}`}
            style={[
                styles.tile,
                { width: size, height: size },
                highlighted && styles.highlighted,
            ]}
        >
            <Ionicons name={icon} size={28} color={highlighted ? Colors.ink : Colors.iconMuted} />
            <View>
                <Text style={styles.label} numberOfLines={1}>
                    {label}
                </Text>
                <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                    {value}
                </Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    tile: {
        borderRadius: Radius.control,
        backgroundColor: Colors.surfaceRaised,
        padding: Spacing.sm + Spacing.xs,
        justifyContent: "space-between",
    },
    highlighted: { backgroundColor: Colors.surfaceActive },
    label: { ...Type.label, color: Colors.ink },
    value: { ...Type.label, fontSize: 12, lineHeight: 16 },
});
