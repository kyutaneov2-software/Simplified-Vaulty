// src/app/(app)/HomeScreen.tsx
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useAuth } from "@/context/AuthContext";
import { Bolt } from "@/components/Bolt";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { ColorCard } from "@/components/ColorCard";
import { Notice } from "@/components/Notice";
import { Pulse, SkeletonBlock } from "@/components/Skeleton";
import { formatElapsed } from "@/lib/format";
import { ActiveRental } from "@/lib/parsers";
import { fetchActiveRental, waitForActiveRental } from "@/lib/rentals";
import { Colors, Elevation, Radius, Spacing, Type } from "@/theme";

type LoadState = "loading" | "ready" | "error";

export default function Home() {
    const { user } = useAuth();
    const router = useRouter();

    // 1. Read the justPaid flag from the deep link
    const { justPaid } = useLocalSearchParams<{ justPaid?: string }>();

    const [rental, setRental] = useState<ActiveRental | null>(null);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [unlockMessage, setUnlockMessage] = useState<string | null>(null);
    const [now, setNow] = useState(() => Date.now());

    // 2. Add confirming state
    const [isConfirming, setIsConfirming] = useState(justPaid === "1");

    const load = useCallback(async () => {
        if (!user) return;
        setLoadState("loading");
        try {
            if (isConfirming) {
                // 3. Wait for the webhook if we just paid
                const newRental = await waitForActiveRental(user.id, {
                    attempts: 15,
                    intervalMs: 2000,
                });
                setRental(newRental);
                setIsConfirming(false);
            } else {
                setRental(await fetchActiveRental(user.id));
            }
            setLoadState("ready");
        } catch (e) {
            console.warn(
                "Could not load active rental:",
                e instanceof Error ? e.message : e,
            );
            setLoadState("error");
            setIsConfirming(false);
        }
    }, [user, isConfirming]);

    // Refetch whenever Home is focused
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
        setUnlockMessage(
            "Unlock isn't connected to this vault yet, so nothing was opened.",
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.screenTitle}>Your vault</Text>

                {loadState === "loading" && (
                    <Pulse label="Loading your vault">
                        <SkeletonBlock
                            width="100%"
                            height={240}
                            radius={Radius.hero}
                        />
                        <SkeletonBlock
                            width="100%"
                            height={64}
                            marginTop={Spacing.md}
                            radius={Radius.full}
                        />
                    </Pulse>
                )}

                {loadState === "error" && (
                    <Animated.View
                        entering={FadeInDown.springify().damping(18)}
                    >
                        <Notice
                            tone="error"
                            message="We couldn't load your vault. Check your connection and try again."
                        />
                        <Button
                            label="Try again"
                            variant="secondary"
                            onPress={load}
                        />
                    </Animated.View>
                )}

                {loadState === "ready" && rental && (
                    <Animated.View
                        entering={FadeInDown.springify().damping(18)}
                    >
                        <ColorCard
                            color="blue"
                            ghostText={rental.vaultName}
                            style={styles.card}
                        >
                            <View style={styles.cardTop}>
                                <View style={styles.flex}>
                                    <Text
                                        style={Type.cardTitle}
                                        numberOfLines={1}
                                    >
                                        {rental.vaultName}
                                    </Text>
                                    {!!rental.vaultLocation && (
                                        <Text
                                            style={Type.cardSub}
                                            numberOfLines={1}
                                        >
                                            {rental.vaultLocation}
                                        </Text>
                                    )}
                                </View>
                                <Chip
                                    label="Locked"
                                    icon="lock-closed"
                                    tone="onColor"
                                />
                            </View>

                            <View style={styles.heroBlock}>
                                <Text
                                    style={styles.heroNumber}
                                    maxFontSizeMultiplier={1.3}
                                >
                                    {formatElapsed(rental.startTime, now)}
                                </Text>
                                <Text style={styles.heroLabel}>Rented for</Text>
                            </View>
                        </ColorCard>

                        <View style={styles.statusRow}>
                            <Ionicons
                                name="wifi-outline"
                                size={18}
                                color={Colors.warnText}
                            />
                            <Text style={styles.statusText}>
                                This vault hasn't reported in yet.
                            </Text>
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

                {/* 4. The Confirming UI */}
                {loadState === "ready" && !rental && isConfirming && (
                    <Animated.View
                        entering={FadeInDown.springify().damping(18)}
                    >
                        <Notice
                            tone="warn"
                            message="Confirming your payment... This can take a few seconds."
                        />
                        <SkeletonBlock
                            width="100%"
                            height={240}
                            radius={Radius.hero}
                            marginTop={Spacing.md}
                        />
                    </Animated.View>
                )}

                {loadState === "ready" && !rental && !isConfirming && (
                    <Animated.View
                        entering={FadeInDown.springify().damping(18)}
                        style={styles.emptyCard}
                    >
                        <View style={styles.emptyIconWell}>
                            <Ionicons
                                name="cube-outline"
                                size={32}
                                color={Colors.ink3}
                            />
                        </View>
                        <Text style={styles.emptyTitle}>No vault yet.</Text>
                        <Text style={styles.emptyBody}>
                            Pick one nearby and it's yours in a minute.
                        </Text>
                        <Button
                            label="Find a vault"
                            onPress={() => router.push("/(app)/Vaults")}
                        />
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
    screenTitle: {
        ...Type.title,
        marginTop: Spacing.md,
        marginBottom: Spacing.lg,
    },

    card: {
        minHeight: 240,
        justifyContent: "space-between",
        ...Elevation.vault,
    },
    cardTop: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: Spacing.md,
    },

    heroBlock: { marginTop: Spacing.xl },
    heroNumber: { ...Type.hero, color: Colors.onColor },
    heroLabel: {
        ...Type.label,
        color: Colors.onColorMuted,
        marginTop: Spacing.xs,
    },

    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
        backgroundColor: Colors.warnWash,
        borderRadius: Radius.control,
        padding: Spacing.md,
        marginTop: Spacing.md,
    },
    statusText: { ...Type.label, color: Colors.warnText, flex: 1 },
    boltWrap: { marginTop: Spacing.md },

    emptyCard: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.card,
        padding: Spacing.xl,
        alignItems: "center",
    },
    emptyIconWell: {
        width: 64,
        height: 64,
        borderRadius: Radius.full,
        backgroundColor: Colors.surfaceRaised,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.md,
    },
    emptyTitle: { ...Type.heading, marginBottom: Spacing.xs },
    emptyBody: { ...Type.body, textAlign: "center", marginBottom: Spacing.lg },
});
