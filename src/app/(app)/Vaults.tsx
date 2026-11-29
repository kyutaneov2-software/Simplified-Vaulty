// src/app/(app)/Vaults.tsx
// Job: pick a vault.  Hero: the price on each colour card.
//
// Tapping a card opens the vault detail screen, where "Rent now" starts the
// hosted PayMongo checkout (see src/hooks/useRent.ts).

import { useCallback, useState } from "react";
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Href, useFocusEffect, useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { CARD_COLORS } from "@/components/ColorCard";
import { Notice } from "@/components/Notice";
import { Pulse, SkeletonBlock } from "@/components/Skeleton";
import { VaultCard } from "@/components/VaultCard";
import { Vault, parseVaults } from "@/lib/parsers";
import { Colors, Radius, Spacing, Type } from "@/theme";

type LoadState = "loading" | "ready" | "error";

export default function Vaults() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const cardWidth = Math.round(width * 0.68);

    const [vaults, setVaults] = useState<Vault[]>([]);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [isRefreshing, setIsRefreshing] = useState(false);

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

    const openVault = (vault: Vault) => {
        router.push(`/vault/${vault.id}` as Href);
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={() => fetchVaults(true)}
                        colors={[Colors.accent]}
                        tintColor={Colors.accent}
                    />
                }
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Choose a vault</Text>
                    <Text style={styles.subtitle}>Pick one and it's yours in a minute.</Text>
                </View>

                {loadState === "loading" && !isRefreshing && (
                    <View style={styles.padded}>
                        <Pulse label="Loading vaults">
                            <SkeletonBlock width={cardWidth} height={400} radius={Radius.hero} />
                        </Pulse>
                    </View>
                )}

                {loadState === "error" && (
                    <View style={styles.padded}>
                        <Notice tone="error" message="We couldn't load vaults. Check your connection and try again." />
                        <Button label="Try again" variant="secondary" onPress={() => fetchVaults()} />
                    </View>
                )}

                {loadState === "ready" && vaults.length === 0 && (
                    <View style={styles.empty}>
                        <Text style={styles.emptyTitle}>All vaults are taken right now.</Text>
                        <Text style={styles.emptyBody}>Pull down to check again.</Text>
                    </View>
                )}

                {loadState === "ready" && vaults.length > 0 && (
                    <FlatList
                        horizontal
                        data={vaults}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item, index }) => (
                            <VaultCard
                                name={item.name}
                                location={item.location}
                                pricePerHour={item.pricePerHour}
                                color={CARD_COLORS[index % CARD_COLORS.length]}
                                width={cardWidth}
                                onPress={() => openVault(item)}
                            />
                        )}
                        ItemSeparatorComponent={() => <View style={styles.gap} />}
                        contentContainerStyle={styles.carousel}
                        snapToInterval={cardWidth + Spacing.md}
                        decelerationRate="fast"
                        showsHorizontalScrollIndicator={false}
                    />
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    scrollContent: { paddingBottom: Spacing.xl },
    header: { padding: Spacing.lg, paddingBottom: Spacing.md },
    title: { ...Type.title },
    subtitle: { ...Type.body, marginTop: Spacing.xs },
    padded: { paddingHorizontal: Spacing.lg },
    carousel: { paddingHorizontal: Spacing.lg },
    gap: { width: Spacing.md },

    empty: { alignItems: "center", paddingTop: Spacing.xl, paddingHorizontal: Spacing.lg },
    emptyTitle: { ...Type.heading },
    emptyBody: { ...Type.body, marginTop: Spacing.xs },
});
