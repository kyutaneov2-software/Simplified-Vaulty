// src/app/+native-intent.tsx
import { type NativeIntent } from "expo-router";

// Define the valid starting paths for your app.
// Any path that does NOT start with one of these will be treated as an old/invalid link.
const VALID_ROUTE_PREFIXES = [
    "/(app)",
    "/(auth)",
    "/mfa-challenge",
    "/mfa-setup",
    "/vault/",
];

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
            return "/(app)/HomeScreen?justPaid=1";
        }

        // 2. Handle PayMongo Cancel Redirect
        if (path.includes("payment-cancelled")) {
            return "/(app)/Vaults";
        }

        // 3. Handle specific known legacy routes (Optional)
        // If you know an old link was exactly "vaulty://locker/123", you can map it here:
        if (path.includes("locker/")) {
            // Extract the ID and route it to the new vault detail screen
            const id = path.split("locker/")[1];
            return `/vault/${id}`;
        }

        // 4. Catch-All for ANY other old or invalid links
        // Check if the path starts with one of our known valid prefixes.
        // (We strip leading slashes just in case the OS formats it differently)
        const cleanPath = path.startsWith("/") ? path : `/${path}`;

        const isValidRoute = VALID_ROUTE_PREFIXES.some((prefix) =>
            cleanPath.startsWith(prefix),
        );

        if (!isValidRoute) {
            console.warn(
                `[Native Intent] Caught invalid/old route: "${path}". Redirecting to Home.`,
            );
            // Send them to the Home screen. The Auth Guard will bounce them to Sign-In if needed.
            return "/(app)/HomeScreen";
        }

        // 5. Default: normal, valid internal route
        return cleanPath;
    } catch (error) {
        // The Expo docs explicitly warn: DO NOT let this function crash.
        console.error("Native intent parsing failed:", error);
        return "/(app)/HomeScreen"; // Safe fallback instead of an error screen
    }
}
