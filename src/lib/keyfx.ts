/**
 * 打字按键音（v2.4.0 重做）
 * ------------------------------------------------------------------
 * 按用户要求彻底去掉一切视觉震动与闪烁：不再往 DOM 里插入光波、亮点、横扫光，
 * 也不给输入框加任何动画或位移。开启时只在打字时发出一声极轻的柔和按键声。
 */
import { sfxKey } from './sfx';

let installed = false;
let enabled = true;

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
      if (!typing || e.repeat) return;
      if (e.key !== 'Enter' && e.key.length !== 1 && e.key !== 'Backspace') return;
      const strength = e.key === ' ' ? 0.8 : e.key === 'Backspace' ? 0.75 : e.key === 'Enter' ? 1 : 0.95;
      try {
        sfxKey(strength);
      } catch {}
    },
    true
  );
}
