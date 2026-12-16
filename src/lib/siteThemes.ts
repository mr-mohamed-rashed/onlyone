export interface SiteTheme {
  key: string;
  name: string;
  preview: string;
  vars: Record<string, string>;
}

export const SITE_THEME_STORAGE_KEY = "store-template-theme";

export const COLOR_THEMES: SiteTheme[] = [
  {
    key: "crimson",
    name: "أونلي ون (الأحمر والذهبي)",
    preview: "hsl(356 76% 42%)",
    vars: {},
  },
  {
    key: "aqua",
    name: "السماوي",
    preview: "hsl(194 42% 48%)",
    vars: {
      "--primary-50": "194 60% 96%",
      "--primary-100": "194 45% 88%",
      "--primary-300": "194 38% 65%",
      "--primary-500": "194 42% 48%",
      "--primary-700": "194 45% 32%",
      "--primary-900": "194 50% 20%",
      "--hero-bg": "188 45% 94%",
      "--warm-50": "350 80% 97%",
      "--warm-100": "350 70% 90%",
      "--warm-400": "350 65% 65%",
      "--warm-500": "350 60% 55%",
      "--warm-600": "350 58% 45%",
    },
  },
  {
    key: "rose",
    name: "الوردي",
    preview: "hsl(340 60% 52%)",
    vars: {
      "--primary-50": "340 80% 97%",
      "--primary-100": "340 65% 90%",
      "--primary-300": "340 55% 72%",
      "--primary-500": "340 60% 52%",
      "--primary-700": "340 52% 35%",
      "--primary-900": "340 52% 22%",
      "--hero-bg": "340 55% 96%",
      "--warm-50": "20 80% 97%",
      "--warm-100": "20 75% 90%",
      "--warm-400": "20 80% 68%",
      "--warm-500": "20 75% 55%",
      "--warm-600": "20 70% 45%",
    },
  },
  {
    key: "purple",
    name: "البنفسجي",
    preview: "hsl(270 55% 52%)",
    vars: {
      "--primary-50": "270 70% 97%",
      "--primary-100": "270 55% 88%",
      "--primary-300": "270 50% 68%",
      "--primary-500": "270 55% 52%",
      "--primary-700": "270 50% 35%",
      "--primary-900": "270 50% 22%",
      "--hero-bg": "270 55% 96%",
      "--warm-50": "330 80% 97%",
      "--warm-100": "330 70% 90%",
      "--warm-400": "330 75% 65%",
      "--warm-500": "330 70% 55%",
      "--warm-600": "330 65% 45%",
    },
  },
  {
    key: "navy",
    name: "الأزرق",
    preview: "hsl(220 65% 50%)",
    vars: {
      "--primary-50": "220 70% 97%",
      "--primary-100": "220 55% 88%",
      "--primary-300": "220 50% 68%",
      "--primary-500": "220 65% 50%",
      "--primary-700": "220 60% 33%",
      "--primary-900": "220 60% 20%",
      "--hero-bg": "220 60% 96%",
      "--warm-50": "38 80% 97%",
      "--warm-100": "38 70% 90%",
      "--warm-400": "38 80% 65%",
      "--warm-500": "38 75% 55%",
      "--warm-600": "38 70% 45%",
    },
  },
  {
    key: "emerald",
    name: "الأخضر",
    preview: "hsl(152 50% 42%)",
    vars: {
      "--primary-50": "152 60% 96%",
      "--primary-100": "152 50% 87%",
      "--primary-300": "152 45% 63%",
      "--primary-500": "152 50% 42%",
      "--primary-700": "152 55% 28%",
      "--primary-900": "152 55% 18%",
      "--hero-bg": "152 50% 95%",
      "--warm-50": "38 80% 97%",
      "--warm-100": "38 70% 90%",
      "--warm-400": "38 80% 65%",
      "--warm-500": "38 75% 55%",
      "--warm-600": "38 70% 45%",
    },
  },
  {
    key: "golden",
    name: "الذهبي",
    preview: "hsl(38 75% 48%)",
    vars: {
      "--primary-50": "38 80% 97%",
      "--primary-100": "38 65% 88%",
      "--primary-300": "38 60% 68%",
      "--primary-500": "38 75% 48%",
      "--primary-700": "38 70% 32%",
      "--primary-900": "38 70% 20%",
      "--hero-bg": "38 65% 96%",
      "--warm-50": "15 80% 97%",
      "--warm-100": "15 70% 90%",
      "--warm-400": "15 75% 65%",
      "--warm-500": "15 70% 55%",
      "--warm-600": "15 65% 45%",
    },
  },
];

export function applyTheme(themeKey: string) {
  const theme = COLOR_THEMES.find((item) => item.key === themeKey) ?? COLOR_THEMES[0];
  const root = document.documentElement;

  const defaults: Record<string, string> = {
    "--primary-50": "356 85% 97%",
    "--primary-100": "356 75% 91%",
    "--primary-300": "356 72% 62%",
    "--primary-500": "356 76% 42%",
    "--primary-700": "356 78% 32%",
    "--primary-900": "356 80% 20%",
    "--hero-bg": "40 35% 97%",
    "--warm-50": "43 85% 96%",
    "--warm-100": "43 75% 89%",
    "--warm-400": "40 85% 58%",
    "--warm-500": "38 85% 48%",
    "--warm-600": "35 80% 38%",
  };

  Object.entries({ ...defaults, ...theme.vars }).forEach(([key, value]) => root.style.setProperty(key, value));
}
