import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };

  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const email = Deno.env.get("PRIMARY_ADMIN_EMAIL");
    const password = Deno.env.get("PRIMARY_ADMIN_PASSWORD");
    const fullName = Deno.env.get("PRIMARY_ADMIN_NAME") || "Store Admin";

    if (!email || !password) {
      return new Response(JSON.stringify({ error: "PRIMARY_ADMIN_EMAIL and PRIMARY_ADMIN_PASSWORD are required." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existing = existingUsers?.users?.find((user) => user.email === email);

    let userId: string;

    if (existing) {
      await supabaseAdmin.auth.admin.updateUserById(existing.id, { password });
      userId = existing.id;
    } else {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (error) throw error;
      userId = data.user!.id;
    }

    await supabaseAdmin.from("profiles").upsert(
      {
        id: userId,
        full_name: fullName,
        is_admin: true,
      },
      { onConflict: "id" }
    );

    return new Response(JSON.stringify({ success: true, email, message: "Admin user ready" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
