import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), { status: 401, headers: { ...CORS, "Content-Type": "application/json" } });
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: uData, error: uErr } = await userClient.auth.getUser();
    if (uErr || !uData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...CORS, "Content-Type": "application/json" } });
    }

    const { organization_id, plan_code, payment_provider = "sslcommerz", ai_addon_credits = 0 } = await req.json();
    const adminClient = createClient(url, serviceKey);

    // Strictly verify caller is an ACTIVE ADMIN of organization_id
    const { data: mem } = await adminClient
      .from("memberships")
      .select("role")
      .eq("organization_id", organization_id)
      .eq("user_id", uData.user.id)
      .eq("status", "ACTIVE")
      .single();

    if (!mem || mem.role !== "ADMIN") {
      return new Response(JSON.stringify({ error: "Only Chamber Admins can upgrade subscriptions." }), { status: 403, headers: { ...CORS, "Content-Type": "application/json" } });
    }

    const { data: plan } = await adminClient.from("plans").select("*").eq("code", plan_code).single();
    if (!plan) {
      return new Response(JSON.stringify({ error: "Plan not found" }), { status: 404, headers: { ...CORS, "Content-Type": "application/json" } });
    }

    const now = new Date();
    const periodEnd = new Date(now.getTime() + 30 * 86400_000).toISOString();

    const { data: existingSub } = await adminClient
      .from("subscriptions")
      .select("*")
      .eq("organization_id", organization_id)
      .maybeSingle();

    let subId: string;
    if (existingSub) {
      const { data: updated, error } = await adminClient
        .from("subscriptions")
        .update({
          plan_id: plan.id,
          status: "ACTIVE",
          payment_provider,
          ai_addon_credits: (existingSub.ai_addon_credits || 0) + Number(ai_addon_credits),
          current_period_start: now.toISOString(),
          current_period_end: periodEnd,
          updated_at: now.toISOString(),
        })
        .eq("id", existingSub.id)
        .select("id")
        .single();
      if (error) throw error;
      subId = updated.id;
    } else {
      const { data: inserted, error } = await adminClient
        .from("subscriptions")
        .insert({
          organization_id,
          plan_id: plan.id,
          status: "ACTIVE",
          payment_provider,
          ai_addon_credits: Number(ai_addon_credits),
          current_period_start: now.toISOString(),
          current_period_end: periodEnd,
        })
        .select("id")
        .single();
      if (error) throw error;
      subId = inserted.id;
    }

    const totalBdt = plan.price_bdt_monthly + Number(ai_addon_credits) * 2;
    const invNo = `INV-${now.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}-${organization_id.slice(0, 4).toUpperCase()}`;

    const { data: inv, error: invErr } = await adminClient
      .from("invoices")
      .insert({
        organization_id,
        subscription_id: subId,
        invoice_number: invNo,
        amount_bdt: totalBdt,
        currency: "BDT",
        status: "PAID",
        gateway_reference: `${payment_provider.toUpperCase()}-${now.getTime().toString().slice(-6)}`,
        paid_at: now.toISOString(),
      })
      .select("*")
      .single();
    if (invErr) throw invErr;

    return new Response(
      JSON.stringify({
        plan_code: plan.code,
        status: "ACTIVE",
        payment_provider,
        invoice_number: inv.invoice_number,
        amount_bdt: inv.amount_bdt,
      }),
      { headers: { ...CORS, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...CORS, "Content-Type": "application/json" } });
  }
});
