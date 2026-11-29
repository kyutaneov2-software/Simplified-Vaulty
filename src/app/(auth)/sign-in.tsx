// src/app/(auth)/sign-in.tsx
// Job: get in.  Hero: the email field leading to one button.
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { RoundArrowButton } from "@/components/RoundArrowButton";
import { TextField } from "@/components/TextField";
import { friendlyAuthError } from "@/lib/errors";
import { validateEmail } from "@/lib/validation";
import { Colors, fonts, Spacing, Type } from "@/theme";

export default function SignIn() {
    const { signIn } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [emailError, setEmailError] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSignIn = async () => {
        const emailProblem = validateEmail(email);
        const passwordProblem = password ? null : "Enter your password.";
        setEmailError(emailProblem);
        setPasswordError(passwordProblem);
        setFormError(null);
        if (emailProblem || passwordProblem) return;

        setIsSubmitting(true);
        const { error } = await signIn(email, password);
        setIsSubmitting(false);

        // On success the root layout routes us onward.
        if (error) setFormError(friendlyAuthError(error));
    };

    return (
        <FormScreen backdrop>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to open your vault.</Text>

            {formError && <Notice tone="error" message={formError} />}

            <TextField
                label="Email"
                value={email}
                onChangeText={setEmail}
                error={emailError}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
            />
            <TextField
                label="Password"
                value={password}
                onChangeText={setPassword}
                error={passwordError}
                secureTextEntry
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={handleSignIn}
            />

            <View style={styles.action}>
                <RoundArrowButton
                    accessibilityLabel="Sign in"
                    onPress={handleSignIn}
                    loading={isSubmitting}
                />
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>New here? </Text>
                <Link href="/(auth)/sign-up" accessibilityRole="link" style={styles.link}>
                    Create an account
                </Link>
            </View>
        </FormScreen>
    );
}

const styles = StyleSheet.create({
    title: { ...Type.display },
    subtitle: { ...Type.body, marginTop: Spacing.xs, marginBottom: Spacing.xl },
    action: { marginTop: Spacing.md, alignItems: "flex-start" },
    footer: { flexDirection: "row", justifyContent: "center", marginTop: Spacing.xl },
    footerText: { ...Type.label, fontSize: 15 },
    link: { ...Type.label, fontSize: 15, color: Colors.accentText, fontFamily: fonts.semibold },
});
