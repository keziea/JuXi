import { useEffect, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { Settings } from '../types';
import { defaultState, exportState, importState, useStore } from '../state/store';
import { todayKey } from '../lib/check';
import { speak, speechSupported } from '../lib/tts';
import { Icon } from '../components/ui';

const THEMES: { k: Settings['theme']; name: string; desc: string }[] = [
  { k: 'mist', name: '晨雾', desc: '暖白纸面 · 墨绿点缀，白天最耐看' },
  { k: 'ink', name: '夜航', desc: '深墨蓝底 · 青玉高亮，夜里护眼' },
  { k: 'parchment', name: '羊皮纸', desc: '柔和米黄 · 像翻开的旧书' }
];

function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={String(o.v)} className={`seg-btn ${value === o.v ? 'on' : ''}`} onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on}>
      <span />
    </button>
  );
}

export default function SettingsPage({}: PageProps) {
  const { state, update } = useStore();
  const s = state.settings;
  const [version, setVersion] = useState('1.2.0');
  const [armed, setArmed] = useState(false);
  const [pending, setPending] = useState<{ data: any; name: string } | null>(null);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.juxi?.version().then(setVersion).catch(() => {});
  }, []);

  const patch = (p: Partial<Settings>) => update((d) => Object.assign(d.settings, p));
  const flash = (t: string) => {
    setMsg(t);
    setTimeout(() => setMsg(''), 2400);
  };

  const doExport = () => {
    const blob = new Blob([exportState(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `juxi-backup-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
    flash('已导出备份文件到“下载”文件夹');
  };

  const onFile = (f: File | null) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const st = importState(String(reader.result || ''));
      if (!st) {
        flash('这个文件不是有效的句析备份');
        return;
      }
      setPending({ data: st, name: f.name });
    };
    reader.readAsText(f, 'utf-8');
  };

  const confirmImport = () => {
    if (!pending) return;
    const data = pending.data;
    update((d) => {
      Object.assign(d, data);
    });
    setPending(null);
    flash('备份已恢复');
  };

  const doReset = () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3500);
      return;
    }
    update((d) => {
      Object.assign(d, defaultState());
    });
    setArmed(false);
    flash('已恢复出厂设置');
  };

  return (
    <div className="page settings-page">
      <header className="page-head">
        <div>
          <h1>设置</h1>
          <p className="page-sub">外观、发音、学习目标与数据管理。所有改动立即生效，并保存在本机。</p>
        </div>
        {msg && <div className="toast-inline">{msg}</div>}
      </header>

      <div className="settings-grid">
        <section className="card set-card">
          <h2><Icon name="star" size={19} /> 外观</h2>
          <div className="set-row col">
            <span className="set-label">主题</span>
            <div className="theme-pick">
              {THEMES.map((t) => (
                <button key={t.k} className={`theme-tile ${s.theme === t.k ? 'on' : ''}`} data-t={t.k} onClick={() => patch({ theme: t.k })}>
                  <div className="tt-prev">
                    <span className="tt-side" />
                    <span className="tt-main"><i /><b /><em /></span>
                  </div>
                  <div className="tt-name">{t.name}</div>
                  <div className="tt-desc">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="set-row">
            <span className="set-label">字号</span>
            <input type="range" min={14} max={22} step={1} value={s.fontSize} onChange={(e) => patch({ fontSize: Number(e.target.value) })} />
            <span className="set-val">{s.fontSize}px</span>
          </div>
          <div className="set-row">
            <span className="set-label">动效强度</span>
            <Seg
              value={s.fx}
              options={[{ v: 'full', label: '完整' }, { v: 'lite', label: '轻量' }, { v: 'off', label: '关闭' }]}
              onChange={(v) => patch({ fx: v })}
            />
          </div>
          <p className="set-note">所有动画只使用 GPU 合成的 transform / opacity，适配 60–165Hz 高刷屏幕；觉得晃眼可调成“轻量”或“关闭”。</p>
        </section>

        <section className="card set-card">
          <h2><Icon name="volume" size={19} /> 发音</h2>
          <div className="set-row">
            <span className="set-label">发音引擎</span>
            <Seg
              value={s.engine}
              options={[{ v: 'sys', label: '系统离线语音' }, { v: 'youdao', label: '有道在线发音' }]}
              onChange={(v) => patch({ engine: v })}
            />
          </div>
          <div className="set-row">
            <span className="set-label">口音</span>
            <Seg
              value={s.accent}
              options={[{ v: 'US', label: '美音 US' }, { v: 'UK', label: '英音 UK' }]}
              onChange={(v) => patch({ accent: v })}
            />
          </div>
          <div className="set-row">
            <span className="set-label">语速</span>
            <input type="range" min={0.6} max={1.4} step={0.05} value={s.rate} onChange={(e) => patch({ rate: Number(e.target.value) })} />
            <span className="set-val">{s.rate.toFixed(2)}×</span>
          </div>
          <div className="set-row">
            <span className="set-label">自动朗读</span>
            <Toggle on={s.autoSpeak} onChange={(v) => patch({ autoSpeak: v })} />
            <span className="set-note inline">拼块、核对、听写时自动播放整句</span>
          </div>
          <div className="set-row">
            <button
              className="btn primary sm"
              onClick={() => speak('There is a small garden behind our house.', { engine: s.engine, accent: s.accent, rate: s.rate })}
            >
              <Icon name="volume" size={16} /> 试听一句
            </button>
            {!speechSupported() && s.engine === 'sys' && <span className="set-warn">系统未提供语音合成，请改用有道在线发音</span>}
          </div>
          <p className="set-note">系统离线语音断网可用、零延迟，调用 Windows 自带英语语音；有道在线发音带真人语调与连读，需要联网。在线不可用时会自动退回系统语音。</p>
        </section>

        <section className="card set-card">
          <h2><Icon name="target" size={19} /> 学习目标</h2>
          <div className="set-row">
            <span className="set-label">每日练句目标</span>
            <Seg
              value={s.dailyGoal}
              options={[4, 6, 8, 10, 12].map((n) => ({ v: n, label: `${n} 句` }))}
              onChange={(v) => patch({ dailyGoal: v })}
            />
          </div>
          <p className="set-note">每天 4–6 句（约 10 分钟）最容易坚持；目标完成后首页圆环会变金色。</p>
        </section>

        <section className="card set-card">
          <h2><Icon name="info" size={19} /> 数据与备份</h2>
          <div className="set-row wrap">
            <button className="btn soft sm" onClick={doExport}><Icon name="down" size={16} /> 导出备份（JSON）</button>
            <button className="btn soft sm" onClick={() => fileRef.current?.click()}><Icon name="up" size={16} /> 从备份恢复</button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                onFile(e.target.files?.[0] || null);
                e.target.value = '';
              }}
            />
            <button className={`btn sm ${armed ? 'danger solid' : 'ghost danger'}`} onClick={doReset}>
              <Icon name="trash" size={16} /> {armed ? '再点一次确认清空' : '重置全部数据'}
            </button>
          </div>
          {pending && (
            <div className="confirm-bar">
              <span>要用「{pending.name}」覆盖当前全部学习数据吗？</span>
              <button className="btn primary sm" onClick={confirmImport}>确认导入</button>
              <button className="btn ghost sm" onClick={() => setPending(null)}>取消</button>
            </div>
          )}
          <p className="set-note">学习记录保存在本机应用数据目录。换电脑前导出一份 JSON，在新电脑上恢复即可。</p>
        </section>

        <section className="card set-card about-card">
          <h2><Icon name="spark" size={19} /> 关于句析</h2>
          <p><b>句析 v{version}</b> · 英语语法句练工作台（Windows 桌面版）</p>
          <p className="set-note">方法：一句一句地学——先看和听，再猜成分、拼语块、补空缺、写整句、听写，最后按记忆曲线复习。内置 16 讲核心语法共 96 句，全部带语块拆解与语法点。</p>
          <p className="set-note">文档：软件目录下的 docs 文件夹。入口是《00_总操作文档.md》，它管着全部子文档。</p>
        </section>
      </div>
    </div>
  );
}