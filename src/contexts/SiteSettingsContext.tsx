import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { STORE_DEFAULTS } from "@/config/storeDefaults";
import { applyTheme, SITE_THEME_STORAGE_KEY } from "@/lib/siteThemes";
import { fetchSiteSettings, uploadSiteImage, upsertSiteSetting, upsertSiteSettings } from "@/services/siteSettingsService";

const DEFAULT_THEME = "crimson";

const getInitialTheme = () => {
  if (typeof window === "undefined") return DEFAULT_THEME;
  return localStorage.getItem(SITE_THEME_STORAGE_KEY) || DEFAULT_THEME;
};

export interface FooterContentInput {
  description: string;
  whatsappUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  email: string;
  address: string;
}

interface SiteSettingsState {
  storeName: string;
  storeLogoUrl: string | null;
  heroImageUrl: string | null;
  heroTitle: string;
  heroSubtitle: string;
  productsBannerUrl: string | null;
  footerDescription: string;
  footerWhatsappUrl: string;
  footerFacebookUrl: string;
  footerInstagramUrl: string;
  footerTiktokUrl: string;
  footerYoutubeUrl: string;
  footerTelegramUrl: string;
  footerEmail: string;
  footerAddress: string;
  themeKey: string;
  loading: boolean;
  updateBranding: (name: string) => Promise<void>;
  uploadStoreLogo: (file: File) => Promise<string | null>;
  removeStoreLogo: () => Promise<void>;
  updateHeroText: (title: string, subtitle: string) => Promise<void>;
  uploadProductsBanner: (file: File) => Promise<string | null>;
  removeProductsBanner: () => Promise<void>;
  updateFooterContent: (content: FooterContentInput) => Promise<void>;
  updateTheme: (key: string) => Promise<void>;
  uploadHeroImage: (file: File) => Promise<string | null>;
  removeHeroImage: () => Promise<void>;
}

const defaultState: SiteSettingsState = {
  storeName: STORE_DEFAULTS.storeName,
  storeLogoUrl: STORE_DEFAULTS.storeLogoUrl,
  heroImageUrl: null,
  heroTitle: "",
  heroSubtitle: "",
  productsBannerUrl: null,
  footerDescription: STORE_DEFAULTS.footerDescription,
  footerWhatsappUrl: STORE_DEFAULTS.footerWhatsappUrl,
  footerFacebookUrl: STORE_DEFAULTS.footerFacebookUrl,
  footerInstagramUrl: STORE_DEFAULTS.footerInstagramUrl,
  footerTiktokUrl: STORE_DEFAULTS.footerTiktokUrl,
  footerYoutubeUrl: STORE_DEFAULTS.footerYoutubeUrl,
  footerTelegramUrl: STORE_DEFAULTS.footerTelegramUrl,
  footerEmail: STORE_DEFAULTS.footerEmail,
  footerAddress: STORE_DEFAULTS.footerAddress,
  themeKey: DEFAULT_THEME,
  loading: true,
  updateBranding: async () => {},
  uploadStoreLogo: async () => null,
  removeStoreLogo: async () => {},
  updateHeroText: async () => {},
  uploadProductsBanner: async () => null,
  removeProductsBanner: async () => {},
  updateFooterContent: async () => {},
  updateTheme: async () => {},
  uploadHeroImage: async () => null,
  removeHeroImage: async () => {},
};

