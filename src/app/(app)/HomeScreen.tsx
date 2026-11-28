// src/app/(app)/HomeScreen.tsx
//
// Job: "See my vault and open it."  Hero: the rental card + the Bolt.
// Unlock is NOT wired to the ESP32 yet, so completing the hold shows an honest
// message instead of a fake success.

import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useAuth } from "@/context/AuthContext";
import { Bolt } from "@/components/Bolt";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { Notice } from "@/components/Notice";
import { Pulse, SkeletonBlock } from "@/components/Skeleton";
import { formatElapsed } from "@/lib/format";
import { ActiveRental } from "@/lib/parsers";
import { fetchActiveRental } from "@/lib/rentals";
import { Colors, Elevation, Radius, Spacing, Type } from "@/theme";

type LoadState = "loading" | "ready" | "error";

export default function Home() {
    const { user } = useAuth();
    const router = useRouter();

    const [rental, setRental] = useState<ActiveRental | null>(null);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [unlockMessage, setUnlockMessage] = useState<string | null>(null);
    const [now, setNow] = useState(() => Date.now());

    const load = useCallback(async () => {
        if (!user) return;
        setLoadState("loading");
        try {
            setRental(await fetchActiveRental(user.id));
            setLoadState("ready");
        } catch (e) {
            console.warn("Could not load active rental:", e instanceof Error ? e.message : e);
            setLoadState("error");
        }
    }, [user]);

    // Refetch whenever Home is focused (e.g. after paying on Vaults).
    useFocusEffect(
        useCallback(() => {
            setUnlockMessage(null);
            load();
        }, [load]),
    );

    // Keep the elapsed time fresh without hammering the UI.
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(id);
    }, []);

    const requestUnlock = () => {
        // TODO(ESP32): send the unlock command (edge function or Realtime) and
        // wait for the hardware to acknowledge before showing any success.
        setUnlockMessage("Unlock isn't connected to this vault yet, so nothing was opened.");
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.screenTitle}>Your vault</Text>

                {loadState === "loading" && (
                    <Pulse label="Loading your vault">
                        <View style={styles.card}>
                            <SkeletonBlock width="55%" height={20} />
                            <SkeletonBlock width="35%" height={14} marginTop={Spacing.sm} />
                            <SkeletonBlock width="60%" height={56} marginTop={Spacing.lg} />
                            <SkeletonBlock width="45%" height={14} marginTop={Spacing.lg} />
                        </View>
                        <SkeletonBlock width="100%" height={64} marginTop={Spacing.md} radius={Radius.full} />
                    </Pulse>
                )}

                {loadState === "error" && (
                    <Animated.View entering={FadeInDown.springify().damping(18)}>
                        <Notice tone="error" message="We couldn't load your vault. Check your connection and try again." />
                        <Button label="Try again" variant="secondary" onPress={load} />
                    </Animated.View>
                )}

                {loadState === "ready" && rental && (
                    <Animated.View entering={FadeInDown.springify().damping(18)}>
                        <View style={styles.card}>
                            <View style={styles.cardTop}>
                                <View style={styles.flex}>
                                    <Text style={styles.vaultName}>{rental.vaultName}</Text>
                                    {!!rental.vaultLocation && (
                                        <Text style={styles.vaultLocation}>{rental.vaultLocation}</Text>
                                    )}
                                </View>
                                {/* Locked is the safe state: neutral, never red. */}
                                <Chip label="Locked" icon="lock-closed" />
                            </View>

                            <View style={styles.heroBlock}>
                                <Text style={styles.heroNumber}>{formatElapsed(rental.startTime, now)}</Text>
                                <Text style={styles.heroLabel}>Rented for</Text>
                            </View>

                            <View style={styles.statusRow}>
                                <Ionicons name="wifi-outline" size={18} color={Colors.warnText} />
                                <Text style={styles.statusText}>This vault hasn't reported in yet.</Text>
                            </View>
                        </View>

                        <View style={styles.boltWrap}>
                            <Bolt onComplete={requestUnlock} />
                        </View>
                        {unlockMessage && (
                            <View style={styles.boltWrap}>
                                <Notice tone="error" message={unlockMessage} />
                            </View>
                        )}
                    </Animated.View>
                )}

                {loadState === "ready" && !rental && (
                    <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.emptyCard}>
                        <View style={styles.emptyIconWell}>
                            <Ionicons name="cube-outline" size={32} color={Colors.ink3} />
                        </View>
                        <Text style={styles.emptyTitle}>No vault yet.</Text>
                        <Text style={styles.emptyBody}>Pick one nearby and it's yours in a minute.</Text>
                        <Button label="Find a vault" onPress={() => router.push("/(app)/Vaults")} />
                    </Animated.View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: { flex: 1, backgroundColor: Colors.bg },
    content: { flex: 1, padding: Spacing.lg },
    screenTitle: { ...Type.title, marginTop: Spacing.md, marginBottom: Spacing.lg },

    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.card,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: Spacing.lg,
        ...Elevation.vault,
    },
    cardTop: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.md },
    vaultName: { ...Type.heading },
    vaultLocation: { ...Type.label, marginTop: Spacing.xs },

    heroBlock: { marginTop: Spacing.lg },
    heroNumber: { ...Type.hero },
    heroLabel: { ...Type.label, marginTop: Spacing.xs },

    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
        backgroundColor: Colors.warnWash,
        borderRadius: Radius.control,
        padding: Spacing.md,
        marginTop: Spacing.lg,
    },
    statusText: { ...Type.label, color: Colors.warnText, flex: 1 },
    boltWrap: { marginTop: Spacing.md },

    emptyCard: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.card,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: Spacing.xl,
        alignItems: "center",
    },
    emptyIconWell: {
        width: 64,
        height: 64,
        borderRadius: Radius.full,
        backgroundColor: Colors.bg,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.md,
    },
    emptyTitle: { ...Type.heading, marginBottom: Spacing.xs },
    emptyBody: { ...Type.body, textAlign: "center", marginBottom: Spacing.lg },
});
