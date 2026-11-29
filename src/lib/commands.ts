// src/lib/commands.ts
import { supabase } from "@/lib/supabase";

const sleep = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Sends an unlock command. Returns true if the ESP32 acknowledged it, false if it timed out.
 */
export async function sendUnlockCommand(
    vaultId: string,
    userId: string,
): Promise<boolean> {
    // 1. Send the command to the database
    const { data, error } = await supabase
        .from("vault_commands")
        .insert({ vault_id: vaultId, user_id: userId })
        .select("id")
        .single();

    if (error || !data) {
        console.error("Failed to send command:", error);
        return false;
    }

    const commandId = data.id;

    // 2. Poll the command for up to 10 seconds to see if the ESP32 completed it
    for (let i = 0; i < 10; i++) {
        await sleep(1000); // Wait 1 second between checks

        const { data: command } = await supabase
            .from("vault_commands")
            .select("status")
            .eq("id", commandId)
            .single();

        if (command?.status === "completed") {
            return true; // ESP32 acknowledged!
        }
    }

    return false; // Timed out
}
