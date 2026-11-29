// src/components/BottomActionBar.tsx
// Fixed bar at the bottom of a detail screen: price on the left, the one
// primary action on the right.
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/Button";
import { Colors, Radius, Spacing, Type } from "@/theme";

export const ACTION_BAR_HEIGHT = 96;

type Props = {
    caption: string;
    value: string;
    actionLabel: string;
    onAction: () => void;
    loading?: boolean;
    disabled?: boolean;
};

export function BottomActionBar({ caption, value, actionLabel, onAction, loading, disabled }: Props) {
    const insets = useSafeAreaInsets();
    return (
        <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
            <View style={styles.priceBlock}>
                <Text style={styles.caption}>{caption}</Text>
                <Text style={styles.value} numberOfLines={1}>
                    {value}
                </Text>
            </View>
            <View style={styles.action}>
                <Button label={actionLabel} onPress={onAction} loading={loading} disabled={disabled} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        minHeight: ACTION_BAR_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: Spacing.md,
        paddingTop: Spacing.md,
        paddingHorizontal: Spacing.lg,
        backgroundColor: Colors.surface,
        borderTopLeftRadius: Radius.card,
        borderTopRightRadius: Radius.card,
    },
    priceBlock: { flexShrink: 1 },
    caption: { ...Type.label, textTransform: "uppercase", letterSpacing: 0.5 },
    value: { ...Type.price, color: Colors.ink },
    action: { minWidth: 156 },
});
