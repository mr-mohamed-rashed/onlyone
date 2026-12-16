import { useEffect } from "react";
import { STORE_DEFAULTS } from "@/config/storeDefaults";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

export function StoreDocumentHead() {
  const { storeName, storeLogoUrl, footerDescription } = useSiteSettings();

  useEffect(() => {
    const title = `${STORE_DEFAULTS.documentTitlePrefix} ${storeName}`;
    const description = footerDescription || STORE_DEFAULTS.footerDescription;

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[name="author"]')?.setAttribute("content", storeName);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);

    if (!storeLogoUrl) return;

    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]') || document.createElement("link");
    favicon.rel = "icon";
    favicon.href = storeLogoUrl;
    document.head.appendChild(favicon);

    const appleIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]') || document.createElement("link");
    appleIcon.rel = "apple-touch-icon";
    appleIcon.href = storeLogoUrl;
    document.head.appendChild(appleIcon);

    document.querySelector('meta[property="og:image"]')?.setAttribute("content", storeLogoUrl);
  }, [footerDescription, storeLogoUrl, storeName]);

  return null;
}
