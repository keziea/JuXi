export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="ciju-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2FAE97" />
          <stop offset="1" stopColor="#175C53" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#ciju-logo-g)" />
      <rect x="11" y="13.5" width="14" height="6" rx="3" fill="#FFFFFF" opacity="0.95" />
      <rect x="27" y="13.5" width="10" height="6" rx="3" fill="#F5C56B" />
      <rect x="11" y="22.5" width="9" height="6" rx="3" fill="#9BE3D3" />
      <rect x="22" y="22.5" width="15" height="6" rx="3" fill="#FFFFFF" opacity="0.86" />
      <circle cx="14.5" cy="35" r="2.4" fill="#FFFFFF" opacity="0.9" />
      <circle cx="21.5" cy="35" r="2.4" fill="#FFFFFF" opacity="0.6" />
      <circle cx="28.5" cy="35" r="2.4" fill="#FFFFFF" opacity="0.35" />
    </svg>
  );
}