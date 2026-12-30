import { useEffect, useState } from 'react';
import { Icon } from './ui';
import { LogoMark } from './Logo';

declare global {
  interface Window {
    juxi?: {
      min(): void;
      max(): void;
      close(): void;
      isMax(): Promise<boolean>;
      version(): Promise<string>;
      openExternal(url: string): Promise<void>;
      onWinState(cb: (s: { maximized: boolean }) => void): () => void;
    };
  }
}

export default function TitleBar() {
  const [max, setMax] = useState(false);
  useEffect(() => {
    const j = window.juxi;
    if (!j) return;
    j.isMax().then(setMax).catch(() => {});
    return j.onWinState((s) => setMax(s.maximized));
  }, []);

  return (
    <div className="titlebar" onDoubleClick={() => window.juxi?.max()}>
      <div className="tb-brand">
        <LogoMark size={18} />
        <span className="tb-name">句析</span>
        <span className="tb-sub">英语语法 · 句练工作台</span>
      </div>
      <div className="tb-controls" onDoubleClick={(e) => e.stopPropagation()}>
        <button className="tb-btn" onClick={() => window.juxi?.min()} title="最小化" aria-label="最小化">
          <Icon name="min" size={15} />
        </button>
        <button className="tb-btn" onClick={() => window.juxi?.max()} title={max ? '还原' : '最大化'} aria-label="最大化">
          <Icon name={max ? 'restore' : 'max'} size={14} />
        </button>
        <button className="tb-btn tb-close" onClick={() => window.juxi?.close()} title="关闭" aria-label="关闭">
          <Icon name="close" size={15} />
        </button>
      </div>
    </div>
  );
}