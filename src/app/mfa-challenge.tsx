// src/app/mfa-challenge.tsx
// Job: prove it's you with a six-digit code.  Hero: the code field.
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { CodeField } from "@/components/CodeField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { friendlyAuthError } from "@/lib/errors";
import { isCompleteOtp } from "@/lib/validation";
import { Colors, Radius, Spacing, Type } from "@/theme";

export default function MFAChallenge() {
    const { signOut } = useAuth();
    const [factorId, setFactorId] = useState<string | null>(null);
    const [code, setCode] = useState("");
    const [isPreparing, setIsPreparing] = useState(true);
    const [isVerifying, setIsVerifying] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Find the verified authenticator once. The challenge itself is created at
    // verify time, so an idle screen can't fail on an expired challenge.
    useEffect(() => {
        let cancelled = false;
        (async () => {
            const { data, error: listError } = await supabase.auth.mfa.listFactors();
            if (cancelled) return;

            const verified = data?.totp.find((f) => f.status === "verified");
            if (listError || !verified) {
                setError("We couldn't find your authenticator. Sign out and sign in again.");
            } else {
                setFactorId(verified.id);
            }
            setIsPreparing(false);
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const handleVerify = useCallback(async () => {
        if (!factorId) return;
        if (!isCompleteOtp(code)) {
            setError("Enter all 6 digits.");
            return;
        }

        setError(null);
        setIsVerifying(true);
        const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
        setIsVerifying(false);

        if (verifyError) {
            setError(friendlyAuthError({ code: "mfa_verification_failed" }));
            setCode("");
        }
        // On success the session upgrades to aal2 and the root layout routes to Home.
    }, [factorId, code]);

    return (
        <FormScreen>
            <View style={styles.icon}>
                <Ionicons name="shield-half-outline" size={32} color={Colors.accentText} />
            </View>
            <Text style={styles.title}>Enter your code</Text>
            <Text style={styles.subtitle}>
                Open your authenticator app and type the 6-digit code for Vaulty.
            </Text>

            {error && <Notice tone="error" message={error} />}

            <CodeField value={code} onChange={setCode} editable={!isPreparing && !!factorId} autoFocus />

            <Button
                label="Verify"
                onPress={handleVerify}
                loading={isVerifying}
                disabled={isPreparing || !factorId}
            />

            <TouchableOpacity onPress={signOut} style={styles.cancel} accessibilityRole="button">
                <Text style={styles.cancelText}>Sign out instead</Text>
            </TouchableOpacity>
        </FormScreen>
    );
}

const styles = StyleSheet.create({
    icon: {
        width: 64,
        height: 64,
        borderRadius: Radius.full,
        backgroundColor: Colors.accentWash,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.lg,
    },
    title: { ...Type.title },
    subtitle: { ...Type.body, marginTop: Spacing.xs, marginBottom: Spacing.xl },
    cancel: { alignSelf: "center", marginTop: Spacing.lg, padding: Spacing.sm },
    cancelText: { ...Type.label, fontSize: 15 },
});
