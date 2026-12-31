/**
 * 发音引擎 v3（v1.3.0）
 * ------------------------------------------------------------------
 * 优先级链：
 *   ① 内置离线音频包（安装包自带，断网可用、零延迟）
 *   ② 本机磁盘缓存（听过的句子自动落盘，下次秒开）
 *   ③ 在线真人发音（主进程抓取，有道单词 + 百度整句）
 *   ④ 系统离线语音（Windows SAPI，最后兜底）
 *
 * 单词/两词短语走有道（真人语料，美音 / 英音都有）；整句走百度（清晰美音）。
 * 英音长句没有免费离线源，运行时交给系统英音朗读。
 */
import packManifest from '../data/audio-manifest.json';

export type Accent = 'US' | 'UK';
/** auto = 全链路自动；pack = 只用内置离线包；youdao = 在线真人发音优先；sys = 只用系统语音 */
export type Engine = 'auto' | 'pack' | 'youdao' | 'sys';
export type SpeakSource = 'pack' | 'cache' | 'online' | 'system';

/**
 * 发音人（v1.4.0）：不再只有「美音 / 英音」两个字。
 * auto       = 智能链路（内置离线包 → 本机缓存 / 在线真人 → 系统语音），按口音设置走
 * pack-us/uk = 内置离线发音包（安装包自带，断网可用）
 * youdao-us/uk = 在线真人：有道词典真人语料（单词、短语最自然）
 * baidu-us   = 在线整句：百度翻译合成音（任意长句都读）
 * sys:<名称> = 本机 Windows 已安装的英语语音（逐个可选、可试听）
 */
export interface VoiceProfile {
  id: string;
  name: string;
  kind: 'auto' | 'pack' | 'youdao' | 'baidu' | 'sys';
  accent: Accent;
  tag: string;
  desc: string;
}

export interface SpeakOpts {
  engine?: Engine;
  accent?: Accent;
  rate?: number;
  pitch?: number;
  /** 发音人 id（见 VoiceProfile）；'auto' 或留空 = 按 engine/accent 走智能链路 */
  voice?: string;
  /** 播报真正开始后回调，告诉界面这句是用哪一层音源读的 */
  onSource?: (s: SpeakSource) => void;
  onEnd?: () => void;
  onError?: () => void;
}

type PackMap = Record<string, Record<string, string>>;
const PACK = packManifest as unknown as PackMap & { total?: number };

const norm = (t: string) => String(t || '').replace(/\s+/g, ' ').trim();

export function packCount(): { us: number; uk: number; total: number } {
  const us = Object.keys(PACK.us || {}).length;
  const uk = Object.keys(PACK.uk || {}).length;
  return { us, uk, total: us + uk };
}

/** 内置包里有没有这条文本 */
export function packHas(text: string, accent: Accent): boolean {
  const k = accent === 'UK' ? 'uk' : 'us';
  return !!(PACK[k] && PACK[k][norm(text)]);
}

function baseUrl(): string {
  const b = (import.meta as any).env?.BASE_URL || './';
  return b.endsWith('/') ? b : b + '/';
}

function packUrl(text: string, accent: Accent): string | null {
  const k = accent === 'UK' ? 'uk' : 'us';
  const name = PACK[k] && PACK[k][norm(text)];
  return name ? `${baseUrl()}audio/${k}/${name}` : null;
}

/* ---------------------------- 系统语音（兜底） ---------------------------- */

let voices: SpeechSynthesisVoice[] = [];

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

export function pickVoice(accent: Accent): SpeechSynthesisVoice | null {
  const list = getVoices();
  if (!list.length) return null;
  const normLang = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
  const pool = list.filter((v) => normLang(v).startsWith(accent === 'US' ? 'en-us' : 'en-gb'));
  const fallback = list.filter((v) => normLang(v).startsWith('en'));
  const arr = pool.length ? pool : fallback;
  if (!arr.length) return null;
  const prefer = (name: string) => arr.find((v) => v.name.toLowerCase().includes(name.toLowerCase())) || null;
  // 优先高自然度语音（Win11 的 Natural / 各家 Neural），其次常见系统语音
  const preferred =
    accent === 'US'
      ? prefer('Natural') || prefer('Aria') || prefer('Guy') || prefer('Jenny') || prefer('Zira') || prefer('David') || prefer('Mark')
      : prefer('Natural') || prefer('Sonia') || prefer('Ryan') || prefer('Libby') || prefer('Hazel') || prefer('George');
  return preferred || arr[0] || null;
}

/** 当前系统里能用上的英语语音清单（设置页展示用） */
export function englishVoices(): { name: string; lang: string; uk: boolean }[] {
  return getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .map((v) => ({ name: v.name, lang: v.lang, uk: v.lang.toLowerCase().startsWith('en-gb') }));
}

function sysVoiceByName(name?: string): SpeechSynthesisVoice | null {
  if (!name) return null;
  return getVoices().find((v) => v.name === name) || null;
}

