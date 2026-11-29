// src/components/Backdrop.tsx
// Decorative blue/coral light streaks for welcome and auth screens (echoes the
// reference's car-body photo without needing an image asset). The parent must
// clip with overflow: "hidden".
import { StyleSheet, View } from "react-native";

export function Backdrop() {
    return (
        <View
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
        >
            <View style={[styles.streak, styles.blue]} />
            <View style={[styles.streak, styles.coral]} />
        </View>
    );
}

const styles = StyleSheet.create({
    streak: {
        position: "absolute",
        height: 1000,
        transform: [{ rotate: "18deg" }],
    },
    blue: { top: -200, left: -20, width: 220, backgroundColor: "rgba(3,81,233,0.2)" },
    coral: { top: -140, left: 210, width: 70, backgroundColor: "rgba(234,78,74,0.11)" },
});
