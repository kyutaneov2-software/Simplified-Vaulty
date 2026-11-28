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
            // You can extract query params here if PayMongo appends them
            // e.g., const url = new URL(path); const txnId = url.searchParams.get('id');

            // Rewrite to your internal success screen or Home
            // Replace with the exact route you want the user to land on
            return "/(app)/HomeScreen";
        }

        // 2. Handle PayMongo Cancel Redirect
        if (path.includes("payment-cancelled")) {
            // Return the user to where they can try paying again
            return "/(app)/Vaults";
        }

        // 3. Handle stale URLs from older versions
        // If you know an old link format is floating around, catch and redirect it here
        if (path.includes("old-version-route")) {
            return "/(app)/HomeScreen";
        }

        // 4. Default: If it's a normal internal route, just return the path as-is
        // so Expo Router can handle it normally.
        return path;
    } catch (error) {
        // The Expo docs explicitly warn: DO NOT let this function crash.
        // If parsing fails, send them to a safe fallback screen.
        console.error("Native intent parsing failed:", error);
        return "/unexpected-error"; // Or '/(app)/HomeScreen' if you don't have an error screen
    }
}
