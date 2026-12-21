export const STORE_DEFAULTS = {
  storeName: "OnlyOne",
  storeLogoUrl: "/onlyone-logo.png",
  footerDescription: "OnlyOne (أونلي ون) — منصة مزادات حصرية لقطع أصلية بنسخة واحدة 1/1.",
  footerWhatsappUrl: "",
  footerFacebookUrl: "",
  footerInstagramUrl: "",
  footerTiktokUrl: "",
  footerYoutubeUrl: "",
  footerTelegramUrl: "https://t.me/onlyonebid",
  footerEmail: "",
  footerAddress: "",
  documentTitlePrefix: "OnlyOne | أونلي ون",
};

export const SITE_SETTING_KEYS = [
  "store_name",
  "store_logo_url",
  "theme_key",
  "hero_image_url",
  "hero_title",
  "hero_subtitle",
  "products_banner_url",
  "footer_description",
  "footer_whatsapp_url",
  "footer_facebook_url",
  "footer_instagram_url",
  "footer_tiktok_url",
  "footer_youtube_url",
  "footer_telegram_url",
  "footer_email",
  "footer_address",
] as const;

export type SiteSettingKey = (typeof SITE_SETTING_KEYS)[number];
