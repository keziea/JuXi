/**
 * 键盘敲击反馈（v2.2.0 再打磨）
 * ------------------------------------------------------------------
 * 原则：**框体一动不动**，所有反馈都画在挂在 body 上的合成层里。
 *
 * 一次按键 = 三样东西同时发生，时间各不相同，叠起来就有「边敲边震」的手感：
 *   ① 光波（kfx-glow）：按下瞬间整框玻璃被点亮，170ms 淡出；
 *   ② 光点（kfx-dot）：在你正在打字的位置弹出一个小亮点，90ms 就消失——这是「敲到了」的那一下；
 *   ③ 扫光（kfx-bar）：一道细光从左往右掠过，200ms。
 *
 * 连击加成：两次按键间隔 < 240ms 就算连打，越连越快时
 *   - 光波亮度略微叠高（最多到 1.35 倍），
 *   - 动画时长按 -12% 递减（最短 110ms），
 *   - 第 6 下之后不再叠，避免看着发烫。
 * Enter 单独走「整行横向闪」而不是光波，回车落下去的感觉更实。
 * 全部动画只动 transform / opacity，走合成层，最多同时 10 层，超了淘汰最旧的。
 * 设置里关掉「键盘敲击反馈」后，声音和光一起停。
 */
import { sfxKey } from './sfx';

let installed = false;
let enabled = true;
const MAX_WAVES = 10;
const live: HTMLElement[] = [];

/** 连击状态 */
let lastAt = 0;
let combo = 0;

function dropWave(el: HTMLElement) {
  const i = live.indexOf(el);
  if (i >= 0) live.splice(i, 1);
  el.remove();
}

/** 估算「现在打字的位置」在框里的横向偏移，用来放那颗瞬间光点 */
function caretX(host: HTMLElement, width: number): number {
  const el = host as HTMLInputElement | HTMLTextAreaElement;
  let chars = 0;
  if (typeof el.selectionStart === 'number') chars = el.selectionStart || 0;
  else if (typeof el.value === 'string') chars = el.value.length;
  const cs = window.getComputedStyle(host);
  const fs = parseFloat(cs.fontSize || '16') || 16;
  const chW = /mono|Consolas|Menlo|Courier/i.test(cs.fontFamily || '') ? fs * 0.6 : fs * 0.52;
  const padLeft = parseFloat(cs.paddingLeft || '12') || 12;
  return Math.max(10, Math.min(width - 10, padLeft + chars * chW + 2));
}

function waveFor(host: HTMLElement, opts: { enter?: boolean } = {}) {
  const r = host.getBoundingClientRect();
  if (r.width < 8 || r.height < 8) return;

  const wrap = document.createElement('div');
  wrap.className = 'kfx-wave';
  wrap.style.left = `${r.left}px`;
  wrap.style.top = `${r.top}px`;
  wrap.style.width = `${r.width}px`;
  wrap.style.height = `${r.height}px`;

  const now = performance.now();
  const gap = now - lastAt;
  combo = gap < 240 ? Math.min(combo + 1, 6) : 1;
  lastAt = now;
  const boost = 1 + Math.min(combo - 1, 5) * 0.06;
  const shorten = 1 - Math.min(combo - 1, 5) * 0.12;

  const glow = document.createElement('span');
  glow.className = 'kfx-glow';
  const bar = document.createElement('span');
  bar.className = opts.enter ? 'kfx-bar kfx-bar-enter' : 'kfx-bar';
  wrap.append(glow, bar);

  if (!opts.enter) {
    const dot = document.createElement('span');
    dot.className = 'kfx-dot';
    dot.style.left = `${caretX(host, r.width)}px`;
    dot.style.top = `${Math.round(r.height / 2)}px`;
    dot.style.opacity = String(Math.min(1, 0.8 + (boost - 1) * 0.6));
    wrap.append(dot);
    if (typeof dot.animate === 'function') {
      dot.animate(
        [
          { transform: 'translate(-50%,-50%) scale(0.5)', opacity: 0.95 },
          { transform: 'translate(-50%,-50%) scale(1.9)', opacity: 0 }
        ],
        { duration: 130, easing: 'cubic-bezier(0.2,0.7,0.3,1)' }
      );
    }
  }

  document.body.appendChild(wrap);
  live.push(wrap);
  while (live.length > MAX_WAVES) dropWave(live[0]);

  if (typeof wrap.animate !== 'function') {
    window.setTimeout(() => dropWave(wrap), 260);
    return;
  }

  if (opts.enter) {
    // 回车：整行横向闪一下，不是光波
    glow.animate(
      [
        { opacity: 0.55, transform: 'scale(1.004,1)' },
        { opacity: 0, transform: 'scale(1,1)' }
      ],
      { duration: 210, easing: 'cubic-bezier(0.22,0.9,0.3,1)' }
    );
    const sweep = bar.animate(
      [
        { transform: 'translateX(-10%) scaleX(0.6)', opacity: 0.95 },
        { transform: 'translateX(110%) scaleX(1)', opacity: 0 }
      ],
      { duration: 260, easing: 'cubic-bezier(0.25,0.8,0.3,1)' }
    );
    sweep.onfinish = () => dropWave(wrap);
    window.setTimeout(() => dropWave(wrap), 380);
    return;
  }

  // 玻璃被点亮：只动 opacity / transform
  glow.animate(
    [
      { opacity: Math.min(1, 0.9 * boost), transform: 'scale(0.994)' },
      { opacity: 0, transform: 'scale(1)' }
    ],
    { duration: Math.round(170 * shorten), easing: 'cubic-bezier(0.22,0.9,0.3,1)' }
  );
  // 细光横扫：边敲边震的那点触感来自这里
  const sweep = bar.animate(
    [
      { transform: 'translateX(-30%)', opacity: 0.75 * boost },
      { transform: 'translateX(130%)', opacity: 0 }
    ],
    { duration: Math.round(200 * shorten), easing: 'cubic-bezier(0.25,0.8,0.3,1)' }
  );
  sweep.onfinish = () => dropWave(wrap);
  window.setTimeout(() => dropWave(wrap), 360);
}

export function setKeyFx(on: boolean) {
  enabled = !!on;
  if (!enabled) {
    while (live.length) dropWave(live[0]);
  }
}

export function installKeyFx() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener(
    'keydown',
    (e) => {
      if (!enabled) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Shift' || e.key === 'CapsLock' || e.key === 'Tab' || e.key === 'Escape' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
      const t = e.target as HTMLElement | null;
      const tag = t?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || !!t?.isContentEditable;
      const isEnter = e.key === 'Enter';
      if (!typing && !isEnter) return;
      const strength = e.repeat ? 0.55 : isEnter ? 1.1 : e.key === ' ' ? 0.85 : e.key === 'Backspace' ? 0.8 : 1;
      try {
        sfxKey(strength);
      } catch {}
      if (t) waveFor(t, { enter: isEnter && !typing });
    },
    true
  );
  window.addEventListener('blur', () => {
    while (live.length) dropWave(live[0]);
    combo = 0;
  });
}
