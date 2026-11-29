// src/app/(auth)/sign-up.tsx
// Job: create an account.  Hero: the form; success replaces it with one message.
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/Button";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { TextField } from "@/components/TextField";
import { friendlyAuthError } from "@/lib/errors";
import {
    MIN_PASSWORD_LENGTH,
    validateEmail,
    validatePassword,
    validatePasswordConfirmation,
} from "@/lib/validation";
import { Colors, fonts, Radius, Spacing, Type } from "@/theme";

export default function SignUp() {
    const { signUp } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<{ email?: string | null; password?: string | null; confirm?: string | null }>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [sentTo, setSentTo] = useState<string | null>(null);

    const handleSignUp = async () => {
        const next = {
            email: validateEmail(email),
            password: validatePassword(password),
            confirm: validatePasswordConfirmation(password, confirmPassword),
        };
        setErrors(next);
        setFormError(null);
        if (next.email || next.password || next.confirm) return;

        setIsSubmitting(true);
        const { error } = await signUp(email, password);
        setIsSubmitting(false);

        if (error) {
            setFormError(friendlyAuthError(error));
        } else {
            // If email confirmation is off, a session now exists and the root
            // layout moves us on. Otherwise this confirmation stays on screen.
            setSentTo(email.trim());
        }
    };

    if (sentTo) {
        return (
            <FormScreen backdrop>
                <View style={styles.doneIcon}>
                    <Ionicons name="mail-outline" size={32} color={Colors.okText} />
                </View>
                <Text style={styles.title}>Check your email.</Text>
                <Text style={styles.subtitle}>
                    We sent a confirmation link to {sentTo}. Open it, then come back and sign in.
                </Text>
                <Button label="Go to sign in" onPress={() => router.replace("/(auth)/sign-in")} />
            </FormScreen>
        );
    }

    return (
        <FormScreen backdrop>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>It takes under a minute.</Text>

            {formError && <Notice tone="error" message={formError} />}

            <TextField
                label="Email"
                value={email}
                onChangeText={setEmail}
                error={errors.email}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
            />
            <TextField
                label={`Password (at least ${MIN_PASSWORD_LENGTH} characters)`}
                value={password}
                onChangeText={setPassword}
                error={errors.password}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
            />
            <TextField
                label="Confirm password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                error={errors.confirm}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={handleSignUp}
            />

            <View style={styles.action}>
                <Button label="Create account" onPress={handleSignUp} loading={isSubmitting} />
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <Link href="/(auth)/sign-in" accessibilityRole="link" style={styles.link}>
                    Sign in
                </Link>
            </View>
        </FormScreen>
    );
}

const styles = StyleSheet.create({
    title: { ...Type.display },
    subtitle: { ...Type.body, marginTop: Spacing.xs, marginBottom: Spacing.xl },
    action: { marginTop: Spacing.sm },
    footer: { flexDirection: "row", justifyContent: "center", marginTop: Spacing.xl },
    footerText: { ...Type.label, fontSize: 15 },
    link: { ...Type.label, fontSize: 15, color: Colors.accentText, fontFamily: fonts.semibold },
    doneIcon: {
        width: 64,
        height: 64,
        borderRadius: Radius.full,
        backgroundColor: Colors.okWash,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.lg,
    },
});
