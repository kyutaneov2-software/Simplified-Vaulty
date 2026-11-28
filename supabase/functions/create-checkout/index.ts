// supabase/functions/create-checkout/index.ts
//
// Creates a PayMongo checkout session for ONE hour of ONE vault.
// The price and availability come from the database, never from the client:
// a request body can say which vault, but not what it costs.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const PAYMONGO_SECRET_KEY = Deno.env.get("PAYMONGO_SECRET_KEY");
const PAYMONGO_API_URL = "https://api.paymongo.com/v1";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

serve(async (req: Request) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    if (!PAYMONGO_SECRET_KEY) {
        console.error("PAYMONGO_SECRET_KEY is not set");
        return json({ error: "Payments are not set up yet." }, 500);
    }

    // 1. Who is asking? (RLS applies to everything below via this client.)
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

    // 2. Validate the request: only a vault id is accepted.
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

    // 3. Price and availability come from the database.
    const { data: vault, error: vaultError } = await supabase
        .from("vaults")
        .select("id, name, status, price_per_hour")
        .eq("id", vaultId)
        .maybeSingle();

    if (vaultError) {
        console.error("Vault lookup failed:", vaultError.message);
        return json({ error: "Could not look up that vault" }, 500);
    }
    if (!vault) return json({ error: "Vault not found" }, 404);
    if (vault.status !== "available") return json({ error: "That vault was just taken" }, 409);

    const amount = vault.price_per_hour;
    if (!Number.isInteger(amount) || amount <= 0) {
        return json({ error: "This vault has no price set" }, 409);
    }

    // 4. Create the checkout session. Amount is in centavos.
    const paymongoResponse = await fetch(`${PAYMONGO_API_URL}/checkout_sessions`, {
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
                    // Read back by the webhook to know who paid for what.
                    metadata: { user_id: user.id, vault_id: vault.id },
                },
            },
        }),
    });

    if (!paymongoResponse.ok) {
        // Log the status only; the body can echo request details.
        console.error("PayMongo checkout failed with status", paymongoResponse.status);
        return json({ error: "Could not start checkout" }, 502);
    }

    const paymongoData = await paymongoResponse.json();
    const checkoutUrl = paymongoData?.data?.attributes?.checkout_url;
    if (typeof checkoutUrl !== "string") {
        console.error("PayMongo response had no checkout_url");
        return json({ error: "Could not start checkout" }, 502);
    }

    return json({ checkout_url: checkoutUrl });
});
