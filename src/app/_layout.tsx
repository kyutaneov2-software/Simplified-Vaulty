// src/app/_layout.tsx
// Root layout: auth + assurance-level (AAL) route guard.
//
// Expo Router requires a navigator (Stack/Slot/Tabs) to be rendered on the
// FIRST render. We therefore always render a <Stack>, and gate the app group
// by conditionally redirecting with useEffect after auth state settles.
//
// This guard controls what the UI shows. It is NOT access control; data access
// must also be enforced by RLS on the server (see CODE_QUALITY.md).
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";

export default function RootLayout() {
    return (
        <AuthProvider>
            <RootLayoutNav />
        </AuthProvider>
    );
}

function RootLayoutNav() {
    const { session, loading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    const userId = session?.user.id ?? null;
    const [isCheckingAal, setIsCheckingAal] = useState(true);
    const [needsMfa, setNeedsMfa] = useState(false);

    // A different person signed in: hold routing until their AAL is known.
    useEffect(() => {
        setNeedsMfa(false);
        setIsCheckingAal(userId !== null);
    }, [userId]);

    // Recompute the assurance level whenever the session changes.
    useEffect(() => {
        if (!session) return;
        let cancelled = false;

        (async () => {
            const { data, error } =
                await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
            if (cancelled) return;

            if (error || !data) {
                console.warn("Could not read assurance level:", error?.message);
                setNeedsMfa(true);
            } else {
                setNeedsMfa(
                    data.currentLevel === "aal1" && data.nextLevel === "aal2",
                );
            }
            setIsCheckingAal(false);
        })();

        return () => {
            cancelled = true;
        };
    }, [session]);

    useEffect(() => {
        if (loading || isCheckingAal) return;

        const firstSegment = segments[0] as string | undefined;
        const inAppGroup = firstSegment === "(app)";
        const onChallengeScreen = firstSegment === "mfa-challenge";
        const onMfaSetupScreen = firstSegment === "mfa-setup";

        if (session) {
            if (needsMfa && !onChallengeScreen) {
                router.replace("/mfa-challenge");
            } else if (!needsMfa && !inAppGroup && !onMfaSetupScreen) {
                router.replace("/(app)/HomeScreen");
            }
        } else if (inAppGroup || onChallengeScreen || onMfaSetupScreen) {
            router.replace("/(auth)/sign-in");
        }
    }, [session, loading, segments, needsMfa, isCheckingAal, router]);

    // NEVER return null before the first navigator render.
    // Always render a Stack; the redirect effect handles auth routing.
    return (
        <>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }} />
        </>
    );
}
