/// <reference types="vite/client" />

export interface JuxiTtsBridge {
  get(text: string, accent: 'US' | 'UK', source?: 'auto' | 'youdao' | 'baidu'): Promise<{ ok: boolean; b64?: string; mime?: string; source?: 'cache' | 'online' }>;
  stats(): Promise<{ count: number; bytes: number; dir: string }>;
  clear(): Promise<boolean>;
}

export interface JuxiOcrLine {
  t: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  c?: number;
  words?: { t: string; x0: number; x1: number }[];
}

export interface JuxiOcrPageResult {
  ok: boolean;
  hit?: boolean;
  cached?: boolean;
  w?: number;
  h?: number;
  lines?: JuxiOcrLine[];
  error?: string;
  ms?: number;
}

export interface JuxiOcrBridge {
  page(payload: { key: string; page: number; lang: 'eng' | 'chi_sim'; png: string }): Promise<JuxiOcrPageResult>;
  cache?(payload: { key: string; page: number; lang: 'eng' | 'chi_sim' }): Promise<JuxiOcrPageResult>;
  stats(): Promise<{ count: number; bytes: number; dir: string }>;
  clear(): Promise<boolean>;
}

export interface JuxiDataBridge {
  export(payload: { json?: string; base64?: string; defaultName: string }): Promise<{ ok: boolean; canceled?: boolean; path?: string; name?: string; bytes?: number; error?: string }>;
  import(): Promise<{ ok: boolean; canceled?: boolean; kind?: 'zip' | 'json'; path?: string; name?: string; bytes?: number; content?: string; base64?: string; error?: string }>;
}

export interface JuxiStoreBridge {
  load(): string | null;
  save(json: string): Promise<{ ok: boolean; bytes?: number; error?: string }>;
  saveSync(json: string): boolean;
}

export interface JuxiBridge {
  min(): void;
  max(): void;
  close(): void;
  isMax(): Promise<boolean>;
  version(): Promise<string>;
  openExternal(url: string): Promise<void>;
  onWinState(cb: (s: { maximized: boolean }) => void): () => void;
  tts: JuxiTtsBridge;
  ocr?: JuxiOcrBridge;
  data?: JuxiDataBridge;
  store?: JuxiStoreBridge;
}

declare global {
  interface Window {
    juxi?: JuxiBridge;
  }
}
