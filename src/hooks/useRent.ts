// src/hooks/useRent.ts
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
                        // This will grab the "PayMongo: 401 - ..." error we added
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

                const customMessage = e instanceof Error ? e.message : "";

                // If it's a generic network error, show a friendly message.
                // Otherwise, show the exact backend error to help with debugging!
                const displayMessage = customMessage.includes(
                    "Network request failed",
                )
                    ? "Check your internet connection and try again."
                    : customMessage || "We couldn't start checkout.";

                setMessage({
                    tone: "error",
                    text: displayMessage,
                });
            } finally {
                setPayingVaultId(null);
            }
        },
        [user, payingVaultId, router],
    );

    return { rent, payingVaultId, message };
}
