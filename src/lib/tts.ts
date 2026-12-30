/** 发音引擎：系统离线语音（Windows SAPI）与 有道在线发音，可切换 */
export interface SpeakOpts {
  engine?: 'sys' | 'youdao';
  accent?: 'US' | 'UK';
  rate?: number;
  pitch?: number;
  onEnd?: () => void;
  onError?: () => void;
}

let voices: SpeechSynthesisVoice[] = [];
let currentAudio: HTMLAudioElement | null = null;
let voiceStamp = 0;

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const list = window.speechSynthesis.getVoices();
  if (list && list.length) voices = list;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (!voices.length) loadVoices();
  return voices;
}

export function pickVoice(accent: 'US' | 'UK'): SpeechSynthesisVoice | null {
  const list = getVoices();
  if (!list.length) return null;
  const lang = accent === 'US' ? 'en-us' : 'en-gb';
  const langAlt = accent === 'US' ? 'en_US' : 'en_GB';
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
  const target = lang.slice(0, 2) + '-' + lang.slice(3);
  const pool = list.filter((v) => norm(v).startsWith(accent === 'US' ? 'en-us' : 'en-gb') || v.lang.toLowerCase().includes(langAlt));
  const fallback = list.filter((v) => norm(v).startsWith('en'));
  const arr = pool.length ? pool : fallback;
  if (!arr.length) return null;
  const prefer = (name: string) => {
    const p = arr.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
    return p || null;
  };
  // 优先高自然度语音，其次常见 Windows 语音
  const preferred =
    accent === 'US'
      ? prefer('Natural') || prefer('Aria') || prefer('Guy') || prefer('Jenny') || prefer('Zira') || prefer('David') || prefer('Mark')
      : prefer('Natural') || prefer('Sonia') || prefer('Ryan') || prefer('Libby') || prefer('Hazel') || prefer('George');
  return preferred || arr[0] || { lang: target } as SpeechSynthesisVoice;
}

export function stopSpeak() {
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
  } catch {}
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {}
}

function speakSys(text: string, opts: SpeakOpts) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    opts.onError && opts.onError();
    return;
  }
  const accent = opts.accent || 'US';
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(accent);
  if (v) u.voice = v;
  u.lang = accent === 'US' ? 'en-US' : 'en-GB';
  u.rate = Math.max(0.5, Math.min(1.8, opts.rate || 1));
  u.pitch = opts.pitch || 1;
  u.onend = () => opts.onEnd && opts.onEnd();
  u.onerror = () => opts.onError && opts.onError();
  voiceStamp++;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function speakYoudao(text: string, opts: SpeakOpts) {
  const type = opts.accent === 'UK' ? 1 : 2;
  const url = `https://dict.youdao.com/dictvoice?le=eng&audio=${encodeURIComponent(text)}&type=${type}`;
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    const audio = new Audio(url);
    currentAudio = audio;
    audio.playbackRate = Math.max(0.5, Math.min(1.8, opts.rate || 1));
    audio.preservesPitch = true;
    (audio as any).webkitPreservesPitch = true;
    audio.onended = () => opts.onEnd && opts.onEnd();
    audio.onerror = () => {
      // 在线发音不可用时自动退回系统离线语音
      speakSys(text, opts);
    };
    const p = audio.play();
    if (p && p.catch) {
      p.catch(() => speakSys(text, opts));
    }
  } catch {
    speakSys(text, opts);
  }
}

export function speak(text: string, opts: SpeakOpts = {}) {
  if (!text) return;
  const engine = opts.engine || 'sys';
  if (engine === 'youdao') speakYoudao(text, opts);
  else speakSys(text, opts);
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}