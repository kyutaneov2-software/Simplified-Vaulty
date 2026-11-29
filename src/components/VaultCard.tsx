// src/components/VaultCard.tsx
// One vault in the "Choose a vault" carousel.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CardColor, ColorCard } from "@/components/ColorCard";
import { Chip } from "@/components/Chip";
import { VaultArt } from "@/components/VaultArt";
import { formatPeso } from "@/lib/format";
import { Colors, Spacing, Type } from "@/theme";

type Props = {
    name: string;
    location: string;
    /** Integer centavos, or null when no price is set. */
    pricePerHour: number | null;
    color: CardColor;
    width: number;
    onPress: () => void;
};

export function VaultCard({ name, location, pricePerHour, color, width, onPress }: Props) {
    const price = pricePerHour !== null ? formatPeso(pricePerHour) : "Not set";
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`${name}${location ? `, ${location}` : ""}. ${price} per hour. View details`}
            style={({ pressed }) => [{ width }, pressed && styles.pressed]}
        >
            <ColorCard color={color} ghostText={name} style={styles.card}>
                <View style={styles.top}>
                    <View style={styles.flex}>
                        <Text style={Type.cardTitle} numberOfLines={1}>
                            {name}
                        </Text>
                        {!!location && (
                            <Text style={Type.cardSub} numberOfLines={1}>
                                {location}
                            </Text>
                        )}
                    </View>
                    <Chip label="Available" tone="onColor" />
                </View>

                <View style={styles.art}>
                    <VaultArt size={150} variant="onColor" />
                </View>

                <View style={styles.bottom}>
                    <View>
                        <Text style={styles.perHour}>PER HOUR</Text>
                        <Text style={Type.price}>{price}</Text>
                    </View>
                    <View style={styles.details}>
                        <Text style={styles.detailsText}>View details</Text>
                        <Ionicons name="chevron-forward" size={14} color={Colors.onColorMuted} />
                    </View>
                </View>
            </ColorCard>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    pressed: { transform: [{ scale: 0.98 }] },
    card: { minHeight: 400, justifyContent: "space-between" },
    top: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
    art: { alignItems: "center" },
    bottom: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
    perHour: { ...Type.label, color: Colors.onColorMuted, letterSpacing: 0.5 },
    details: { flexDirection: "row", alignItems: "center", gap: Spacing.xs, paddingBottom: Spacing.xs },
    detailsText: { ...Type.label, color: Colors.onColorMuted },
});
