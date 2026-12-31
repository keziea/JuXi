/**
 * 界面音效（v1.3.0）
 * ------------------------------------------------------------------
 * 全部用 Web Audio 实时合成，不占安装包体积、不依赖网络。
 * 音量刻意做小、音色偏木琴与柔和的三角波，答对答错都“提示而不打扰”。
 * 可在「设置 → 外观 → 界面音效」关掉。
 */
let ctx: AudioContext | null = null;
let muted = false;

export function setSfxMuted(v: boolean) {
  muted = !!v;
}

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) {
      const C = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface ToneOpts {
  freq: number;
  at?: number;
  dur?: number;
  gain?: number;
  type?: OscillatorType;
}

function tone(c: AudioContext, o: ToneOpts) {
  const t0 = c.currentTime + (o.at || 0);
  const dur = o.dur || 0.16;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = o.type || 'triangle';
  osc.frequency.setValueAtTime(o.freq, t0);
  const peak = o.gain ?? 0.05;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** 答对：两声上行的木琴音 */
export function sfxOk() {
  const c = ac();
  if (!c) return;
  tone(c, { freq: 784, at: 0, dur: 0.13, gain: 0.045 });
  tone(c, { freq: 1175, at: 0.1, dur: 0.18, gain: 0.04 });
}

/** 答错：一声很轻的下行，不刺耳 */
export function sfxBad() {
  const c = ac();
  if (!c) return;
  tone(c, { freq: 392, at: 0, dur: 0.16, gain: 0.035, type: 'sine' });
  tone(c, { freq: 294, at: 0.09, dur: 0.2, gain: 0.032, type: 'sine' });
}

/** 一小段练完：三声分解和弦 */
export function sfxDone() {
  const c = ac();
  if (!c) return;
  [523, 659, 784, 1047].forEach((f, i) => tone(c, { freq: f, at: i * 0.085, dur: 0.22, gain: 0.04 }));
}

/** 轻点：翻页 / 选项悬停之类极轻的点击 */
export function sfxTap() {
  const c = ac();
  if (!c) return;
  tone(c, { freq: 880, at: 0, dur: 0.05, gain: 0.02, type: 'sine' });
}

/** 键盘敲击（v2.0.0）：低频闷响 + 极短高频脆响，像机械键盘的「嗒」；strength 控制轻重 */
export function sfxKey(strength = 1) {
  const c = ac();
  if (!c) return;
  const s = Math.max(0.4, Math.min(1.2, strength));
  tone(c, { freq: 182 * (0.92 + s * 0.08), at: 0, dur: 0.05, gain: 0.03 * s, type: 'triangle' });
  tone(c, { freq: 1760, at: 0, dur: 0.016, gain: 0.01 * s, type: 'square' });
}
