/// <reference types="vite/client" />

export interface JuxiTtsBridge {
  get(text: string, accent: 'US' | 'UK'): Promise<{ ok: boolean; b64?: string; mime?: string; source?: 'cache' | 'online' }>;
  stats(): Promise<{ count: number; bytes: number; dir: string }>;
  clear(): Promise<boolean>;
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
}

declare global {
  interface Window {
    juxi?: JuxiBridge;
  }
}
