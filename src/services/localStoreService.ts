export interface LocalCategory {
  id: string;
  name_ar: string;
  slug: string;
  created_at: string;
}

export interface LocalProduct {
  id: string;
  category_id: string | null;
  name_ar: string;
  description_ar: string | null;
  price: number;
  original_price: number | null;
  images: string[];
  stock: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

const CATEGORIES_KEY = "onlyone_local_categories";
const PRODUCTS_KEY = "onlyone_local_products";
const META_KEY = "onlyone_auction_meta_map";

const DEFAULT_CATEGORIES: LocalCategory[] = [
  { id: "cat-onepiece", name_ar: "ملابس ون بيس", slug: "one-piece", created_at: new Date().toISOString() },
  { id: "cat-watches", name_ar: "ساعات", slug: "watches", created_at: new Date().toISOString() },
  { id: "cat-antiques", name_ar: "أنتيكات", slug: "antiques", created_at: new Date().toISOString() },
];

function buildInitialDemoProducts(): LocalProduct[] {
  const now = Date.now();
  const cats = ["cat-onepiece", "cat-watches", "cat-antiques"];
  const metaMap: Record<string, { endAt: string | null; minBidStep: number; durationLabel?: string; isSold?: boolean }> = {};

  const items: LocalProduct[] = Array.from({ length: 12 }, (_, idx) => {
    const i = idx + 1;
    const id = `demo-piece-${i}`;
    const isSold = i === 3 || i === 8;
    const hours = i % 2 === 0 ? 24 : 4;
    metaMap[id] = {
      endAt: new Date(now + (hours + i * 0.5) * 3600 * 1000).toISOString(),
      minBidStep: 50,
      durationLabel: hours === 4 ? "مزاد فلاش 4 ساعات" : "مزاد 24 ساعة",
      isSold,
    };

    return {
      id,
      category_id: cats[idx % cats.length],
      name_ar: `قطعة أصلية #${i}`,
      description_ar: `قطعة حصرية من OnlyOne بنسخة واحدة 1/1 — رقم الإصدار #${i}.`,
      price: 1000 + i * 350,
      original_price: null,
      images: ["/demo-product.jpg"],
      stock: isSold ? 0 : 1,
      is_active: true,
      is_featured: i <= 4,
      created_at: new Date(now - i * 60000).toISOString(),
      updated_at: new Date(now - i * 60000).toISOString(),
    };
  });

  if (typeof window !== "undefined" && !localStorage.getItem(META_KEY)) {
    localStorage.setItem(META_KEY, JSON.stringify(metaMap));
  }

  return items;
}

export function getLocalCategories(): LocalCategory[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES;
  const raw = localStorage.getItem(CATEGORIES_KEY);
  if (raw === null) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    return DEFAULT_CATEGORIES;
  }
  try {
    const parsed = JSON.parse(raw) as LocalCategory[];
    let changed = false;
    const cleaned = parsed.map((c) => {
      if (c.name_ar === "ساعات نادرة") {
        changed = true;
        return { ...c, name_ar: "ساعات" };
      }
      return c;
    });
    if (changed) localStorage.setItem(CATEGORIES_KEY, JSON.stringify(cleaned));
    return cleaned;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveLocalCategory(category: Partial<LocalCategory>, id?: string) {
  const list = getLocalCategories();
  if (id) {
    const updated = list.map((c) => (c.id === id ? { ...c, ...category } : c));
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
    return;
  }
  const newCat: LocalCategory = {
    id: `cat-${Date.now()}`,
    name_ar: category.name_ar || "قسم جديد",
    slug: category.slug || `cat-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify([...list, newCat]));
}

export function deleteLocalCategory(id: string) {
  const list = getLocalCategories().filter((c) => c.id !== id);
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(list));
}

export function getLocalProducts(): LocalProduct[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(PRODUCTS_KEY);
  if (raw === null) {
    const initial = buildInitialDemoProducts();
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as LocalProduct[];
    let changed = false;
    const cleaned = parsed.map((p) => {
      const nextName = p.name_ar
        .replace("قطعة أصلية نادرة", "قطعة أصلية")
        .replace("قطعة أصلية بنسخة واحدة", "قطعة أصلية");
      const nextDesc = p.description_ar
        ? p.description_ar.replace("بنسخة وحيدة 1/1", "بنسخة واحدة 1/1")
        : p.description_ar;
      if (nextName !== p.name_ar || nextDesc !== p.description_ar) {
        changed = true;
        return { ...p, name_ar: nextName, description_ar: nextDesc };
      }
      return p;
    });
    if (changed) localStorage.setItem(PRODUCTS_KEY, JSON.stringify(cleaned));
    return cleaned;
  } catch {
    return [];
  }
}

export function saveLocalProduct(product: Record<string, unknown>, id?: string): string {
  const list = getLocalProducts();
  const nowIso = new Date().toISOString();
  if (id) {
    const updated = list.map((p) => (p.id === id ? { ...p, ...product, updated_at: nowIso } : p));
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
    return id;
  }
  const newId = `piece-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newItem: LocalProduct = {
    id: newId,
    category_id: (product.category_id as string | null) ?? null,
    name_ar: String(product.name_ar || "قطعة جديدة"),
    description_ar: (product.description_ar as string | null) ?? null,
    price: Number(product.price || 0),
    original_price: (product.original_price as number | null) ?? null,
    images: Array.isArray(product.images) ? (product.images as string[]) : [],
    stock: Number(product.stock ?? 1),
    is_active: product.is_active !== false,
    is_featured: Boolean(product.is_featured),
    created_at: nowIso,
    updated_at: nowIso,
  };
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify([newItem, ...list]));
  return newId;
}

export function deleteLocalProduct(id: string) {
  const list = getLocalProducts().filter((p) => p.id !== id);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));
}

export function updateLocalProductActive(id: string, isActive: boolean) {
  const list = getLocalProducts().map((p) => (p.id === id ? { ...p, is_active: isActive } : p));
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
