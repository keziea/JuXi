export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="shiyu-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#154741" />
          <stop offset="1" stopColor="#0A2321" />
        </linearGradient>
        <linearGradient id="shiyu-logo-p" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FDF9F0" />
          <stop offset="1" stopColor="#E9DFC9" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="45" height="45" rx="13" fill="url(#shiyu-logo-g)" />
      <path
        d="M24 13.4c-4.7-2.3-9.8-1.8-12.6 1v18.8c2.8-2.8 7.9-3.3 12.6-1z"
        fill="url(#shiyu-logo-p)"
      />
      <path
        d="M24 13.4c4.7-2.3 9.8-1.8 12.6 1v18.8c-2.8-2.8-7.9-3.3-12.6-1z"
        fill="url(#shiyu-logo-p)"
      />
      <path d="M24 13.8v18.6" stroke="#CFC3A8" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="24" cy="21.6" r="2.1" fill="#C4432C" />
    </svg>
  );
}
