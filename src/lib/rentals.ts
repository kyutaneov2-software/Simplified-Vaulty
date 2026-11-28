// src/lib/rentals.ts
// Data access for rentals. Screens call these instead of building queries.

import { supabase } from "@/lib/supabase";
import { ActiveRental, parseActiveRental } from "@/lib/parsers";

/** Most recent active rental for the user, or null. Throws on a query error. */
export async function fetchActiveRental(userId: string): Promise<ActiveRental | null> {
    const { data, error } = await supabase
        .from("rentals")
        .select("id, start_time, vaults ( name, location )")
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("start_time", { ascending: false })
        .limit(1);

    if (error) throw error;
    return data && data.length > 0 ? parseActiveRental(data[0]) : null;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * After paying, the rental is created by the payment webhook, not by the app.
 * Poll briefly so we only claim success once the database agrees.
 */
export async function waitForActiveRental(
    userId: string,
    { attempts = 6, intervalMs = 2000 }: { attempts?: number; intervalMs?: number } = {},
): Promise<ActiveRental | null> {
    for (let i = 0; i < attempts; i++) {
        const rental = await fetchActiveRental(userId);
        if (rental) return rental;
        if (i < attempts - 1) await sleep(intervalMs);
    }
    return null;
}
