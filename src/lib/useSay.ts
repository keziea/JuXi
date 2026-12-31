import { useCallback } from 'react';
import { useStore } from '../state/store';
import { Accent, Engine, speak, SpeakOpts, SpeakSource } from './tts';

/** 按当前设置朗读：把发音人、发音引擎、口音、语速统一带上 */
export function useSay() {
  const { state } = useStore();
  const s = state.settings;
  return useCallback(
    (text: string, extra: SpeakOpts = {}) => {
      speak(text, { voice: s.voice || 'auto', engine: s.engine as Engine, accent: s.accent as Accent, rate: s.rate, ...extra });
    },
    [s.voice, s.engine, s.accent, s.rate]
  );
}

/** 练习页 / 设置页共用：读写发音偏好（口音、语速、引擎） */
export function useAudioPrefs() {
  const { state, update } = useStore();
  const s = state.settings;
  return {
    engine: (s.engine || 'auto') as Engine,
    accent: (s.accent || 'US') as Accent,
    rate: s.rate,
    autoSpeak: s.autoSpeak,
    setEngine: (v: Engine) => update((d) => void (d.settings.engine = v)),
    setAccent: (v: Accent) => update((d) => { d.settings.accent = v; d.settings.voice = 'auto'; }),
    setRate: (v: number) => update((d) => void (d.settings.rate = v)),
    toggleAccent: () => update((d) => { d.settings.accent = d.settings.accent === 'US' ? 'UK' : 'US'; d.settings.voice = 'auto'; })
  };
}

export const SOURCE_NAME: Record<SpeakSource, string> = {
  pack: '内置离线包',
  cache: '本机缓存',
  online: '在线音源（有道/百度）',
  system: '系统语音'
};
