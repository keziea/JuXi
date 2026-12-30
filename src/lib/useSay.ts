import { useCallback } from 'react';
import { useStore } from '../state/store';
import { speak, SpeakOpts } from './tts';

/** 按当前设置朗读：把发音引擎、口音、语速统一带上 */
export function useSay() {
  const { state } = useStore();
  const s = state.settings;
  return useCallback(
    (text: string, extra: SpeakOpts = {}) => {
      speak(text, { engine: s.engine, accent: s.accent, rate: s.rate, ...extra });
    },
    [s.engine, s.accent, s.rate]
  );
}