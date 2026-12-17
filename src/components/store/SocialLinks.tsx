import type { CSSProperties, ReactNode } from "react";
import { InstagramIcon } from "lucide-react";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .59.05.86.13V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 5 20.21a6.34 6.34 0 0 0 10.86-4.44V8.84a8.16 8.16 0 0 0 4.77 1.52V6.95c-.35 0-.7-.09-1.04-.26Z" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

export interface SocialUrls {
  whatsapp?: string;
  tiktok?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  telegram?: string;
}

export const socialItems = (urls: SocialUrls, showAll = false) =>
  [
    (showAll || urls.facebook) && {
      key: "facebook",
      label: "فيسبوك",
      url: urls.facebook || "",
      className: "bg-[#1877F2]",
      icon: <FacebookIcon className="h-4 w-4 text-white" />,
    },
    (showAll || urls.tiktok) && {
      key: "tiktok",
      label: "تيك توك",
      url: urls.tiktok || "",
      className: "bg-neutral-900 border border-white/20",
      icon: <TikTokIcon className="h-4 w-4 text-white" />,
    },
    (showAll || urls.youtube) && {
      key: "youtube",
      label: "يوتيوب",
      url: urls.youtube || "",
      className: "bg-[#FF0000]",
      icon: <YouTubeIcon className="h-4 w-4 text-white" />,
    },
    (showAll || urls.instagram) && {
      key: "instagram",
      label: "إنستجرام",
      url: urls.instagram || "",
      style: { background: "linear-gradient(135deg, #F58529 0%, #DD2A7B 45%, #8134AF 75%, #515BD4 100%)" },
      icon: <InstagramIcon className="h-4 w-4 text-white" />,
    },
    (showAll || urls.telegram) && {
      key: "telegram",
      label: "تليجرام",
      url: urls.telegram || "",
      className: "bg-[#229ED9]",
      icon: <TelegramIcon className="h-4 w-4 text-white" />,
    },
    (showAll || urls.whatsapp) && {
      key: "whatsapp",
      label: "واتساب",
      url: urls.whatsapp || "",
      className: "bg-[#25D366]",
      icon: <WhatsAppIcon className="h-4 w-4 text-white" />,
    },
  ].filter(Boolean) as {
    key: string;
    label: string;
    url: string;
    className?: string;
    style?: CSSProperties;
    icon: ReactNode;
  }[];

export function SocialLinks({
  urls,
  titlePrefix = "",
  showAll = false,
}: {
  urls: SocialUrls;
  titlePrefix?: string;
  showAll?: boolean;
}) {
  const items = socialItems(urls, showAll);
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2.5">
      {items.map((item) =>
        item.url ? (
          <a
            key={item.key}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-xs transition-transform hover:scale-105 ${item.className || ""}`}
            style={item.style}
            title={`${item.label} ${titlePrefix}`.trim()}
          >
            {item.icon}
          </a>
        ) : (
          <span
            key={item.key}
            className={`flex h-9 w-9 cursor-default items-center justify-center rounded-xl opacity-85 shadow-xs ${item.className || ""}`}
            style={item.style}
            title={`${item.label} (قريباً)`}
          >
            {item.icon}
          </span>
        )
      )}
    </div>
  );
}

export { FacebookIcon, TelegramIcon, TikTokIcon, WhatsAppIcon, YouTubeIcon };
