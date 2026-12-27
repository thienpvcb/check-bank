import type { CSSProperties } from 'react';

interface IconProps {
  size?: number;
  style?: CSSProperties;
}

// ---- Logo mark (CB shield) ----
export const LogoIcon = ({ size = 36, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" style={style}>
    <defs>
      <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6aa3ff" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
    </defs>
    <rect width="36" height="36" rx="10" fill="url(#logo-g)" />
    {/* Shield outline */}
    <path d="M18 6L9 10v8c0 5.25 3.9 10.16 9 11.33C23.1 28.16 27 23.25 27 18v-8L18 6z"
      fill="none" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
    {/* CB letters */}
    <text x="18" y="22" textAnchor="middle"
      fontFamily="Inter, sans-serif" fontWeight="700" fontSize="9" fill="white" letterSpacing="-0.5">
      CB
    </text>
  </svg>
);
