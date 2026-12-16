import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

export interface AuctionMeta {
  endAt: string | null;
  minBidStep: number;
  durationLabel?: string;
  isSold?: boolean;
}

export interface BidRecord {
  id: string;
  productId: string;
  bidderName: string;
  amount: number;
  createdAt: string;
}

const META_PREFIX = "auction_meta_";
const LOCAL_META_KEY = "onlyone_auction_meta_map";
const LOCAL_BIDS_PREFIX = "onlyone_bids_";

function readLocalMetaMap(): Record<string, AuctionMeta> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_META_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AuctionMeta>) : {};
  } catch {
    return {};
  }
}

function writeLocalMeta(productId: string, meta: AuctionMeta) {
  if (typeof window === "undefined") return;
  const map = readLocalMetaMap();
  map[productId] = meta;
  localStorage.setItem(LOCAL_META_KEY, JSON.stringify(map));
}

export function maskBidderName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "مزايد";
  const parts = trimmed.split(/\s+/);
  const first = parts[0]?.[0] || "م";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] || "" : "";
  return last ? `${first}*** ${last}.` : `${first}***`;
}

export async function fetchAllAuctionMeta(): Promise<Record<string, AuctionMeta>> {
  const localMap = readLocalMetaMap();
  if (!isSupabaseConfigured) return localMap;
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value")
      .like("key", `${META_PREFIX}%`);

    if (error || !data) return localMap;

    const merged = { ...localMap };
    for (const row of data) {
      const productId = row.key.replace(META_PREFIX, "");
      try {
        const parsed = JSON.parse(row.value) as AuctionMeta;
        merged[productId] = {
          endAt: parsed.endAt || null,
          minBidStep: Number(parsed.minBidStep) > 0 ? Number(parsed.minBidStep) : 50,
          durationLabel: parsed.durationLabel || "",
          isSold: Boolean(parsed.isSold),
        };
      } catch {
        // Ignore malformed entries
      }
    }
    return merged;
  } catch {
    return localMap;
  }
}

export async function fetchAuctionMeta(productId: string): Promise<AuctionMeta> {
  const localMap = readLocalMetaMap();
  const fallback = localMap[productId] || { endAt: null, minBidStep: 50 };
  if (!isSupabaseConfigured) return fallback;

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", `${META_PREFIX}${productId}`)
      .maybeSingle();

    if (error || !data?.value) return fallback;
    const parsed = JSON.parse(data.value) as AuctionMeta;
    const result: AuctionMeta = {
      endAt: parsed.endAt || null,
      minBidStep: Number(parsed.minBidStep) > 0 ? Number(parsed.minBidStep) : 50,
      durationLabel: parsed.durationLabel || "",
      isSold: Boolean(parsed.isSold),
    };
    writeLocalMeta(productId, result);
    return result;
  } catch {
    return fallback;
  }
}

export async function saveAuctionMeta(productId: string, meta: AuctionMeta): Promise<void> {
  writeLocalMeta(productId, meta);
  if (!isSupabaseConfigured) return;
  try {
    await supabase
      .from("site_settings")
      .upsert(
        {
          key: `${META_PREFIX}${productId}`,
          value: JSON.stringify(meta),
        },
        { onConflict: "key" }
      );
  } catch {
    // Keep local cache even if site_settings write fails
  }
}

function readLocalBids(productId: string): BidRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`${LOCAL_BIDS_PREFIX}${productId}`);
    return raw ? (JSON.parse(raw) as BidRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalBids(productId: string, bids: BidRecord[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${LOCAL_BIDS_PREFIX}${productId}`, JSON.stringify(bids));
}

export async function fetchProductBids(productId: string): Promise<BidRecord[]> {
  const localBids = readLocalBids(productId);
  if (!isSupabaseConfigured) return localBids.sort((a, b) => b.amount - a.amount);
  try {
    // Try reading from `bids` table if the auction migration has been applied
    const { data, error } = await (supabase as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (col: string, val: string) => {
            order: (col: string, opts: { ascending: boolean }) => Promise<{ data: Array<{ id: string; product_id: string; bidder_name: string; amount: number; created_at: string }> | null; error: unknown }>;
          };
        };
      };
    })
      .from("bids")
      .select("id, product_id, bidder_name, amount, created_at")
      .eq("product_id", productId)
      .order("amount", { ascending: false });

    if (!error && data) {
      const mapped: BidRecord[] = data.map((row) => ({
        id: row.id,
        productId: row.product_id,
        bidderName: row.bidder_name,
        amount: Number(row.amount),
        createdAt: row.created_at,
      }));
      return mapped;
    }
  } catch {
    // Fallback to localStorage bids when `bids` table does not exist yet
  }
  return localBids.sort((a, b) => b.amount - a.amount);
}

export async function fetchBidSummaries(productIds: string[]): Promise<Record<string, { highestBid: number | null; bidCount: number }>> {
  const summary: Record<string, { highestBid: number | null; bidCount: number }> = {};
  for (const id of productIds) {
    const localBids = readLocalBids(id);
    if (localBids.length > 0) {
      const max = Math.max(...localBids.map((b) => b.amount));
      summary[id] = { highestBid: max, bidCount: localBids.length };
    }
  }

  if (!isSupabaseConfigured || productIds.length === 0) return summary;

  try {
    const { data, error } = await (supabase as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          in: (col: string, vals: string[]) => Promise<{ data: Array<{ product_id: string; amount: number }> | null; error: unknown }>;
        };
      };
    })
      .from("bids")
      .select("product_id, amount")
      .in("product_id", productIds);

    if (!error && data) {
      const remoteGrouped: Record<string, number[]> = {};
      for (const row of data) {
        if (!remoteGrouped[row.product_id]) remoteGrouped[row.product_id] = [];
        remoteGrouped[row.product_id].push(Number(row.amount));
      }
      for (const [pid, amounts] of Object.entries(remoteGrouped)) {
        summary[pid] = {
          highestBid: Math.max(...amounts),
          bidCount: amounts.length,
        };
      }
    }
  } catch {
    // Ignore when `bids` table is not created yet
  }

  return summary;
}

export async function placeBid(params: {
  productId: string;
  userId?: string | null;
  bidderName: string;
  amount: number;
}): Promise<BidRecord> {
  const newBid: BidRecord = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
    productId: params.productId,
    bidderName: maskBidderName(params.bidderName),
    amount: params.amount,
    createdAt: new Date().toISOString(),
  };

  let savedToRemote = false;
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await (supabase as unknown as {
        from: (table: string) => {
          insert: (row: Record<string, unknown>) => {
            select: (cols: string) => {
              single: () => Promise<{ data: { id: string; product_id: string; bidder_name: string; amount: number; created_at: string } | null; error: unknown }>;
            };
          };
        };
      })
        .from("bids")
        .insert({
          product_id: params.productId,
          user_id: params.userId || null,
          bidder_name: newBid.bidderName,
          amount: params.amount,
        })
        .select("id, product_id, bidder_name, amount, created_at")
        .single();

      if (!error && data) {
        savedToRemote = true;
        newBid.id = data.id;
        newBid.createdAt = data.created_at;
      }
    } catch {
      // Fallback to localStorage below
    }
  }

  if (!savedToRemote) {
    const existing = readLocalBids(params.productId);
    writeLocalBids(params.productId, [newBid, ...existing]);
  }

  return newBid;
}
