// src/app/(app)/HomeScreen.tsx

import { Bolt } from "@/components/Bolt";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { ColorCard } from "@/components/ColorCard";
import { Notice } from "@/components/Notice";
import { Pulse, SkeletonBlock } from "@/components/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { sendVaultCommand } from "@/lib/commands";
import { formatTimeRemaining } from "@/lib/format";
import { ActiveRental } from "@/lib/parsers";
import { fetchActiveRental, waitForActiveRental } from "@/lib/rentals";
import { Colors, Elevation, Radius, Spacing, Type } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type LoadState = "loading" | "ready" | "error";

export default function Home() {
    const { user } = useAuth();
    const router = useRouter();
    const { justPaid } = useLocalSearchParams<{ justPaid?: string }>();

    const [rental, setRental] = useState<ActiveRental | null>(null);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [unlockMessage, setUnlockMessage] = useState<string | null>(null);
    const [now, setNow] = useState(() => Date.now());
    const [isConfirming, setIsConfirming] = useState(justPaid === "1");

    const [isOnline, setIsOnline] = useState(false);
    const [lastPingText, setLastPingText] = useState("Waiting for signal...");
    const [isUnlocking, setIsUnlocking] = useState(false);

    // 🔥 This state tracks the physical door
    const [isUnlocked, setIsUnlocked] = useState(false);

    // --- PULSING RADAR ANIMATION ---
    const pulseScale = useSharedValue(1);
    const pulseOpacity = useSharedValue(0.8);

    useEffect(() => {
        if (isOnline) {
            pulseScale.value = withRepeat(
                withTiming(2.5, {
                    duration: 2000,
                    easing: Easing.out(Easing.ease),
                }),
                -1,
                false,
            );
            pulseOpacity.value = withRepeat(
                withSequence(
                    withTiming(0, {
                        duration: 2000,
                        easing: Easing.out(Easing.ease),
                    }),
                    withTiming(0.8, { duration: 0 }),
                ),
                -1,
                false,
            );
        } else {
            pulseScale.value = 1;
            pulseOpacity.value = 0;
        }
    }, [isOnline]);

    const animatedPulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
        opacity: pulseOpacity.value,
    }));

    // --- DATA FETCHING ---
    const load = useCallback(async () => {
        if (!user) return;
        setLoadState("loading");
        try {
            if (isConfirming) {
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

    useFocusEffect(
        useCallback(() => {
            setUnlockMessage(null);
            load();
        }, [load]),
    );

    // Keep time fresh for the countdown (ticks every 1 second)
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    // Poll Heartbeat AND Expiration
    useEffect(() => {
        if (!user || !rental) return;

        const pollHeartbeat = setInterval(async () => {
            try {
                const updatedRental = await fetchActiveRental(user.id);
                if (updatedRental) {
                    setRental(updatedRental);
                } else {
                    setRental(null);
                    setIsUnlocked(false); // Reset lock state if rental expires
                }
            } catch (e) {}
        }, 5000);

        return () => clearInterval(pollHeartbeat);
    }, [user, rental?.id]);

    // Calculate Online/Offline & "Last Ping" Text
    useEffect(() => {
        if (!rental?.lastSeenAt) {
            setIsOnline(false);
            setLastPingText("Waiting for signal...");
            return;
        }

        const check = () => {
            const lastSeen = Date.parse(rental.lastSeenAt!);
            const diffMs = Date.now() - lastSeen;

            if (diffMs < 15000) {
                setIsOnline(true);
                const secondsAgo = Math.max(0, Math.floor(diffMs / 1000));
                setLastPingText(
                    secondsAgo < 2 ? "Just now" : `${secondsAgo}s ago`,
                );
            } else {
                setIsOnline(false);
                const minutesAgo = Math.floor(diffMs / 60000);
                setLastPingText(
                    minutesAgo > 0 ? `${minutesAgo}m ago` : "Offline",
                );
            }
        };

        check();
        const interval = setInterval(check, 1000);
        return () => clearInterval(interval);
    }, [rental?.lastSeenAt]);

    // --- THE TOGGLE ACTION ---
    // Update this specific function in your HomeScreen.tsx:
    const requestAction = async () => {
        if (!rental?.vaultId || !user || isUnlocking) return;

        setUnlockMessage(null);
        setIsUnlocking(true);

        const action = isUnlocked ? "lock" : "unlock";

        // Update the UI instantly so the button changes right away
        setIsUnlocked(!isUnlocked);

        const success = await sendVaultCommand(rental.vaultId, user.id, action);

        setIsUnlocking(false);

        if (success) {
            setUnlockMessage(`Vault ${action}ed successfully!`);
        } else {
            // Rollback the UI if it actually failed
            setIsUnlocked(isUnlocked);
            setUnlockMessage(
                "Vault didn't respond. Check the hardware connection and try again.",
            );
        }
    };

    const timeLeft = rental ? formatTimeRemaining(rental.startTime, now) : "";
    const isExpired = timeLeft === "Expired";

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
                    <View>
                        <Notice
                            tone="error"
                            message="We couldn't load your vault. Check your connection and try again."
                        />
                        <Button
                            label="Try again"
                            variant="secondary"
                            onPress={load}
                        />
                    </View>
                )}

                {loadState === "ready" && rental && (
                    <View>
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
                                {/* The chip reflects the physical door state */}
                                <Chip
                                    label={
                                        isExpired
                                            ? "Expired"
                                            : isUnlocked
                                              ? "Unlocked"
                                              : "Locked"
                                    }
                                    icon={
                                        isExpired
                                            ? "alert-circle"
                                            : isUnlocked
                                              ? "lock-open"
                                              : "lock-closed"
                                    }
                                    tone="onColor"
                                />
                            </View>

                            <View style={styles.heroBlock}>
                                <Text
                                    style={styles.heroNumber}
                                    maxFontSizeMultiplier={1.3}
                                >
                                    {timeLeft}
                                </Text>
                                <Text style={styles.heroLabel}>
                                    {isExpired
                                        ? "Please wait for the vault to reset..."
                                        : "Time remaining"}
                                </Text>
                            </View>
                        </ColorCard>

                        {/* Dynamic IoT Status Row */}
                        <View
                            style={[
                                styles.statusRow,
                                isOnline
                                    ? {
                                          backgroundColor: Colors.okWash,
                                          borderColor: "rgba(52,211,153,0.3)",
                                      }
                                    : {
                                          backgroundColor: Colors.warnWash,
                                          borderColor: "rgba(251,191,36,0.3)",
                                      },
                            ]}
                        >
                            <View style={styles.iconContainer}>
                                {isOnline && (
                                    <Animated.View
                                        style={[
                                            styles.pulseRing,
                                            animatedPulseStyle,
                                            { backgroundColor: Colors.okText },
                                        ]}
                                    />
                                )}
                                <Ionicons
                                    name={isOnline ? "wifi" : "wifi-outline"}
                                    size={20}
                                    color={
                                        isOnline
                                            ? Colors.okText
                                            : Colors.warnText
                                    }
                                    style={{ zIndex: 1 }}
                                />
                            </View>

                            <View style={styles.statusTextContainer}>
                                <Text
                                    style={[
                                        styles.statusText,
                                        isOnline
                                            ? { color: Colors.okText }
                                            : { color: Colors.warnText },
                                    ]}
                                >
                                    {isOnline
                                        ? "Vault is online"
                                        : "Vault is offline"}
                                </Text>
                                <Text
                                    style={[
                                        styles.statusSubtext,
                                        isOnline
                                            ? { color: Colors.okText }
                                            : { color: Colors.warnText },
                                    ]}
                                >
                                    Last ping: {lastPingText}
                                </Text>
                            </View>
                        </View>

                        {/* The Bolt dynamically changes based on the toggle */}
                        <View
                            style={[
                                styles.boltWrap,
                                isExpired && { opacity: 0.5 },
                            ]}
                        >
                            <Bolt
                                onComplete={requestAction}
                                disabled={isExpired || isUnlocking}
                                label={
                                    isUnlocking
                                        ? "Processing..."
                                        : isUnlocked
                                          ? "Hold to lock" // <-- LOCK STATE
                                          : "Hold to unlock" // <-- UNLOCK STATE
                                }
                            />
                        </View>

                        {unlockMessage && (
                            <View style={styles.boltWrap}>
                                <Notice
                                    tone={
                                        unlockMessage.includes("success")
                                            ? "ok"
                                            : "error"
                                    }
                                    message={unlockMessage}
                                />
                            </View>
                        )}
                    </View>
                )}

                {loadState === "ready" && !rental && isConfirming && (
                    <View>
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
                    </View>
                )}

                {loadState === "ready" && !rental && !isConfirming && (
                    <View style={styles.emptyCard}>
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
                    </View>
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
        gap: Spacing.md,
        borderRadius: Radius.control,
        padding: Spacing.md,
        marginTop: Spacing.md,
        borderWidth: 1,
    },
    iconContainer: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    pulseRing: {
        position: "absolute",
        width: 20,
        height: 20,
        borderRadius: 10,
    },
    statusTextContainer: {
        flex: 1,
    },
    statusText: {
        ...Type.label,
        fontFamily: "Urbanist_600SemiBold",
        fontSize: 14,
    },
    statusSubtext: {
        ...Type.label,
        fontSize: 12,
        opacity: 0.8,
        marginTop: 2,
    },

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