const SiteSettingsContext = createContext<SiteSettingsState>(defaultState);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [storeName, setStoreName] = useState(STORE_DEFAULTS.storeName);
  const [storeLogoUrl, setStoreLogoUrl] = useState<string | null>(null);
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [productsBannerUrl, setProductsBannerUrl] = useState<string | null>(null);
  const [footerDescription, setFooterDescription] = useState(STORE_DEFAULTS.footerDescription);
  const [footerWhatsappUrl, setFooterWhatsappUrl] = useState(STORE_DEFAULTS.footerWhatsappUrl);
  const [footerFacebookUrl, setFooterFacebookUrl] = useState(STORE_DEFAULTS.footerFacebookUrl);
  const [footerInstagramUrl, setFooterInstagramUrl] = useState(STORE_DEFAULTS.footerInstagramUrl);
  const [footerTiktokUrl, setFooterTiktokUrl] = useState(STORE_DEFAULTS.footerTiktokUrl);
  const [footerYoutubeUrl, setFooterYoutubeUrl] = useState(STORE_DEFAULTS.footerYoutubeUrl);
  const [footerTelegramUrl, setFooterTelegramUrl] = useState(STORE_DEFAULTS.footerTelegramUrl);
  const [footerEmail, setFooterEmail] = useState(STORE_DEFAULTS.footerEmail);
  const [footerAddress, setFooterAddress] = useState(STORE_DEFAULTS.footerAddress);
  const [themeKey, setThemeKey] = useState(getInitialTheme);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSiteSettings()
      .then((settings) => {
        const theme = settings.theme_key || DEFAULT_THEME;

        setStoreName(settings.store_name || STORE_DEFAULTS.storeName);
        setStoreLogoUrl(settings.store_logo_url || null);
        setHeroImageUrl(settings.hero_image_url || null);
        setHeroTitle(settings.hero_title || "");
        setHeroSubtitle(settings.hero_subtitle || "");
        setProductsBannerUrl(settings.products_banner_url || null);
        setFooterDescription(settings.footer_description || STORE_DEFAULTS.footerDescription);
        setFooterWhatsappUrl(settings.footer_whatsapp_url || STORE_DEFAULTS.footerWhatsappUrl);
        setFooterFacebookUrl(settings.footer_facebook_url || STORE_DEFAULTS.footerFacebookUrl);
        setFooterInstagramUrl(settings.footer_instagram_url || STORE_DEFAULTS.footerInstagramUrl);
        setFooterTiktokUrl(settings.footer_tiktok_url || STORE_DEFAULTS.footerTiktokUrl);
        setFooterYoutubeUrl(settings.footer_youtube_url || STORE_DEFAULTS.footerYoutubeUrl);
        setFooterTelegramUrl(settings.footer_telegram_url || STORE_DEFAULTS.footerTelegramUrl);
        setFooterEmail(settings.footer_email || STORE_DEFAULTS.footerEmail);
        setFooterAddress(settings.footer_address || STORE_DEFAULTS.footerAddress);
        setThemeKey(theme);
        applyTheme(theme);
        localStorage.setItem(SITE_THEME_STORAGE_KEY, theme);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateBranding = async (name: string) => {
    const nextName = name.trim() || STORE_DEFAULTS.storeName;
    setStoreName(nextName);
    await upsertSiteSetting("store_name", nextName);
  };

  const uploadStoreLogo = async (file: File): Promise<string | null> => {
    const url = await uploadSiteImage(file, "branding");
    setStoreLogoUrl(url);
    await upsertSiteSetting("store_logo_url", url);
    return url;
  };

  const removeStoreLogo = async () => {
    setStoreLogoUrl(null);
    await upsertSiteSetting("store_logo_url", "");
  };

  const updateHeroText = async (title: string, subtitle: string) => {
    const nextTitle = title.trim();
    const nextSubtitle = subtitle.trim();
    setHeroTitle(nextTitle);
    setHeroSubtitle(nextSubtitle);
    await upsertSiteSettings({ hero_title: nextTitle, hero_subtitle: nextSubtitle });
  };

  const uploadProductsBanner = async (file: File): Promise<string | null> => {
    const url = await uploadSiteImage(file, "products-banner");
    setProductsBannerUrl(url);
    await upsertSiteSetting("products_banner_url", url);
    return url;
  };

  const removeProductsBanner = async () => {
    setProductsBannerUrl(null);
    await upsertSiteSetting("products_banner_url", "");
  };

  const updateFooterContent = async (content: FooterContentInput) => {
    const next = {
      description: content.description.trim() || STORE_DEFAULTS.footerDescription,
      whatsappUrl: content.whatsappUrl.trim(),
      facebookUrl: content.facebookUrl.trim(),
      instagramUrl: content.instagramUrl.trim(),
      tiktokUrl: content.tiktokUrl.trim(),
      youtubeUrl: content.youtubeUrl.trim(),
      telegramUrl: content.telegramUrl.trim(),
      email: content.email.trim(),
      address: content.address.trim(),
    };

    setFooterDescription(next.description);
    setFooterWhatsappUrl(next.whatsappUrl);
    setFooterFacebookUrl(next.facebookUrl);
    setFooterInstagramUrl(next.instagramUrl);
    setFooterTiktokUrl(next.tiktokUrl);
    setFooterYoutubeUrl(next.youtubeUrl);
    setFooterTelegramUrl(next.telegramUrl);
    setFooterEmail(next.email);
    setFooterAddress(next.address);

    await upsertSiteSettings({
      footer_description: next.description,
      footer_whatsapp_url: next.whatsappUrl,
      footer_facebook_url: next.facebookUrl,
      footer_instagram_url: next.instagramUrl,
      footer_tiktok_url: next.tiktokUrl,
      footer_youtube_url: next.youtubeUrl,
      footer_telegram_url: next.telegramUrl,
      footer_email: next.email,
      footer_address: next.address,
    });
  };

  const updateTheme = async (key: string) => {
    setThemeKey(key);
    applyTheme(key);
    localStorage.setItem(SITE_THEME_STORAGE_KEY, key);
    await upsertSiteSetting("theme_key", key);
  };

  const uploadHeroImage = async (file: File): Promise<string | null> => {
    const url = await uploadSiteImage(file, "hero");
    setHeroImageUrl(url);
    await upsertSiteSetting("hero_image_url", url);
    return url;
  };

  const removeHeroImage = async () => {
    setHeroImageUrl(null);
    await upsertSiteSetting("hero_image_url", "");
  };

  return (
    <SiteSettingsContext.Provider
      value={{
        storeName,
        storeLogoUrl,
        heroImageUrl,
        heroTitle,
        heroSubtitle,
        productsBannerUrl,
        footerDescription,
        footerWhatsappUrl,
        footerFacebookUrl,
        footerInstagramUrl,
        footerTiktokUrl,
        footerYoutubeUrl,
        footerTelegramUrl,
        footerEmail,
        footerAddress,
        themeKey,
        loading,
        updateBranding,
        uploadStoreLogo,
        removeStoreLogo,
        updateHeroText,
        uploadProductsBanner,
        removeProductsBanner,
        updateFooterContent,
        updateTheme,
        uploadHeroImage,
        removeHeroImage,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export const useSiteSettings = () => useContext(SiteSettingsContext);
