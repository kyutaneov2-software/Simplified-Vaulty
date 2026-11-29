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
import { Colors } from "@/theme";
import {
    Urbanist_300Light,
    Urbanist_400Regular,
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
    useFonts,
} from "@expo-google-fonts/urbanist";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";

// Keep the splash screen up until the fonts are ready, so no screen ever
// flashes in the system font.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        Urbanist_300Light,
        Urbanist_400Regular,
        Urbanist_500Medium,
        Urbanist_600SemiBold,
        Urbanist_700Bold,
    });
    const fontsReady = fontsLoaded || !!fontError; // fall back to system font on error

    useEffect(() => {
        if (fontsReady) SplashScreen.hideAsync();
    }, [fontsReady]);

    // Only the font gate returns null; RootLayoutNav (which holds the route
    // guard) always renders a navigator on its first render.
    if (!fontsReady) return null;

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
        const onVaultScreen = firstSegment === "vault"; // <-- ADDED: Recognize the new vault route

        if (session) {
            if (needsMfa && !onChallengeScreen) {
                router.replace("/mfa-challenge");
            } else if (
                !needsMfa &&
                !inAppGroup &&
                !onMfaSetupScreen &&
                !onVaultScreen
            ) {
                // <-- UPDATED: Allow authenticated users to stay on the vault screen
                router.replace("/(app)/HomeScreen");
            }
        } else if (
            inAppGroup ||
            onChallengeScreen ||
            onMfaSetupScreen ||
            onVaultScreen
        ) {
            // <-- UPDATED: Redirect unauthenticated users away from the vault screen
            router.replace("/(auth)/sign-in");
        }
    }, [session, loading, segments, needsMfa, isCheckingAal, router]);

    // NEVER return null before the first navigator render.
    // Always render a Stack; the redirect effect handles auth routing.
    return (
        <>
            <StatusBar style="light" />
            {/* 
              The Stack automatically picks up (app) and vault. 
              Because vault is outside (app), it naturally pushes OVER the tabs.
            */}
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: Colors.bg },
                }}
            />
        </>
    );
}
