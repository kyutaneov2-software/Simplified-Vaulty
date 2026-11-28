// src/app/(app)/Profile.tsx
// Job: check or change my security.  Hero: the two-factor row.
import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { Colors, Radius, Spacing, Type } from "@/theme";

type MfaState = "checking" | "on" | "off" | "unknown";

export default function Profile() {
    const { user, signOut } = useAuth();
    const router = useRouter();
    const [mfa, setMfa] = useState<MfaState>("checking");

    // Re-check on focus so returning from setup shows the new state.
    useFocusEffect(
        useCallback(() => {
            let cancelled = false;
            (async () => {
                const { data, error } = await supabase.auth.mfa.listFactors();
                if (cancelled) return;
                if (error || !data) {
                    console.warn("Could not read two-factor status:", error?.message);
                    setMfa("unknown");
                } else {
                    setMfa(data.totp.some((f) => f.status === "verified") ? "on" : "off");
                }
            })();
            return () => {
                cancelled = true;
            };
        }, []),
    );

    const confirmSignOut = () => {
        // Destructive confirmation: the one place a system alert is appropriate.
        Alert.alert("Sign out of Vaulty?", "You'll need to sign in again to open your vault.", [
            { text: "Cancel", style: "cancel" },
            { text: "Sign out", style: "destructive", onPress: () => void signOut() },
        ]);
    };

    const initial = user?.email?.[0]?.toUpperCase() ?? "?";

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initial}</Text>
                    </View>
                    <Text style={styles.email}>{user?.email}</Text>
                </View>

                <Text style={styles.sectionTitle}>Security</Text>
                <View style={styles.card}>
                    {mfa === "off" || mfa === "unknown" ? (
                        <Pressable
                            style={styles.row}
                            onPress={() => router.push("/mfa-setup")}
                            accessibilityRole="button"
                            accessibilityLabel="Turn on two-factor sign-in"
                        >
                            <View style={styles.iconWell}>
                                <Ionicons name="shield-outline" size={20} color={Colors.accentText} />
                            </View>
                            <View style={styles.flex}>
                                <Text style={styles.rowTitle}>Two-factor sign-in</Text>
                                <Text style={styles.rowBody}>
                                    {mfa === "unknown" ? "Couldn't check. Tap to set up." : "Off. Tap to set it up."}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={Colors.ink3} />
                        </Pressable>
                    ) : (
                        <View style={styles.row}>
                            <View style={[styles.iconWell, { backgroundColor: Colors.okWash }]}>
                                <Ionicons name="shield-checkmark" size={20} color={Colors.okText} />
                            </View>
                            <View style={styles.flex}>
                                <Text style={styles.rowTitle}>Two-factor sign-in</Text>
                                <Text style={styles.rowBody}>
                                    {mfa === "checking" ? "Checking\u2026" : "Using your authenticator app."}
                                </Text>
                            </View>
                            {mfa === "on" && <Chip label="On" tone="ok" />}
                        </View>
                    )}
                </View>

                <View style={styles.signOut}>
                    <Button label="Sign out" variant="danger" onPress={confirmSignOut} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: { flex: 1, backgroundColor: Colors.bg },
    scrollContent: { padding: Spacing.lg, paddingBottom: Spacing.xl },
    header: { alignItems: "center", marginTop: Spacing.md, marginBottom: Spacing.xl },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: Radius.full,
        backgroundColor: Colors.accentWash,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.md,
    },
    avatarText: { ...Type.title, color: Colors.accentText },
    email: { ...Type.heading },
    sectionTitle: { ...Type.label, marginBottom: Spacing.sm, marginLeft: Spacing.xs },
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.card,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: Spacing.md,
    },
    row: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    iconWell: {
        width: 40,
        height: 40,
        borderRadius: Radius.control,
        backgroundColor: Colors.accentWash,
        alignItems: "center",
        justifyContent: "center",
    },
    rowTitle: { ...Type.heading, fontSize: 16 },
    rowBody: { ...Type.label, marginTop: 2 },
    signOut: { marginTop: Spacing.xl },
});
