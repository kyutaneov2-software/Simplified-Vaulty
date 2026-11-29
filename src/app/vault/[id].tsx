// src/app/(app)/vault/[id].tsx
// Job: see one vault and rent it.  Hero: the vault and its price.
//
// Must live inside the (app) group: the root route guard sends signed-in users
// away from any other route. It is hidden from the tab bar in (app)/_layout.tsx.

import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import { useRent } from "@/hooks/useRent";
import { BottomActionBar, ACTION_BAR_HEIGHT } from "@/components/BottomActionBar";
import { Button } from "@/components/Button";
import { IconButton } from "@/components/IconButton";
import { Notice } from "@/components/Notice";
import { Pulse, SkeletonBlock } from "@/components/Skeleton";
import { SpecTile } from "@/components/SpecTile";
import { VaultArt } from "@/components/VaultArt";
import { formatPeso } from "@/lib/format";
import { Vault, parseVaults } from "@/lib/parsers";
import { Colors, Radius, Spacing, Type, fonts } from "@/theme";

type LoadState = "loading" | "ready" | "missing" | "error";

export default function VaultDetail() {
    const params = useLocalSearchParams<{ id: string | string[] }>();
    const vaultId = Array.isArray(params.id) ? params.id[0] : params.id;
    const router = useRouter();
    const { width } = useWindowDimensions();
    const { rent, payingVaultId, message } = useRent();

    const [vault, setVault] = useState<Vault | null>(null);
    const [available, setAvailable] = useState(false);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [selectedSpec, setSelectedSpec] = useState(1);

    const load = useCallback(async () => {
        if (!vaultId) {
            setLoadState("missing");
            return;
        }
        setLoadState("loading");
        const { data, error } = await supabase
            .from("vaults")
            .select("id, name, location, status, price_per_hour")
            .eq("id", vaultId)
            .limit(1);

        if (error) {
            console.warn("Could not load vault:", error.message);
            setLoadState("error");
            return;
        }
        const parsed = parseVaults(data)[0] ?? null;
        setVault(parsed);
        setAvailable(Array.isArray(data) && data[0]?.status === "available");
        setLoadState(parsed ? "ready" : "missing");
    }, [vaultId]);

    useEffect(() => {
        load();
    }, [load]);

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace("/(app)/Vaults");
    };

    const tileSize = Math.floor((width - Spacing.lg * 2 - Spacing.md * 2) / 3);
    const price = vault && vault.pricePerHour !== null ? formatPeso(vault.pricePerHour) : null;

    // Only facts that are true from the data or the hardware design.
    const specs: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }[] = vault
        ? [
              { icon: "hardware-chip-outline", label: "Controller", value: "ESP32" },
              { icon: "lock-closed-outline", label: "Lock", value: "Electronic" },
              { icon: "wifi-outline", label: "Connection", value: "Wi-Fi" },
              { icon: "cash-outline", label: "Rate", value: price ? `${price}/hr` : "Not set" },
              {
                  icon: "checkmark-circle-outline",
                  label: "Status",
                  value: available ? "Available" : "Not available",
              },
              { icon: "location-outline", label: "Location", value: vault.location || "Not set" },
          ]
        : [];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerRow}>
                    <IconButton icon="arrow-back" onPress={goBack} accessibilityLabel="Go back" />
                </View>

                {loadState === "loading" && (
                    <Pulse label="Loading vault">
                        <SkeletonBlock width="60%" height={40} />
                        <SkeletonBlock width="35%" height={24} marginTop={Spacing.sm} />
                        <SkeletonBlock width="100%" height={220} marginTop={Spacing.lg} radius={Radius.hero} />
                    </Pulse>
                )}

                {(loadState === "error" || loadState === "missing") && (
                    <View style={styles.stateBlock}>
                        <Notice
                            tone="error"
                            message={
                                loadState === "error"
                                    ? "We couldn't load this vault. Check your connection and try again."
                                    : "We couldn't find this vault. It may have been removed."
                            }
                        />
                        {loadState === "error" ? (
                            <Button label="Try again" variant="secondary" onPress={load} />
                        ) : (
                            <Button label="Back to vaults" variant="secondary" onPress={goBack} />
                        )}
                    </View>
                )}

                {loadState === "ready" && vault && (
                    <>
                        <Text style={styles.name} numberOfLines={2}>
                            {vault.name}
                        </Text>
                        {!!vault.location && <Text style={styles.location}>{vault.location}</Text>}

                        <View style={styles.hero}>
                            <Text
                                style={styles.ghost}
                                numberOfLines={1}
                                allowFontScaling={false}
                                accessible={false}
                                importantForAccessibility="no"
                            >
                                {vault.name}
                            </Text>
                            <VaultArt size={200} variant="onDark" />
                        </View>

                        {message && <Notice tone={message.tone} message={message.text} />}

                        <Text style={styles.sectionTitle}>Specifications</Text>
                        <View style={styles.grid}>
                            {specs.map((spec, i) => (
                                <SpecTile
                                    key={spec.label}
                                    icon={spec.icon}
                                    label={spec.label}
                                    value={spec.value}
                                    size={tileSize}
                                    highlighted={selectedSpec === i}
                                    onPress={() => setSelectedSpec(i)}
                                />
                            ))}
                        </View>
                    </>
                )}
            </ScrollView>

            {loadState === "ready" && vault && (
                <BottomActionBar
                    caption="Per hour"
                    value={price ?? "Not set"}
                    actionLabel="Rent now"
                    onAction={() => rent(vault.id)}
                    loading={payingVaultId === vault.id}
                    disabled={!available || price === null || (payingVaultId !== null && payingVaultId !== vault.id)}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    scrollContent: { padding: Spacing.lg, paddingBottom: ACTION_BAR_HEIGHT + Spacing.xl },
    headerRow: { flexDirection: "row", marginBottom: Spacing.lg },
    stateBlock: { marginTop: Spacing.md },

    name: { ...Type.titleXL },
    location: { ...Type.titleXLSub, marginTop: Spacing.xs },

    hero: {
        height: 260,
        alignItems: "center",
        justifyContent: "center",
        marginVertical: Spacing.md,
        overflow: "hidden",
    },
    ghost: {
        position: "absolute",
        top: 50,
        left: -8,
        fontFamily: fonts.bold,
        fontSize: 120,
        lineHeight: 128,
        color: Colors.ghost,
    },

    sectionTitle: { ...Type.heading, marginTop: Spacing.lg, marginBottom: Spacing.md },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.md },
});
