import React from 'react';

export type IconName =
  | 'home' | 'book' | 'shelf' | 'review' | 'library' | 'sound' | 'link' | 'plus' | 'chart' | 'gear'
  | 'play' | 'pause' | 'check' | 'x' | 'left' | 'right' | 'volume' | 'spark' | 'target'
  | 'flame' | 'clock' | 'trash' | 'star' | 'min' | 'max' | 'restore' | 'close' | 'info'
  | 'word' | 'refresh' | 'up' | 'down' | 'magic' | 'eye'
  | 'search' | 'pen' | 'list' | 'headphone' | 'translate';

const P: Record<IconName, React.ReactNode> = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.8V20h5v-6h4v6h5V9.8" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z" /><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" /></>,
  shelf: <><rect x="3.5" y="4" width="4.2" height="16" rx="1" /><rect x="9.2" y="6" width="4.2" height="14" rx="1" /><path d="m15.8 6.6 3.8.9-2.9 12.4-3.8-.9z" /></>,
  review: <><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" /><path d="M3 21v-5h5" /></>,
  library: <><path d="M4 19V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1z" /><path d="M8 4h4v16H8z" /><path d="m12 5 4 1v14l-4-1" /><path d="m16 6 3 1v13l-3-1" /></>,
  sound: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /><path d="M19 6a8.5 8.5 0 0 1 0 12" /></>,
  link: <><path d="M10 13a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 5" /><path d="M14 11a5 5 0 0 0-7.1 0l-2.4 2.4a5 5 0 0 0 7.1 7.1L13 19" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  chart: <><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  play: <><path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none" /></>,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /></>,
  check: <><path d="m4 12.5 5 5L20 6.5" /></>,
  x: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
  left: <><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></>,
  right: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  volume: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></>,
  spark: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /></>,
  flame: <><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 .8-3.2 2-4.5C9.6 9.7 10 8 9.5 6c1.2 1 2 2 2.5 3.5C12.6 7.8 12.6 5.4 12 3z" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  trash: <><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></>,
  star: <><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></>,
  min: <><path d="M5 12h14" /></>,
  max: <><rect x="5" y="5" width="14" height="14" rx="1.5" /></>,
  restore: <><rect x="4" y="7" width="12" height="12" rx="1.5" /><path d="M8 7V5h11v12h-2" /></>,
  close: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><circle cx="12" cy="7.6" r="0.9" fill="currentColor" /></>,
  word: <><path d="M5.5 19.5 12 4.5l6.5 15" /><path d="M7.8 14h8.4" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.9-3" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.9 3" /><path d="M20 20v-4h-4" /></>,
  up: <><path d="m6 15 6-6 6 6" /></>,
  down: <><path d="m6 9 6 6 6-6" /></>,
  magic: <><path d="m3.5 20.5 10-10" /><path d="m15 3.5.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" /><path d="M20 3.5v3M18.5 5h3M20 11v2M19 12h2" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.3-4.3" /></>,
  pen: <><path d="M12 20h8.5" /><path d="M16.5 3.8a2.1 2.1 0 0 1 3 3L7 19.3l-4.2 1 1-4.2z" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></>,
  headphone: <><path d="M4 14v-2.5a8 8 0 0 1 16 0V14" /><rect x="3" y="13" width="4.5" height="6.5" rx="1.6" /><rect x="16.5" y="13" width="4.5" height="6.5" rx="1.6" /></>,
  translate: <><path d="M3.5 5.5h10M8.5 3.5v2" /><path d="M5.8 5.5c.8 3.2 3 5.8 6.2 7.2" /><path d="M11.5 5.5c-.8 3.5-3.2 6.5-7 8.2" /><path d="m13.5 20 3.8-9 3.8 9" /><path d="M14.7 17.2h5.2" /></>
};

export function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {P[name]}
    </svg>
  );
}

/** 圆环进度 */
export function Ring({
  value,
  size = 92,
  stroke = 8,
  track = 'rgba(255,255,255,.22)',
  color = '#fff',
  children
}: {
  value: number;
  size?: number;
  stroke?: number;
  track?: string;
  color?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .6s cubic-bezier(.22,1,.36,1)' }}
        />
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  );
}

export function RankBadge({ rank, size = 'md' }: { rank?: string; size?: 'sm' | 'md' | 'lg' }) {
  if (!rank) return null;
  return <span className={`rank rank-${rank.toLowerCase()} rank-${size}`}>{rank}</span>;
}

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {action && <div className="page-head-action">{action}</div>}
    </header>
  );
}