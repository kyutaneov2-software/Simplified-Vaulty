// src/app/index.tsx
// Job: get a new person into sign-up in one tap.  Hero: the promise.
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Button } from "@/components/Button";
import { Colors, Elevation, Radius, Spacing, Type } from "@/theme";

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.hero}>
                    <View style={styles.vaultObject}>
                        <Ionicons name="lock-closed" size={32} color={Colors.surface} />
                    </View>
                    <Text style={styles.title}>Your vault, one hold away.</Text>
                    <Text style={styles.subtitle}>
                        Rent a smart locker, pay, and open it from your phone.
                    </Text>
                </Animated.View>

                <View>
                    <Button label="Get started" onPress={() => router.push("/(auth)/sign-up")} />
                    <View style={styles.footerRow}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <Link href="/(auth)/sign-in" accessibilityRole="link" style={styles.link}>
                            Sign in
                        </Link>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    content: { flex: 1, padding: Spacing.lg, justifyContent: "space-between" },
    hero: { marginTop: Spacing.xxl },
    vaultObject: {
        width: 72,
        height: 72,
        borderRadius: Radius.card,
        backgroundColor: Colors.accent,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.lg,
        ...Elevation.vault,
    },
    title: { ...Type.title, fontSize: 36, lineHeight: 42 },
    subtitle: { ...Type.body, marginTop: Spacing.md },
    footerRow: { flexDirection: "row", justifyContent: "center", marginTop: Spacing.lg },
    footerText: { ...Type.label, fontSize: 15 },
    link: { ...Type.label, fontSize: 15, color: Colors.accentText, fontWeight: "600" },
});
