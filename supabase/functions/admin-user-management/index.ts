import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const supabaseUser = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user } } = await supabaseUser.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });

    const { data: profile } = await supabaseAdmin.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
    if (!profile?.is_admin) return new Response(JSON.stringify({ error: "Not admin" }), { status: 403, headers: corsHeaders });

    const body = await req.json();
    const { action, ...params } = body;

    // Update email (of current user)
    if (action === "update_email") {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(user.id, { email: params.email });
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Update password (of current user)
    if (action === "update_password") {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(user.id, { password: params.password });
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // List only admin users
    if (action === "list_admins") {
      const { data: adminProfiles } = await supabaseAdmin.from("profiles").select("id, is_admin").eq("is_admin", true);
      if (!adminProfiles || adminProfiles.length === 0) return new Response(JSON.stringify({ users: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

      const adminIds = adminProfiles.map(p => p.id);
      const { data: allUsers } = await supabaseAdmin.auth.admin.listUsers();
      const admins = (allUsers?.users || [])
        .filter(u => adminIds.includes(u.id))
        .map(u => ({
          id: u.id,
          email: u.email,
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at,
          is_admin: true,
        }));

      return new Response(JSON.stringify({ users: admins }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Create new admin account
    if (action === "create_admin") {
      const { data: newUser, error } = await supabaseAdmin.auth.admin.createUser({
        email: params.email,
        password: params.password,
        email_confirm: true,
      });
      if (error) throw error;
      // Set is_admin = true in profiles
      await supabaseAdmin.from("profiles").upsert({
        id: newUser.user!.id,
        is_admin: true,
      }, { onConflict: "id" });
      return new Response(JSON.stringify({ success: true, user_id: newUser.user?.id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Create regular user
    if (action === "create_user") {
      const { data: newUser, error } = await supabaseAdmin.auth.admin.createUser({
        email: params.email,
        password: params.password,
        email_confirm: true,
      });
      if (error) throw error;
      return new Response(JSON.stringify({ success: true, user_id: newUser.user?.id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Delete any user
    if (action === "delete_user") {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(params.user_id);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Check if user is admin (used after login)
    if (action === "check_admin") {
      const { data: targetProfile } = await supabaseAdmin.from("profiles").select("is_admin").eq("id", params.user_id).maybeSingle();
      return new Response(JSON.stringify({ is_admin: targetProfile?.is_admin || false }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), { status: 400, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" } });
  }
});
