import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { uploadProductImage } from "@/services/catalogService";
import {
  deleteLocalCategory,
  deleteLocalProduct,
  getLocalCategories,
  getLocalProducts,
  saveLocalCategory,
  saveLocalProduct,
  updateLocalProductActive,
} from "@/services/localStoreService";

export async function fetchAdminStats() {
  if (!isSupabaseConfigured) {
    return {
      products: getLocalProducts().length,
      orders: 0,
      pending: 0,
      revenue: 0,
    };
  }
  const [{ count: products }, { count: orders }, { count: pending }, { data: revenue }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("total"),
  ]);

  return {
    products: products || 0,
    orders: orders || 0,
    pending: pending || 0,
    revenue: (revenue || []).reduce((sum: number, order: { total: number }) => sum + order.total, 0),
  };
}

export async function fetchAdminProductsAndCategories() {
  if (!isSupabaseConfigured) {
    return { products: getLocalProducts(), categories: getLocalCategories() };
  }
  const [{ data: products, error: productsError }, { data: categories, error: categoriesError }] = await Promise.all([
    supabase.from("products").select("*").order("created_at", { ascending: false }),
    supabase.from("categories").select("id, name_ar").order("name_ar"),
  ]);

  if (productsError) throw productsError;
  if (categoriesError) throw categoriesError;

  return { products: products || [], categories: categories || [] };
}

export async function saveAdminProduct(product: Record<string, unknown>, id?: string): Promise<string> {
  if (!isSupabaseConfigured) {
    return saveLocalProduct(product, id);
  }
  if (id) {
    const { error } = await supabase.from("products").update(product).eq("id", id);
    if (error) throw error;
    return id;
  }

  const { data, error } = await supabase.from("products").insert(product).select("id").single();
  if (error) throw error;
  return data.id;
}

export async function deleteAdminProduct(id: string) {
  if (!isSupabaseConfigured) {
    deleteLocalProduct(id);
    return;
  }
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function updateAdminProductActive(id: string, isActive: boolean) {
  if (!isSupabaseConfigured) {
    updateLocalProductActive(id, isActive);
    return;
  }
  const { error } = await supabase.from("products").update({ is_active: isActive }).eq("id", id);
  if (error) throw error;
}

export async function fetchAdminCategoriesWithCounts() {
  if (!isSupabaseConfigured) {
    const products = getLocalProducts();
    return getLocalCategories().map((cat) => ({
      ...cat,
      products_count: products.filter((p) => p.category_id === cat.id).length,
    }));
  }
  const { data: categories, error } = await supabase.from("categories").select("*").order("name_ar");
  if (error) throw error;

  const withCounts = await Promise.all(
    (categories || []).map(async (category) => {
      const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", category.id);
      return { ...category, products_count: count || 0 };
    })
  );

  return withCounts;
}

export async function saveAdminCategory(category: Record<string, unknown>, id?: string) {
  if (!isSupabaseConfigured) {
    saveLocalCategory(category, id);
    return;
  }
  const query = id ? supabase.from("categories").update(category).eq("id", id) : supabase.from("categories").insert(category);
  const { error } = await query;
  if (error) throw error;
}

export async function deleteAdminCategory(id: string) {
  if (!isSupabaseConfigured) {
    deleteLocalCategory(id);
    return;
  }
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;
}

export async function updateProductsCategory(fromCategoryId: string, toCategoryId: string | null) {
  const { error } = await supabase.from("products").update({ category_id: toCategoryId }).eq("category_id", fromCategoryId);
  if (error) throw error;
}

export { uploadProductImage };
