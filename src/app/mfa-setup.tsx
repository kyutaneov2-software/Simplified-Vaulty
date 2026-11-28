// src/app/mfa-setup.tsx
// Job: turn on two-factor in two steps (scan, then confirm with a code).
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { CodeField } from "@/components/CodeField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { Pulse, SkeletonBlock } from "@/components/Skeleton";
import { errorMessage, friendlyAuthError } from "@/lib/errors";
import { isCompleteOtp } from "@/lib/validation";
import { Colors, Radius, Spacing, Type } from "@/theme";

type Step = "loading" | "scan" | "verify" | "success";
type Enrollment = { factorId: string; uri: string; secret: string };

export default function MFASetup() {
    const router = useRouter();
    const [step, setStep] = useState<Step>("loading");
    const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
    const [code, setCode] = useState("");
    const [isVerifying, setIsVerifying] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const enroll = useCallback(async () => {
        setStep("loading");
        setError(null);
        try {
            // Abandoned attempts leave unverified factors behind; clear them so
            // they don't pile up or block a fresh enrollment.
            const { data: existing } = await supabase.auth.mfa.listFactors();
            const stale = (existing?.all ?? []).filter((f) => f.status === "unverified");
            await Promise.all(stale.map((f) => supabase.auth.mfa.unenroll({ factorId: f.id })));

            const { data, error: enrollError } = await supabase.auth.mfa.enroll({
                factorType: "totp",
                issuer: "Vaulty",
            });
            if (enrollError || !data) throw enrollError ?? new Error("Enrollment returned no data");

            setEnrollment({ factorId: data.id, uri: data.totp.uri, secret: data.totp.secret });
            setStep("scan");
        } catch (e) {
            console.warn("MFA enroll failed:", errorMessage(e, "unknown error"));
            setError("We couldn't start setup. Check your connection and try again.");
            setStep("scan");
            setEnrollment(null);
        }
    }, []);

    useEffect(() => {
        enroll();
    }, [enroll]);

    const handleVerify = async () => {
        if (!enrollment) return;
        if (!isCompleteOtp(code)) {
            setError("Enter all 6 digits.");
            return;
        }

        setError(null);
        setIsVerifying(true);
        const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
            factorId: enrollment.factorId,
            code,
        });
        setIsVerifying(false);

        if (verifyError) {
            setError(friendlyAuthError({ code: "mfa_verification_failed" }));
            setCode("");
        } else {
            setStep("success");
        }
    };

    if (step === "success") {
        return (
            <FormScreen>
                <View style={[styles.icon, { backgroundColor: Colors.okWash }]}>
                    <Ionicons name="shield-checkmark" size={32} color={Colors.okText} />
                </View>
                <Text style={styles.title}>Two-factor is on.</Text>
                <Text style={styles.subtitle}>You'll enter a code each time you sign in.</Text>
                <Button label="Back to profile" onPress={() => router.replace("/(app)/Profile")} />
            </FormScreen>
        );
    }

    return (
        <FormScreen>
            <TouchableOpacity
                onPress={() => router.back()}
                style={styles.back}
                accessibilityRole="button"
                accessibilityLabel="Go back"
            >
                <Ionicons name="arrow-back" size={24} color={Colors.ink} />
            </TouchableOpacity>

            {step === "loading" && (
                <Pulse label="Getting your setup code">
                    <SkeletonBlock width="60%" height={32} />
                    <SkeletonBlock width="90%" height={20} marginTop={Spacing.md} />
                    <SkeletonBlock width={232} height={232} marginTop={Spacing.xl} radius={Radius.card} />
                </Pulse>
            )}

            {step === "scan" && (
                <>
                    <Text style={styles.title}>Scan this code</Text>
                    <Text style={styles.subtitle}>
                        Open an authenticator app like Google Authenticator, Authy or Microsoft
                        Authenticator, and scan.
                    </Text>

                    {error && <Notice tone="error" message={error} />}

                    {enrollment ? (
                        <>
                            <View style={styles.qrCard}>
                                <QRCode value={enrollment.uri} size={200} />
                            </View>
                            <Text style={styles.manualLabel}>Can't scan? Type this key instead:</Text>
                            <Text selectable style={styles.secret}>
                                {enrollment.secret}
                            </Text>
                            <Button label="I've added it" onPress={() => { setError(null); setStep("verify"); }} />
                        </>
                    ) : (
                        <Button label="Try again" onPress={enroll} />
                    )}
                </>
            )}

            {step === "verify" && (
                <>
                    <Text style={styles.title}>Confirm the code</Text>
                    <Text style={styles.subtitle}>Type the 6-digit code your app shows now.</Text>

                    {error && <Notice tone="error" message={error} />}

                    <CodeField value={code} onChange={setCode} autoFocus />
                    <Button label="Turn on two-factor" onPress={handleVerify} loading={isVerifying} />
                </>
            )}
        </FormScreen>
    );
}

const styles = StyleSheet.create({
    back: { alignSelf: "flex-start", padding: Spacing.xs, marginBottom: Spacing.md },
    icon: {
        width: 64,
        height: 64,
        borderRadius: Radius.full,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.lg,
    },
    title: { ...Type.title },
    subtitle: { ...Type.body, marginTop: Spacing.xs, marginBottom: Spacing.xl },
    qrCard: {
        alignSelf: "center",
        backgroundColor: Colors.surface,
        borderRadius: Radius.card,
        borderWidth: 1,
        borderColor: Colors.line,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    manualLabel: { ...Type.label, textAlign: "center", marginBottom: Spacing.xs },
    secret: {
        ...Type.heading,
        color: Colors.accentText,
        textAlign: "center",
        letterSpacing: 2,
        marginBottom: Spacing.xl,
    },
});
