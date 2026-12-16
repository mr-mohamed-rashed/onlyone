import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async () => {
  const email = Deno.env.get("PRIMARY_ADMIN_EMAIL");
  const password = Deno.env.get("PRIMARY_ADMIN_PASSWORD");

  if (!email || !password) {
    return new Response(JSON.stringify({ error: "PRIMARY_ADMIN_EMAIL and PRIMARY_ADMIN_PASSWORD are required." }), { status: 400 });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  let userId: string | undefined;
  const { data: existing } = await supabaseAdmin.auth.admin.listUsers();
  const found = existing?.users?.find((user) => user.email === email);

  if (found) {
    userId = found.id;
    await supabaseAdmin.auth.admin.updateUserById(userId, { password });
  } else {
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    userId = created.user?.id;
  }

  await supabaseAdmin.from("profiles").upsert({ id: userId, is_admin: true }, { onConflict: "id" });

  return new Response(JSON.stringify({ success: true, email, user_id: userId }), {
    headers: { "Content-Type": "application/json" },
  });
});
