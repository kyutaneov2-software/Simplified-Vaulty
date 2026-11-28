// supabase/functions/paymongo-webhook/index.ts
//
// Receives PayMongo events and, for a paid checkout, creates the rental and
// locks the vault.
//
// Safety properties:
//  - The request signature is verified (constant-time compare) before anything else.
//  - The vault is claimed with a conditional update (status 'available' -> 'locked'),
//    so two payments for the same vault cannot both create a rental, and a
//    redelivered event does not create a second one.
//  - Processing failures return 500 so the event can be retried; handled
//    outcomes (including "paid but vault already taken") return 200.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const PAYMONGO_WEBHOOK_SECRET = Deno.env.get("PAYMONGO_WEBHOOK_SECRET");

const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);

function jsonResponse(body: unknown, status: number): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

function timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
}

async function verifySignature(payload: string, signatureHeader: string, secret: string): Promise<boolean> {
    const parts = signatureHeader.split(",");
    const timestamp = parts.find((p) => p.startsWith("t="))?.substring(2);
    // Test mode sends `te=`, live mode `li=` (the other is empty).
    const signature =
        parts.find((p) => p.startsWith("te="))?.substring(3) ||
        parts.find((p) => p.startsWith("li="))?.substring(3);

    if (!timestamp || !signature) return false;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
    );
    const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${payload}`));
    const expectedHex = Array.from(new Uint8Array(mac))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

    return timingSafeEqual(expectedHex, signature);
}

/** Creates the rental for a paid checkout. Throws on an unexpected database error. */
async function fulfil(userId: string, vaultId: string): Promise<void> {
    // Claim the vault atomically.
    const { data: claimed, error: claimError } = await supabaseAdmin
        .from("vaults")
        .update({ status: "locked" })
        .eq("id", vaultId)
        .eq("status", "available")
        .select("id");
    if (claimError) throw claimError;

    if (!claimed || claimed.length === 0) {
        // Not available: a redelivered event, or someone else paid first.
        const { data: existing, error: existingError } = await supabaseAdmin
            .from("rentals")
            .select("id")
            .eq("user_id", userId)
            .eq("vault_id", vaultId)
            .eq("is_active", true)
            .limit(1);
        if (existingError) throw existingError;

        if (existing && existing.length > 0) {
            console.log(`Duplicate event ignored: rental already exists for vault ${vaultId}`);
        } else {
            // Money was taken for a vault we can't give them. Needs a human refund.
            console.error(`NEEDS REFUND: user ${userId} paid for unavailable vault ${vaultId}`);
        }
        return;
    }

    const { error: rentalError } = await supabaseAdmin
        .from("rentals")
        .insert({ user_id: userId, vault_id: vaultId, is_active: true });

    if (rentalError) {
        // Undo the claim so the retry (or another renter) can succeed.
        await supabaseAdmin
            .from("vaults")
            .update({ status: "available" })
            .eq("id", vaultId)
            .eq("status", "locked");
        throw rentalError;
    }
    console.log(`Rental created for vault ${vaultId}`);
}

serve(async (req: Request) => {
    if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

    if (!PAYMONGO_WEBHOOK_SECRET) {
        console.error("PAYMONGO_WEBHOOK_SECRET is not set");
        return jsonResponse({ error: "Not configured" }, 500);
    }

    const rawBody = await req.text();
    const signatureHeader = req.headers.get("Paymongo-Signature") ?? "";
    if (!(await verifySignature(rawBody, signatureHeader, PAYMONGO_WEBHOOK_SECRET))) {
        console.error("Invalid webhook signature");
        return new Response("Invalid signature", { status: 401 });
    }

    let event: any;
    try {
        event = JSON.parse(rawBody);
    } catch {
        return jsonResponse({ error: "Invalid JSON" }, 400);
    }

    const eventType = event.data?.attributes?.type || event.type;
    const checkoutSession = event.data?.attributes?.data || event;
    const metadata = checkoutSession.attributes?.metadata;

    const isPaid =
        eventType === "checkout_session.payment.paid" ||
        checkoutSession.attributes?.payments?.[0]?.attributes?.status === "paid";

    const userId = metadata?.user_id;
    const vaultId = metadata?.vault_id;

    if (!isPaid || typeof userId !== "string" || typeof vaultId !== "string") {
        console.log(`Event ignored: type=${eventType}, paid=${isPaid}`);
        return jsonResponse({ received: true }, 200);
    }

    try {
        await fulfil(userId, vaultId);
        return jsonResponse({ received: true }, 200);
    } catch (error) {
        console.error("Webhook processing error:", error instanceof Error ? error.message : error);
        return jsonResponse({ error: "Processing failed" }, 500);
    }
});
