/**
 * 鹿鸣 LogoMark（v2.0.0）：靛蓝紫 → 青绿 渐变玻璃圆角块，白色鹿头剪影 + 下方声波弧线（呦呦鹿鸣，学而时习）。
 * 与 build/icon.png / public/icon.png 同一套视觉。用 useId 生成渐变 id，避免同页多个实例冲突。
 */
import { useId } from 'react';

export function LogoMark({ size = 32 }: { size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const g1 = `lm-g-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5B5CE6" />
          <stop offset="0.52" stopColor="#3E6FE0" />
          <stop offset="1" stopColor="#22B8A6" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="12.5" fill={`url(#${g1})`} />
      {/* 高光 */}
      <path d="M6.5 13.5C6.5 9.2 9.2 6.5 13.5 6.5H30C17 8.4 9 16 8.2 30V13.5Z" fill="#fff" opacity="0.13" />
      {/* 鹿角（左右对称） */}
      <g fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19.6 20.8C17.4 17.2 14.6 15 12.4 11.6" />
        <path d="M16.4 16.6C17.8 14.4 18.2 12.2 17.9 10.2" />
        <path d="M28.4 20.8C30.6 17.2 33.4 15 35.6 11.6" />
        <path d="M31.6 16.6C30.2 14.4 29.8 12.2 30.1 10.2" />
      </g>
      {/* 耳朵 */}
      <path d="M18.8 23.6C16.6 21.6 13.6 21.8 12.4 23.6C13.8 25.6 16.6 26.4 19 25.4Z" fill="#fff" />
      <path d="M29.2 23.6C31.4 21.6 34.4 21.8 35.6 23.6C34.2 25.6 31.4 26.4 29 25.4Z" fill="#fff" />
      {/* 鹿头 */}
      <path d="M24 19.4C20.6 19.4 18.3 21.9 18.3 25.3C18.3 29.5 20.9 33.4 24 35.2C27.1 33.4 29.7 29.5 29.7 25.3C29.7 21.9 27.4 19.4 24 19.4Z" fill="#fff" />
      {/* 声波 */}
      <path d="M14.4 38.6C19.4 40.8 28.6 40.8 33.6 38.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.95" />
      <path d="M18.2 42.1C21.4 43.3 26.6 43.3 29.8 42.1" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
