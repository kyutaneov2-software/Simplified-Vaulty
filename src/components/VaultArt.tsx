// src/components/VaultArt.tsx
// Drawn stand-in for a product photo: a vault body with a coral lock, plus a
// soft contact shadow. Replace with a real image later without touching callers.
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/theme";

type Props = {
    size?: number;
    /** "onColor" sits on a saturated card; "onDark" sits on the app background. */
    variant?: "onDark" | "onColor";
};

export function VaultArt({ size = 140, variant = "onDark" }: Props) {
    const bodyW = size;
    const bodyH = Math.round(size * 0.82);
    const innerW = Math.round(size * 0.8);
    const innerH = Math.round(bodyH * 0.76);
    const lock = Math.round(size * 0.34);
    const dot = Math.max(4, Math.round(size * 0.04));

    return (
        <View
            style={{ width: bodyW, alignItems: "center" }}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
        >
            <View
                style={[
                    styles.body,
                    {
                        width: bodyW,
                        height: bodyH,
                        borderRadius: Math.round(size * 0.16),
                        backgroundColor: variant === "onColor" ? "rgba(14,15,26,0.5)" : Colors.surfaceActive,
                    },
                ]}
            >
                <View
                    style={[
                        styles.inner,
                        { width: innerW, height: innerH, borderRadius: Math.round(size * 0.1) },
                    ]}
                >
                    <View
                        style={[
                            styles.lock,
                            { width: lock, height: lock, borderRadius: lock / 2 },
                        ]}
                    >
                        <Ionicons name="lock-closed" size={Math.round(lock * 0.5)} color={Colors.onAccent} />
                    </View>
                    <View style={[styles.dots, { marginTop: Math.round(size * 0.08), gap: dot }]}>
                        {[0, 1, 2].map((i) => (
                            <View
                                key={i}
                                style={{
                                    width: dot,
                                    height: dot,
                                    borderRadius: dot / 2,
                                    backgroundColor: "rgba(255,255,255,0.35)",
                                }}
                            />
                        ))}
                    </View>
                </View>
            </View>
            <View
                style={{
                    width: Math.round(size * 0.8),
                    height: Math.max(8, Math.round(size * 0.07)),
                    borderRadius: 999,
                    marginTop: Math.round(size * 0.06),
                    backgroundColor: "rgba(0,0,0,0.35)",
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    body: {
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.14)",
    },
    inner: {
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.12)",
    },
    lock: {
        backgroundColor: Colors.accent,
        alignItems: "center",
        justifyContent: "center",
    },
    dots: { flexDirection: "row" },
});
