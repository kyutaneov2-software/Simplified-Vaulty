// src/lib/commands.ts
import { supabase } from "@/lib/supabase";

const sleep = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function sendVaultCommand(
    vaultId: string,
    userId: string,
    type: "unlock" | "lock",
): Promise<boolean> {
    const { data, error } = await supabase
        .from("vault_commands")
        .insert({ vault_id: vaultId, user_id: userId, command_type: type })
        .select("id")
        .single();

    if (error || !data) {
        console.error("Insert error:", error);
        return false;
    }

    const commandId = data.id;

    // Wait up to 15 seconds for the ESP32 to respond
    for (let i = 0; i < 15; i++) {
        await sleep(1000);
        const { data: command } = await supabase
            .from("vault_commands")
            .select("status")
            .eq("id", commandId)
            .single();

        if (command?.status === "completed") return true;
    }
    return false;
}
