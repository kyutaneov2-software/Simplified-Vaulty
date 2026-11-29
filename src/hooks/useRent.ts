// src/hooks/useRent.ts
//
// Shared "rent this vault" flow for the Vaults list and the vault detail screen.
//
// Payment trust model: the app never decides a payment succeeded. The checkout
// function prices the vault on the server, and the webhook creates the rental.
// After the browser closes we poll the database and only confirm once the
// rental exists.
//
// This lives in src/hooks (not src/lib) because src/lib is tested with plain
// Node and must not import React Native or Expo.
import type { NoticeTone } from "@/components/Notice";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useState } from "react";

export type RentMessage = { tone: NoticeTone; text: string };

const RETURN_SCHEME = "vaulty://";
const CANCELLED_URL_PREFIX = "vaulty://payment-cancelled";

export function useRent() {
    const { user } = useAuth();
    const router = useRouter();

    const [payingVaultId, setPayingVaultId] = useState<string | null>(null);
    const [message, setMessage] = useState<RentMessage | null>(null);

    const rent = useCallback(
        async (vaultId: string) => {
            if (!user || payingVaultId) return;
            setMessage(null);
            setPayingVaultId(vaultId);

            try {
                const { data, error } = await supabase.functions.invoke(
                    "create-checkout",
                    {
                        body: { vaultId },
                    },
                );

                if (error) {
                    // Extract the custom error message from the edge function
                    const context = (error as any).context;
                    if (context && typeof context.json === "function") {
                        const errorBody = await context.json();
                        throw new Error(errorBody.error || error.message);
                    }
                    throw error;
                }

                if (typeof data?.checkout_url !== "string") {
                    throw new Error("No checkout link returned");
                }

                const result = await WebBrowser.openAuthSessionAsync(
                    data.checkout_url,
                    RETURN_SCHEME,
                );

                if (
                    result.type === "success" &&
                    result.url.startsWith(CANCELLED_URL_PREFIX)
                ) {
                    setMessage({
                        tone: "warn",
                        text: "Payment cancelled. You weren't charged.",
                    });
                    setPayingVaultId(null);
                    return;
                }

                router.replace("/(app)/HomeScreen?justPaid=1");
            } catch (e) {
                console.warn(
                    "Checkout failed:",
                    e instanceof Error ? e.message : e,
                );
                // Show the custom message if we have one, otherwise the generic message
                const customMessage = e instanceof Error ? e.message : "";
                setMessage({
                    tone: "error",
                    text: customMessage.includes("active vault")
                        ? customMessage
                        : "We couldn't start checkout. Check your connection and try again.",
                });
            } finally {
                setPayingVaultId(null);
            }
        },
        [user, payingVaultId, router],
    );

    return { rent, payingVaultId, message };
}