/** 系统语音的「好听度」排序：Natural / Neural 优先，其次常见语音 */
function sysVoiceScore(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let sc = 0;
  if (/natural|neural/.test(n)) sc += 30;
  if (/aria|guy|jenny|sonia|ryan|libby|hazel|george|emma|brian/.test(n)) sc += 12;
  if (/zira|david|mark/.test(n)) sc += 5;
  return sc;
}

const prettyVoiceName = (n: string) => n.replace(/^Microsoft\s+/i, '').replace(/\s*-\s*English.*$/i, '').trim() || n;

/** 全部可选发音人：智能链路 + 内置离线包 + 在线真人（有道）/ 在线整句（百度）+ 本机系统语音逐个列出 */
export function listVoiceProfiles(): VoiceProfile[] {
  const list: VoiceProfile[] = [
    { id: 'auto', name: '智能推荐', kind: 'auto', accent: 'US', tag: '默认', desc: '先放内置离线包，没有的句子自动找在线音源（单词走有道真人、整句走百度）并缓存，断网时交给系统语音兜底' },
    { id: 'pack-us', name: '离线标准美音', kind: 'pack', accent: 'US', tag: '离线', desc: '安装包自带音频，整句与单词即点即响，完全断网也能用' },
    { id: 'pack-uk', name: '离线标准英音', kind: 'pack', accent: 'UK', tag: '离线', desc: '安装包自带英音单词与短语音频，断网可用' },
    { id: 'youdao-us', name: '有道真人 · 美音', kind: 'youdao', accent: 'US', tag: '在线真人', desc: '真人词典语料，单词与短句最自然；更长的整句自动改走百度美音合成，听到的都会缓存' },
    { id: 'youdao-uk', name: '有道真人 · 英音', kind: 'youdao', accent: 'UK', tag: '在线真人', desc: '真人英音语料，单词与短句最自然；更长的整句自动改走百度英音合成' },
    { id: 'baidu-us', name: '百度整句 · 美音', kind: 'baidu', accent: 'US', tag: '在线合成', desc: '美音整句合成，任意长句都能读，适合整句听写与跟读' },
    { id: 'baidu-uk', name: '百度整句 · 英音', kind: 'baidu', accent: 'UK', tag: '在线合成', desc: '英音整句合成，任意长句都能读；在线英音长句由它兜底' }
  ];
  for (const v of englishVoices().sort((a, b) => sysVoiceScore(b as any) - sysVoiceScore(a as any))) {
    list.push({
      id: `sys:${v.name}`,
      name: prettyVoiceName(v.name),
      kind: 'sys',
      accent: v.uk ? 'UK' : 'US',
      tag: '系统语音',
      desc: `${v.uk ? '英音' : '美音 / 其他'} · ${v.lang} · Windows 本机语音，离线可用`
    });
  }
  return list;
}

export function voiceAccent(voiceId: string, fallback: Accent): Accent {
  const p = listVoiceProfiles().find((x) => x.id === voiceId);
  return p ? p.accent : fallback;
}

/* ------------------------------- 播放核心 ------------------------------- */

let currentAudio: HTMLAudioElement | null = null;
const liveUrls: string[] = [];

/** 慢速跟读：设了之后所有朗读都用这个语速（练习页的“慢速”开关用它） */
let rateOverride: number | null = null;
export function setRateOverride(r: number | null) {
  rateOverride = r && r > 0 ? r : null;
}
export function getRateOverride() {
  return rateOverride;
}
const effRate = (r?: number) => Math.max(0.5, Math.min(1.8, rateOverride || r || 1));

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

function releaseUrls() {
  while (liveUrls.length) {
    const u = liveUrls.pop();
    if (u) URL.revokeObjectURL(u);
  }
}

/** 播放一段音频；能正常开播就 resolve true */
function playUrl(src: string, opts: SpeakOpts): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    try {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      const audio = new Audio(src);
      currentAudio = audio;
      audio.preload = 'auto';
      audio.playbackRate = effRate(opts.rate);
      audio.preservesPitch = true;
      (audio as any).webkitPreservesPitch = true;

      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        if (ok) opts.onSource && opts.onSource(sourceOfSrc(src));
        resolve(ok);
      };

      const guard = setTimeout(() => done(false), 4000);
      audio.oncanplay = () => done(true);
      audio.onended = () => opts.onEnd && opts.onEnd();
      audio.onerror = () => {
        if (settled) return;
        done(false);
        opts.onError && opts.onError();
      };
      const p = audio.play();
      if (p && p.catch) {
        p.catch(() => done(false));
      }
    } catch {
      resolve(false);
    }
  });
}

/** 记录 src 属于哪一层（供界面显示"离线包 / 缓存"） */
const srcSource = new Map<string, SpeakSource>();
function sourceOfSrc(src: string): SpeakSource {
  return srcSource.get(src) || 'online';
}

