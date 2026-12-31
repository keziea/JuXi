/**
 * 键盘敲击反馈（v2.1.0 重做）
 * ------------------------------------------------------------------
 * v2.0.0 的做法是「给 html 加类 + 强制重排 → 输入框整框下压回弹」，
 * 用户反馈：一敲就看见后面那个框在晃，而且连着敲会卡壳。
 *
 * v2.1.0 改成「敲一下就亮一下」的玻璃光波：
 *   ① 用 Web Audio 合成一声很轻的嗒（sfxKey），音高/音量随按键轻重变化；
 *   ② 在按下的那个输入框上，用 position:fixed 的独立光波层做一次 160ms 的点亮，
 *      光层挂在 body 上、pointer-events 全关，完全不碰输入框自身的布局、transform 和 box-shadow，
 *      所以连着敲几十下也不会触发重排，手感和打字一样顺；
 *   ③ 同时有一道细光从左向右扫过，制造「边敲边震」的轻微触感，但框体本身一动不动。
 * 唯一的重排依赖是 element.animate()（走合成层），并发生效、互不阻塞。
 * 设置里「键盘敲击反馈」关掉后不再出声、不再有光波。
 */
import { sfxKey } from './sfx';

let installed = false;
let enabled = true;
/** 同一时刻最多留几个光层，超过就淘汰最旧的，避免手速快时堆出一堆节点 */
const MAX_WAVES = 8;
const live: HTMLElement[] = [];

function dropWave(el: HTMLElement) {
  const i = live.indexOf(el);
  if (i >= 0) live.splice(i, 1);
  el.remove();
}

function waveFor(host: HTMLElement) {
  const r = host.getBoundingClientRect();
  if (r.width < 8 || r.height < 8) return;
  const wrap = document.createElement('div');
  wrap.className = 'kfx-wave';
  wrap.style.left = `${r.left}px`;
  wrap.style.top = `${r.top}px`;
  wrap.style.width = `${r.width}px`;
  wrap.style.height = `${r.height}px`;

  const glow = document.createElement('span');
  glow.className = 'kfx-glow';
  const bar = document.createElement('span');
  bar.className = 'kfx-bar';
  wrap.append(glow, bar);
  document.body.appendChild(wrap);
  live.push(wrap);
  while (live.length > MAX_WAVES) dropWave(live[0]);

  if (typeof wrap.animate !== 'function') {
    window.setTimeout(() => dropWave(wrap), 170);
    return;
  }
  // 玻璃被点亮：只动 opacity / transform，全部走合成层
  glow.animate(
    [
      { opacity: 0.95, transform: 'scale(0.994)' },
      { opacity: 0, transform: 'scale(1)' }
    ],
    { duration: 170, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)' }
  );
  // 一道细光扫过：边敲边震的那点触感来自这里，框体本身不动
  const sweep = bar.animate(
    [
      { transform: 'translateX(-30%)', opacity: 0.85 },
      { transform: 'translateX(130%)', opacity: 0 }
    ],
    { duration: 200, easing: 'cubic-bezier(0.25, 0.8, 0.3, 1)' }
  );
  sweep.onfinish = () => dropWave(wrap);
  window.setTimeout(() => dropWave(wrap), 320);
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
      // 按住不放的长按只给很轻的连续反馈
      const strength = e.repeat ? 0.55 : isEnter ? 1.1 : e.key === ' ' ? 0.85 : e.key === 'Backspace' ? 0.8 : 1;
      try {
        sfxKey(strength);
      } catch {}
      if (t) waveFor(t);
    },
    true
  );
  // 切走输入框或窗口失焦时，把残留的光层清掉
  window.addEventListener('blur', () => {
    while (live.length) dropWave(live[0]);
  });
}
