// src/lib/rentals.ts
// Data access for rentals. Screens call these instead of building queries.

import { ActiveRental, parseActiveRental } from "@/lib/parsers";
import { supabase } from "@/lib/supabase";

/** Most recent active rental for the user, or null. Throws on a query error. */
export async function fetchActiveRental(
    userId: string,
): Promise<ActiveRental | null> {
    const { data, error } = await supabase
        .from("rentals")
        .select(
            "id, vault_id, start_time, vaults ( name, location, last_seen_at )",
        )
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("start_time", { ascending: false })
        .limit(1);

    if (error) throw error;
    return data && data.length > 0 ? parseActiveRental(data[0]) : null;
}

const sleep = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function waitForActiveRental(
    userId: string,
    {
        attempts = 15,
        intervalMs = 2000,
    }: { attempts?: number; intervalMs?: number } = {},
): Promise<ActiveRental | null> {
    for (let i = 0; i < attempts; i++) {
        try {
            const rental = await fetchActiveRental(userId);
            if (rental) return rental;
        } catch (e) {
            // Ignore single polling failures; a later attempt may succeed.
            console.warn(
                "Poll tick failed:",
                e instanceof Error ? e.message : e,
            );
        }
        if (i < attempts - 1) await sleep(intervalMs);
    }
    return null;
}
