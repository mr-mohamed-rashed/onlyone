import { useId } from "react";

export function HeroOneArtwork({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const navyId = `onlyone-navy-${uid}`;
  const goldId = `onlyone-gold-${uid}`;
  const goldSoftId = `onlyone-gold-soft-${uid}`;
  const crimsonId = `onlyone-crimson-${uid}`;
  const numeralId = `onlyone-numeral-${uid}`;
  const fadeMaskId = `onlyone-fade-mask-${uid}`;
  const fadeGradId = `onlyone-fade-grad-${uid}`;

  return (
    <svg
      viewBox="0 0 280 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={navyId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#17113A" />
          <stop offset="55%" stopColor="#2A1645" />
          <stop offset="100%" stopColor="#140E2E" />
        </linearGradient>

        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="35%" stopColor="#EAB308" />
          <stop offset="70%" stopColor="#CA8A04" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>

        <linearGradient id={goldSoftId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#FDE047" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0.2" />
        </linearGradient>

        <linearGradient id={crimsonId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F97316" />
          <stop offset="50%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>

        <linearGradient id={numeralId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="55%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>

        <linearGradient id={fadeGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="black" stopOpacity="0" />
          <stop offset="18%" stopColor="white" stopOpacity="1" />
          <stop offset="82%" stopColor="white" stopOpacity="1" />
          <stop offset="100%" stopColor="black" stopOpacity="0" />
        </linearGradient>

        <mask id={fadeMaskId}>
          <rect x="0" y="0" width="280" height="340" fill={`url(#${fadeGradId})`} />
        </mask>
      </defs>

      <g mask={`url(#${fadeMaskId})`}>

      {/* Soft ambient glow circles */}
      <circle cx="115" cy="95" r="56" fill={`url(#${goldSoftId})`} />
      <circle cx="165" cy="240" r="48" fill={`url(#${crimsonId})`} opacity="0.16" />

      {/* Thin golden orbital rings */}
      <circle
        cx="140"
        cy="170"
        r="118"
        stroke={`url(#${goldId})`}
        strokeWidth="1.2"
        opacity="0.55"
        strokeDasharray="160 40 40 20"
      />
      <circle cx="140" cy="160" r="88" stroke="#D97706" strokeWidth="1" opacity="0.45" strokeDasharray="90 30" />

      {/* Vertical Deep Navy Art-Deco Pillar (full height, fades at top & bottom) */}
      <rect x="96" y="0" width="88" height="340" fill={`url(#${navyId})`} />

      {/* Stylized Bold Numeral "1" */}
      <path
        d="M126 52 H166 V286 H120 V118 L76 138 V98 C98 88 114 72 126 52 Z"
        fill={`url(#${numeralId})`}
        opacity="0.92"
      />
      <path
        d="M126 52 H166 V286 H120 V118 L76 138 V98 C98 88 114 72 126 52 Z"
        stroke="#FEF08A"
        strokeWidth="1.2"
        opacity="0.6"
      />

      {/* Sweeping Crimson-Orange Ribbon (Back layer, full height fade) */}
      <path
        d="M216 -8 C178 60 82 115 86 185 C90 250 198 228 212 282 C220 315 192 336 160 348"
        stroke={`url(#${crimsonId})`}
        strokeWidth="18"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Sweeping Gold Ribbon (Front layer, full height fade) */}
      <path
        d="M242 -6 C194 84 68 128 74 202 C78 260 190 245 198 296 C204 322 180 338 138 350"
        stroke={`url(#${goldId})`}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M236 16 C192 88 68 128 74 202 C78 260 190 245 198 296"
        stroke="#FEF9C3"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Center Art-Deco Badge: 1/1 • ONLY ONE */}
      <g transform="translate(114, 114)">
        <rect x="0" y="0" width="52" height="114" rx="26" fill="#140E2E" stroke={`url(#${goldId})`} strokeWidth="2" />
        <rect x="5" y="5" width="42" height="104" rx="21" fill="none" stroke="#FDE047" strokeWidth="0.9" opacity="0.65" />
        <text
          x="26"
          y="57"
          textAnchor="middle"
          dominantBaseline="middle"
          transform="rotate(-90 26 57)"
          fill="#FEF08A"
          fontSize="10"
          fontWeight="800"
          letterSpacing="1.6"
          direction="ltr"
          unicodeBidi="bidi-override"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          1/1 • ONLY ONE
        </text>
      </g>

      {/* Decorative Geometric Dots */}
      <circle cx="222" cy="84" r="4.5" fill={`url(#${crimsonId})`} />
      <circle cx="58" cy="224" r="4" fill={`url(#${goldId})`} />
      <circle cx="228" cy="196" r="3" fill={`url(#${goldId})`} opacity="0.8" />
      <circle cx="70" cy="64" r="2.5" fill="#DC2626" opacity="0.7" />
      </g>
    </svg>
  );
}
