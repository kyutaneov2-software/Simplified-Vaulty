// src/app/+native-intent.tsx
import { type NativeIntent } from "expo-router";

export function redirectSystemPath({
    path,
    initial,
}: {
    path: string;
    initial: boolean;
}): NativeIntent | string {
    try {
        // 1. Handle PayMongo Success Redirect
        if (path.includes("payment-success")) {
            // Pass justPaid=1 so HomeScreen knows to wait for the webhook
            return "/(app)/HomeScreen?justPaid=1";
        }

        // 2. Handle PayMongo Cancel Redirect
        if (path.includes("payment-cancelled")) {
            return "/(app)/Vaults";
        }

        // 3. Handle stale URLs from older versions
        if (path.includes("old-version-route")) {
            return "/(app)/HomeScreen";
        }

        // 4. Default: normal internal route
        return path;
    } catch (error) {
        console.error("Native intent parsing failed:", error);
        return "/unexpected-error";
    }
}
