import { supabase } from "@/integrations/supabase/client";

export async function loginWithPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

export async function signupWithPassword(input: { email: string; password: string; fullName: string; redirectTo: string }) {
  const email = input.email.trim();
  const fullName = input.fullName.trim() || email;

  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: input.redirectTo,
    },
  });

  if (error) throw error;

  if (data.user?.id && data.session) {
    await supabase.from("profiles").upsert({ id: data.user.id, full_name: fullName, is_admin: false }, { onConflict: "id" });
  }

  return { needsEmailConfirmation: Boolean(data.user && !data.session) };
}

export async function sendPasswordResetEmail(email: string, redirectTo: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

export async function loginWithProvider(provider: "google" | "facebook", redirectTo: string) {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  });
  if (error) throw error;
}
