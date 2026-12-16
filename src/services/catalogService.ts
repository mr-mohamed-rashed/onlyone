import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { fileToDataUrl, getLocalCategories, getLocalProducts } from "@/services/localStoreService";

export async function fetchActiveCategories() {
  if (!isSupabaseConfigured) {
    return getLocalCategories();
  }
  const { data, error } = await supabase.from("categories").select("*").order("name_ar");
  if (error) throw error;
  return data || [];
}

export async function fetchCategoryShowcase() {
  const { data: categories, error: categoriesError } = await supabase.from("categories").select("*").order("name_ar");
  if (categoriesError) throw categoriesError;

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name_ar, images, category_id, created_at")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (productsError) throw productsError;

  return (categories || []).map((category) => {
    const categoryProducts = (products || []).filter((product) => product.category_id === category.id);
    const coverProduct = categoryProducts.find((product) => product.images?.[0]);

    return {
      ...category,
      productCount: categoryProducts.length,
      coverImage: coverProduct?.images?.[0] || "",
      coverProductName: coverProduct?.name_ar || "",
    };
  });
}

export async function fetchProductStripImages(limit = 20) {
  if (!isSupabaseConfigured) {
    return getLocalProducts()
      .filter((p) => p.is_active && p.images?.[0])
      .slice(0, limit)
      .map((p) => ({ src: p.images[0], name: p.name_ar, id: p.id, price: p.price }));
  }
  const { data: categories, error: categoriesError } = await supabase.from("categories").select("id").order("name_ar");
  if (categoriesError) throw categoriesError;

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name_ar, price, images, category_id, created_at")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (productsError) throw productsError;

  const categoryBuckets = (categories || [])
    .map((category) => ({
      categoryId: category.id,
      products: (products || []).filter((product) => product.category_id === category.id && product.images?.[0]),
    }))
    .filter((bucket) => bucket.products.length > 0);

  const selected: { src: string; name: string; id: string; price: number }[] = [];
  let index = 0;

  while (selected.length < limit && categoryBuckets.some((bucket) => index < bucket.products.length)) {
    for (const bucket of categoryBuckets) {
      const product = bucket.products[index];
      if (product?.images?.[0]) {
        selected.push({ src: product.images[0], name: product.name_ar, id: product.id, price: product.price });
        if (selected.length === limit) break;
      }
    }
    index += 1;
  }

  if (selected.length > 0) return selected;

  return (products || [])
    .filter((product) => product.images?.[0])
    .slice(0, limit)
    .map((product) => ({ src: product.images[0], name: product.name_ar, id: product.id, price: product.price }));
}

export async function fetchFeaturedProducts(limit = 8) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .eq("is_featured", true)
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function fetchActiveProducts(options: { categoryId?: string; search?: string; limit?: number } = {}) {
  if (!isSupabaseConfigured) {
    let list = getLocalProducts().filter((p) => p.is_active);
    if (options.categoryId) list = list.filter((p) => p.category_id === options.categoryId);
    if (options.search?.trim()) {
      const q = options.search.trim().toLowerCase();
      list = list.filter((p) => p.name_ar.toLowerCase().includes(q));
    }
    if (options.limit) list = list.slice(0, options.limit);
    return list;
  }

  let query = supabase
    .from("products")
    .select("id, name_ar, description_ar, price, original_price, images, stock, is_featured, category_id")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (options.categoryId) query = query.eq("category_id", options.categoryId);
  if (options.search?.trim()) query = query.ilike("name_ar", `%${options.search.trim()}%`);
  if (options.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchProductById(id: string) {
  if (!isSupabaseConfigured) {
    const product = getLocalProducts().find((p) => p.id === id && p.is_active);
    if (!product) return null;
    const cat = getLocalCategories().find((c) => c.id === product.category_id);
    return { ...product, categories: cat ? { name_ar: cat.name_ar } : null };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, categories(name_ar)")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function fetchSimilarProducts(categoryId: string, productId: string, limit = 8) {
  if (!isSupabaseConfigured) {
    return getLocalProducts()
      .filter((p) => p.is_active && p.category_id === categoryId && p.id !== productId)
      .slice(0, limit);
  }

  const { data, error } = await supabase
    .from("products")
    .select("id, name_ar, description_ar, price, original_price, images, stock, is_featured")
    .eq("category_id", categoryId)
    .eq("is_active", true)
    .neq("id", productId)
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function uploadProductImage(file: File) {
  if (!isSupabaseConfigured) {
    return fileToDataUrl(file);
  }
  const safeName = file.name.replace(/[^\w.-]+/g, "-").toLowerCase();
  const path = `${Date.now()}-${safeName}`;
  const { data, error } = await supabase.storage.from("products").upload(path, file);
  if (error) throw error;

  const { data: urlData } = supabase.storage.from("products").getPublicUrl(data.path);
  return urlData.publicUrl;
}