function speakSys(text: string, opts: SpeakOpts, voiceName?: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    opts.onError && opts.onError();
    return;
  }
  const accent = opts.accent || 'US';
  const u = new SpeechSynthesisUtterance(text);
  const v = sysVoiceByName(voiceName) || pickVoice(accent);
  if (v) u.voice = v;
  u.lang = v?.lang || (accent === 'US' ? 'en-US' : 'en-GB');
  u.rate = effRate(opts.rate);
  u.pitch = opts.pitch || 1;
  u.onstart = () => opts.onSource && opts.onSource('system');
  u.onend = () => opts.onEnd && opts.onEnd();
  u.onerror = () => opts.onError && opts.onError();
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    opts.onError && opts.onError();
  }
}

/* ------------------------------ 本机缓存桥 ------------------------------ */

export interface CachedAudio {
  ok: boolean;
  b64?: string;
  mime?: string;
  source?: 'cache' | 'online';
}

async function fetchViaMain(text: string, accent: Accent, source: 'auto' | 'youdao' | 'baidu' = 'auto'): Promise<CachedAudio | null> {
  const api = (window as any).juxi?.tts;
  if (!api || typeof api.get !== 'function') return null;
  try {
    return (await api.get(text, accent, source)) as CachedAudio;
  } catch {
    return null;
  }
}

function b64ToBlobUrl(b64: string, mime: string): string {
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([u8], { type: mime || 'audio/mpeg' }));
  liveUrls.push(url);
  if (liveUrls.length > 12) {
    const old = liveUrls.shift();
    if (old) URL.revokeObjectURL(old);
  }
  return url;
}

/* -------------------------------- 对外 API -------------------------------- */

export function speak(text: string, opts: SpeakOpts = {}) {
  const t = norm(text);
  if (!t) return;
  const voiceId = opts.voice || 'auto';
  const cus = listVoiceProfiles().find((x) => x.id === voiceId);
  // 选了具体发音人就以它的口音为准；「智能推荐」沿用口音设置
  const accent: Accent = cus ? cus.accent : opts.accent || 'US';
  const engine: Engine = opts.engine || 'auto';
  void say(t, accent, engine, { ...opts, accent, voice: voiceId });
}

async function tryPack(text: string, accent: Accent, opts: SpeakOpts): Promise<boolean> {
  const url = packUrl(text, accent);
  if (!url) return false;
  srcSource.set(url, 'pack');
  return await playUrl(url, opts);
}

async function tryOnline(text: string, accent: Accent, opts: SpeakOpts, source: 'auto' | 'youdao' | 'baidu'): Promise<boolean> {
  const got = await fetchViaMain(text, accent, source);
  if (got && got.ok && got.b64) {
    const blob = b64ToBlobUrl(got.b64, got.mime || 'audio/mpeg');
    const src: SpeakSource = got.source === 'cache' ? 'cache' : 'online';
    srcSource.set(blob, src);
    if (await playUrl(blob, opts)) return true;
  }
  return false;
}

async function say(text: string, accent: Accent, engine: Engine, opts: SpeakOpts) {
  stopSpeak();
  releaseUrls();
  if (srcSource.size > 200) srcSource.clear();

  const voiceId = opts.voice || 'auto';
  const cus = listVoiceProfiles().find((x) => x.id === voiceId);

  // ① 指定了具体发音人：只用它，不串音源
  if (cus && cus.kind !== 'auto') {
    if (cus.kind === 'sys') {
      speakSys(text, opts, cus.id.slice(4));
      return;
    }
    if (cus.kind === 'pack') {
      if (await tryPack(text, cus.accent, opts)) return;
      speakSys(text, opts); // 包里没有的句子交给系统语音兜底，保证不哑
      return;
    }
    if (cus.kind === 'youdao') {
      if (await tryOnline(text, cus.accent, opts, 'youdao')) return;
      if (await tryPack(text, cus.accent, opts)) return;
      speakSys(text, opts);
      return;
    }
    if (cus.kind === 'baidu') {
      if (await tryOnline(text, cus.accent, opts, 'baidu')) return;
      if (await tryPack(text, cus.accent, opts)) return;
      speakSys(text, opts);
      return;
    }
  }

  if (engine === 'sys') {
    speakSys(text, opts);
    return;
  }

  // ② 内置离线包（pack 模式下，包外内容也允许落缓存/在线，否则导入书会哑掉）
  if (await tryPack(text, accent, opts)) return;

  if (engine === 'pack') {
    // 只用内置包：包外内容交给系统语音，保证任何句子都不哑
    speakSys(text, opts);
    return;
  }

  // ③ 本机缓存 / 在线真人
  if (await tryOnline(text, accent, opts, 'auto')) return;

  // ④ 系统语音兜底
  speakSys(text, opts);
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** 本机缓存占用（主进程实现） */
export async function cacheStats(): Promise<{ count: number; bytes: number; dir: string } | null> {
  const api = (window as any).juxi?.tts;
  if (!api || typeof api.stats !== 'function') return null;
  try {
    return await api.stats();
  } catch {
    return null;
  }
}

export async function clearCache(): Promise<boolean> {
  const api = (window as any).juxi?.tts;
  if (!api || typeof api.clear !== 'function') return false;
  try {
    return !!(await api.clear());
  } catch {
    return false;
  }
}
