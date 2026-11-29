// src/app/index.tsx
// Job: get a new person into sign-up in one tap.  Hero: the promise.
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Backdrop } from "@/components/Backdrop";
import { Button } from "@/components/Button";
import { VaultArt } from "@/components/VaultArt";
import { Colors, fonts, Spacing, Type } from "@/theme";

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <Backdrop />
            <View style={styles.content}>
                <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.hero}>
                    <View style={styles.art}>
                        <VaultArt size={132} variant="onDark" />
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
    container: { flex: 1, backgroundColor: Colors.bg, overflow: "hidden" },
    content: { flex: 1, padding: Spacing.lg, justifyContent: "space-between" },
    hero: { marginTop: Spacing.xxl },
    art: { marginBottom: Spacing.xl },
    title: { ...Type.display, fontSize: 40, lineHeight: 46 },
    subtitle: { ...Type.body, marginTop: Spacing.md },
    footerRow: { flexDirection: "row", justifyContent: "center", marginTop: Spacing.lg },
    footerText: { ...Type.label, fontSize: 15 },
    link: { ...Type.label, fontSize: 15, color: Colors.accentText, fontFamily: fonts.semibold },
});
