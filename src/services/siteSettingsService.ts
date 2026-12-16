import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { SITE_SETTING_KEYS, type SiteSettingKey } from "@/config/storeDefaults";
import { fileToDataUrl } from "@/services/localStoreService";

export type SiteSettingsMap = Partial<Record<SiteSettingKey, string>>;
const LOCAL_SETTINGS_KEY = "onlyone_local_site_settings";

export async function fetchSiteSettings() {
  if (!isSupabaseConfigured) {
    try {
      const raw = localStorage.getItem(LOCAL_SETTINGS_KEY);
      return raw ? (JSON.parse(raw) as SiteSettingsMap) : {};
    } catch {
      return {};
    }
  }
  const { data, error } = await supabase
    .from("site_settings")
    .select("key,value")
    .in("key", [...SITE_SETTING_KEYS]);

  if (error) throw error;

  return ((data || []) as { key: SiteSettingKey; value: string | null }[]).reduce<SiteSettingsMap>((acc, item) => {
    acc[item.key] = item.value || "";
    return acc;
  }, {});
}

export async function upsertSiteSetting(key: SiteSettingKey, value: string) {
  if (!isSupabaseConfigured) {
    const current = await fetchSiteSettings();
    localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify({ ...current, [key]: value }));
    return;
  }
  const { error } = await supabase.from("site_settings").upsert({ key, value }, { onConflict: "key" });
  if (error) throw error;
}

export async function upsertSiteSettings(settings: SiteSettingsMap) {
  const rows = Object.entries(settings).map(([key, value]) => ({ key, value: value || "" }));
  if (rows.length === 0) return;

  if (!isSupabaseConfigured) {
    const current = await fetchSiteSettings();
    localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify({ ...current, ...settings }));
    return;
  }

  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) throw error;
}

export async function uploadSiteImage(file: File, folder: string) {
  if (!isSupabaseConfigured) {
    return fileToDataUrl(file);
  }
  const safeName = file.name.replace(/[^\w.-]+/g, "-").toLowerCase();
  const path = `${folder}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from("site-images").upload(path, file, { upsert: true });
  if (error) throw error;

  const { data } = supabase.storage.from("site-images").getPublicUrl(path);
  return data.publicUrl;
}
