import { supabase } from "@/integrations/supabase/client";

export async function fetchUserOrders(userId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select("id, total, status, customer_name, created_at, order_items(quantity, product_name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchWishlistProducts(productIds: string[]) {
  if (productIds.length === 0) return [];

  const { data, error } = await supabase
    .from("products")
    .select("id, name_ar, price, original_price, images, stock")
    .in("id", productIds);

  if (error) throw error;
  return data || [];
}

export async function updateProfile(userId: string, profile: { full_name: string; phone: string; address: string }) {
  const { error } = await supabase.from("profiles").update(profile).eq("id", userId);
  if (error) throw error;
}
