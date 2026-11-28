// src/app/(app)/Vaults.tsx
// Job: pick a vault and pay.  Hero: the price on each card.
//
// Payment trust model: the app never decides a payment succeeded. The checkout
// function prices the vault on the server, and the webhook creates the rental.
// After the browser closes we poll the database and only confirm once the
// rental exists.

import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { Notice, NoticeTone } from "@/components/Notice";
import { Pulse, SkeletonBlock } from "@/components/Skeleton";
import { formatPeso } from "@/lib/format";
import { Vault, parseVaults } from "@/lib/parsers";
import { waitForActiveRental } from "@/lib/rentals";
import { Colors, Radius, Spacing, Type } from "@/theme";

type Message = { tone: NoticeTone; text: string };
type LoadState = "loading" | "ready" | "error";

const RETURN_SCHEME = "vaulty://";
const CANCELLED_URL_PREFIX = "vaulty://payment-cancelled";

export default function Vaults() {
    const { user } = useAuth();
    const router = useRouter();

    const [vaults, setVaults] = useState<Vault[]>([]);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [payingVaultId, setPayingVaultId] = useState<string | null>(null);
    const [message, setMessage] = useState<Message | null>(null);

    const fetchVaults = useCallback(async (refreshing = false) => {
        if (refreshing) setIsRefreshing(true);
        else setLoadState("loading");

        const { data, error } = await supabase
            .from("vaults")
            .select("id, name, location, status, price_per_hour")
            .eq("status", "available")
            .order("name");

        if (error) {
            console.warn("Could not load vaults:", error.message);
            setLoadState("error");
        } else {
            setVaults(parseVaults(data));
            setLoadState("ready");
        }
        setIsRefreshing(false);
    }, []);

    // Refreshes every time the tab is focused, including after checkout.
    useFocusEffect(
        useCallback(() => {
            fetchVaults();
        }, [fetchVaults]),
    );

    const handleRent = async (vault: Vault) => {
        if (!user || payingVaultId) return;
        setMessage(null);
        setPayingVaultId(vault.id);

        try {
            // The server looks up the price and availability from the vault id.
            const { data, error } = await supabase.functions.invoke("create-checkout", {
                body: { vaultId: vault.id },
            });
            if (error || typeof data?.checkout_url !== "string") {
                throw error ?? new Error("No checkout link returned");
            }

            const result = await WebBrowser.openAuthSessionAsync(data.checkout_url, RETURN_SCHEME);

            if (result.type === "success" && result.url.startsWith(CANCELLED_URL_PREFIX)) {
                setMessage({ tone: "ok", text: "Payment cancelled. You weren't charged." });
                return;
            }

            // Returned (or closed the browser): confirm against the database.
            setMessage({ tone: "warn", text: "Checking your payment\u2026" });
            const rental = await waitForActiveRental(user.id);

            if (rental) {
                router.replace("/(app)/HomeScreen");
            } else {
                setMessage({
                    tone: "warn",
                    text: "We haven't seen your payment yet. If you paid, it can take a minute. Check Home shortly.",
                });
            }
        } catch (e) {
            console.warn("Checkout failed:", e instanceof Error ? e.message : e);
            setMessage({ tone: "error", text: "We couldn't start checkout. Check your connection and try again." });
        } finally {
            setPayingVaultId(null);
        }
    };

    const renderVault = ({ item }: { item: Vault }) => {
        const rentable = item.pricePerHour !== null;
        return (
            <View style={styles.card}>
                <View style={styles.cardTop}>
                    <View style={styles.flex}>
                        <Text style={styles.vaultName}>{item.name}</Text>
                        {!!item.location && <Text style={styles.vaultLocation}>{item.location}</Text>}
                    </View>
                    <Chip label="Available" tone="ok" />
                </View>

                <View style={styles.cardBottom}>
                    <View>
                        <Text style={styles.priceLabel}>Per hour</Text>
                        <Text style={styles.price}>
                            {rentable ? formatPeso(item.pricePerHour as number) : "Not set"}
                        </Text>
                    </View>
                    <View style={styles.rentButton}>
                        <Button
                            label="Rent"
                            onPress={() => handleRent(item)}
                            loading={payingVaultId === item.id}
                            disabled={!rentable || (payingVaultId !== null && payingVaultId !== item.id)}
                        />
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Vaults</Text>
                <Text style={styles.subtitle}>Pick one and it's yours in a minute.</Text>
            </View>

            {message && (
                <View style={styles.messageWrap}>
                    <Notice tone={message.tone} message={message.text} />
                </View>
            )}

            {loadState === "loading" && !isRefreshing ? (
                <View style={styles.listContent}>
                    <Pulse label="Loading vaults">
                        {[0, 1].map((i) => (
                            <View key={i} style={[styles.card, { marginBottom: Spacing.md }]}>
                                <SkeletonBlock width="50%" height={20} />
                                <SkeletonBlock width="30%" height={14} marginTop={Spacing.sm} />
                                <SkeletonBlock width="40%" height={32} marginTop={Spacing.lg} />
                            </View>
                        ))}
                    </Pulse>
                </View>
            ) : (
                <FlatList
                    data={vaults}
                    keyExtractor={(item) => item.id}
                    renderItem={renderVault}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={() => fetchVaults(true)}
                            colors={[Colors.accent]}
                            tintColor={Colors.accent}
                        />
                    }
                    ListEmptyComponent={
                        loadState === "error" ? (
                            <View>
                                <Notice tone="error" message="We couldn't load vaults. Check your connection and try again." />
                                <Button label="Try again" variant="secondary" onPress={() => fetchVaults()} />
                            </View>
                        ) : (
                            <View style={styles.empty}>
                                <Text style={styles.emptyTitle}>All vaults are taken right now.</Text>
                                <Text style={styles.emptyBody}>Pull down to check again.</Text>
                            </View>
                        )
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: { flex: 1, backgroundColor: Colors.bg },
    header: { padding: Spacing.lg, paddingBottom: Spacing.md },
    title: { ...Type.title },
    subtitle: { ...Type.body, marginTop: Spacing.xs },
    messageWrap: { paddingHorizontal: Spacing.lg },
    listContent: { padding: Spacing.lg, paddingTop: Spacing.sm },

    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.card,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
    },
    cardTop: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.md },
    vaultName: { ...Type.heading },
    vaultLocation: { ...Type.label, marginTop: Spacing.xs },
    cardBottom: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginTop: Spacing.lg,
    },
    priceLabel: { ...Type.label },
    price: { ...Type.title, fontVariant: ["tabular-nums"] },
    rentButton: { minWidth: 112 },

    empty: { alignItems: "center", paddingTop: Spacing.xl },
    emptyTitle: { ...Type.heading },
    emptyBody: { ...Type.body, marginTop: Spacing.xs },
});
