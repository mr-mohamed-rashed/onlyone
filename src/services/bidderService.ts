export interface VerifiedBidder {
  id: string;
  fullName: string;
  whatsappPhone: string;
  verifiedAt: string;
  notificationsEnabled?: boolean;
  avatarUrl?: string;
}

export interface BidderInterestRecord {
  bidderId: string;
  fullName: string;
  whatsappPhone: string;
  productId: string;
  productName: string;
  categoryName?: string;
  amount: number;
  createdAt: string;
}

const BIDDER_STORAGE_KEY = "onlyone_verified_bidder";
const INTERESTS_STORAGE_KEY = "onlyone_bidder_interests";

// Temporary store WhatsApp number (can be overridden in Admin Settings -> footer_whatsapp_url)
export const DEFAULT_STORE_WHATSAPP = "201000000000";

export function extractWhatsappDigits(urlOrPhone?: string | null): string {
  if (!urlOrPhone) return DEFAULT_STORE_WHATSAPP;
  const digits = urlOrPhone.replace(/\D/g, "");
  return digits.length >= 10 ? digits : DEFAULT_STORE_WHATSAPP;
}

export function normalizePhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length === 12) {
    return digits;
  }
  if (digits.startsWith("01") && digits.length === 11) {
    return `2${digits}`;
  }
  if (digits.startsWith("1") && digits.length === 10) {
    return `20${digits}`;
  }
  return digits;
}

export function extractEgyptianMobileDigits(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length > 10) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function isValidWhatsappPhone(raw: string): boolean {
  const normalized = normalizePhoneNumber(raw);
  return /^201[0125]\d{8}$/.test(normalized);
}

export function generateVerificationCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function buildWhatsappVerificationUrl(storeWhatsappUrl: string | undefined, code: string, fullName: string): string {
  const storeDigits = extractWhatsappDigits(storeWhatsappUrl);
  const message = `مرحباً OnlyOne، أرغب في توثيق حسابي للمزايدة.\nالاسم: ${fullName}\nكود التفعيل: ${code}`;
  return `https://wa.me/${storeDigits}?text=${encodeURIComponent(message)}`;
}

export function getVerifiedBidder(): VerifiedBidder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(BIDDER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as VerifiedBidder) : null;
  } catch {
    return null;
  }
}

export function saveVerifiedBidder(params: {
  fullName: string;
  whatsappPhone: string;
  notificationsEnabled?: boolean;
  avatarUrl?: string;
}): VerifiedBidder {
  const existing = getVerifiedBidder();
  const bidder: VerifiedBidder = {
    id: existing?.id || `bidder-${Date.now()}`,
    fullName: params.fullName.trim(),
    whatsappPhone: normalizePhoneNumber(params.whatsappPhone),
    verifiedAt: new Date().toISOString(),
    notificationsEnabled: params.notificationsEnabled ?? existing?.notificationsEnabled ?? false,
    avatarUrl: params.avatarUrl !== undefined ? params.avatarUrl : existing?.avatarUrl,
  };
  localStorage.setItem(BIDDER_STORAGE_KEY, JSON.stringify(bidder));
  window.dispatchEvent(new Event("onlyone-bidder-changed"));
  return bidder;
}

export function updateVerifiedBidderProfile(params: { fullName: string; avatarUrl?: string | null }): VerifiedBidder | null {
  const existing = getVerifiedBidder();
  if (!existing) return null;
  const updated: VerifiedBidder = {
    ...existing,
    fullName: params.fullName.trim() || existing.fullName,
    avatarUrl: params.avatarUrl === null ? undefined : params.avatarUrl ?? existing.avatarUrl,
  };
  localStorage.setItem(BIDDER_STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("onlyone-bidder-changed"));
  return updated;
}

export function setBidderNotificationsEnabled(enabled: boolean) {
  const existing = getVerifiedBidder();
  if (!existing) return;
  const updated: VerifiedBidder = { ...existing, notificationsEnabled: enabled };
  localStorage.setItem(BIDDER_STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event("onlyone-bidder-changed"));
}

export function clearVerifiedBidder() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(BIDDER_STORAGE_KEY);
  window.dispatchEvent(new Event("onlyone-bidder-changed"));
}

export function recordBidderInterest(entry: BidderInterestRecord) {
  if (typeof window === "undefined") return;
  const list = getBidderInterests();
  localStorage.setItem(INTERESTS_STORAGE_KEY, JSON.stringify([entry, ...list].slice(0, 200)));
}

export function getBidderInterests(): BidderInterestRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(INTERESTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as BidderInterestRecord[]) : [];
  } catch {
    return [];
  }
}
