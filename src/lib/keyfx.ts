/**
 * 键盘敲击反馈（v2.0.0）
 * ------------------------------------------------------------------
 * 在输入框 / 文本域里打字或按回车时：
 *   ① 播放一声很轻的「嗒」（Web Audio 合成，不占体积）；
 *   ② 给 html 加一下 kb-press 类，让输入框有一下轻微的下压回弹（CSS 在 styles.css）。
 * 设置里「键盘敲击反馈」关掉后只剩系统自己的按键，不再出声、不再动效。
 */
import { sfxKey } from './sfx';

let installed = false;
let enabled = true;
let timer = 0;

export function setKeyFx(on: boolean) {
  enabled = !!on;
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
      const root = document.documentElement;
      root.classList.remove('kb-press');
      // 强制重排让动效可以连续触发
      void root.offsetWidth;
      root.classList.add('kb-press');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.classList.remove('kb-press'), 95);
    },
    true
  );
}
