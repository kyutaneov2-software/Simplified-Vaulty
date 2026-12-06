// supabase/functions/create-checkout/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const PAYMONGO_SECRET_KEY = Deno.env.get("PAYMONGO_SECRET_KEY");
const PAYMONGO_API_URL = "https://api.paymongo.com/v1";
const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

serve(async (req: Request) => {
    if (req.method === "OPTIONS")
        return new Response("ok", { headers: corsHeaders });
    if (req.method !== "POST")
        return json({ error: "Method not allowed" }, 405);

    if (!PAYMONGO_SECRET_KEY)
        return json({ error: "Payments are not set up yet." }, 500);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? "",
        { global: { headers: { Authorization: authHeader } } },
    );
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) return json({ error: "Unauthorized" }, 401);

    // 1. Check if the user already has an active rental
    const { data: activeRental } = await supabase
        .from("rentals")
        .select("id")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .maybeSingle();

    if (activeRental) {
        return json(
            {
                error: "You already have an active vault rented. Return it before renting another.",
            },
            409,
        );
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return json({ error: "Invalid request" }, 400);
    }
    const vaultId = (body as { vaultId?: unknown } | null)?.vaultId;
    if (typeof vaultId !== "string" || !UUID_PATTERN.test(vaultId)) {
        return json({ error: "Invalid vault" }, 400);
    }

    const { data: vault, error: vaultError } = await supabase
        .from("vaults")
        .select("id, name, status, price_per_hour")
        .eq("id", vaultId)
        .maybeSingle();

    if (vaultError) return json({ error: "Could not look up that vault" }, 500);
    if (!vault) return json({ error: "Vault not found" }, 404);
    if (vault.status !== "available")
        return json({ error: "That vault was just taken" }, 409);

    const amount = vault.price_per_hour;
    if (!Number.isInteger(amount) || amount <= 0) {
        return json({ error: "This vault has no price set" }, 409);
    }

    const paymongoResponse = await fetch(
        `${PAYMONGO_API_URL}/checkout_sessions`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Basic ${btoa(PAYMONGO_SECRET_KEY + ":")}`,
            },
            body: JSON.stringify({
                data: {
                    attributes: {
                        line_items: [
                            {
                                name: `Rental for ${vault.name}`,
                                amount,
                                currency: "PHP",
                                quantity: 1,
                            },
                        ],
                        payment_method_types: ["qrph"],
                        success_url: "vaulty://payment-success",
                        cancel_url: "vaulty://payment-cancelled",
                        description: "Vaulty Rental Payment",
                        metadata: { user_id: user.id, vault_id: vault.id },
                    },
                },
            }),
        },
    );

    if (!paymongoResponse.ok) {
        const errorText = await paymongoResponse.text();
        console.error("PayMongo checkout failed with status", paymongoResponse.status, errorText);
        // Send the exact PayMongo error back to the app
        return json({ error: `PayMongo: ${paymongoResponse.status} - ${errorText}` }, 502);
    }

    const paymongoData = await paymongoResponse.json();
    const checkoutUrl = paymongoData?.data?.attributes?.checkout_url;
    if (typeof checkoutUrl !== "string") {
        return json({ error: "Could not start checkout" }, 502);
    }

    return json({ checkout_url: checkoutUrl });
});
