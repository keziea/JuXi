import { useEffect, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { AudioEngine, Settings } from '../types';
import { defaultState, exportState, importState, listSnapshots, readSnapshot, SnapInfo, snapshotToday, useStore } from '../state/store';
import { todayKey } from '../lib/check';
import { cacheStats, clearCache, englishVoices, packCount, speak, speechSupported, SpeakSource } from '../lib/tts';
import { SOURCE_NAME } from '../lib/useSay';
import { Icon } from '../components/ui';

const THEMES: { k: Settings['theme']; name: string; desc: string }[] = [
  { k: 'mist', name: '晨雾', desc: '暖白纸面 · 墨绿点缀，白天最耐看' },
  { k: 'ink', name: '夜航', desc: '深墨蓝底 · 青玉高亮，夜里护眼' },
  { k: 'parchment', name: '羊皮纸', desc: '柔和米黄 · 像翻开的旧书' }
];

const ENGINES: { v: AudioEngine; label: string; desc: string }[] = [
  { v: 'auto', label: '自动', desc: '内置离线包 → 本机缓存 → 在线真人 → 系统语音，逐级兜底（推荐）' },
  { v: 'pack', label: '仅内置包', desc: '只用安装包自带的音频，完全断网也能读；包外内容交给系统语音' },
  { v: 'youdao', label: '在线真人', desc: '每次都走在线真人发音（第一次听完会落进本机缓存）' },
  { v: 'sys', label: '系统语音', desc: '只调用 Windows 自带英语语音，音色取决于系统装了哪些语音' }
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

const mb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

export default function SettingsPage({}: PageProps) {
  const { state, update } = useStore();
  const s = state.settings;
  const [version, setVersion] = useState('1.3.0');
  const [armed, setArmed] = useState(false);
  const [pending, setPending] = useState<{ data: any; name: string; slim?: boolean } | null>(null);
  const [msg, setMsg] = useState('');
  const [cache, setCache] = useState<{ count: number; bytes: number; dir: string } | null>(null);
  const [srcNow, setSrcNow] = useState<SpeakSource | null>(null);
  const [snaps, setSnaps] = useState<SnapInfo[]>([]);
  const [voices, setVoices] = useState<{ name: string; lang: string; uk: boolean }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const pack = packCount();

  useEffect(() => {
    window.juxi?.version().then(setVersion).catch(() => {});
    cacheStats().then(setCache).catch(() => {});
    setSnaps(listSnapshots());
    setVoices(englishVoices());
    const t = setTimeout(() => setVoices(englishVoices()), 700);

    // 每次进入设置都补记一份当天快照，首日使用也能回滚
    snapshotToday(state);

    return () => clearTimeout(t);
  }, []);

  const patch = (p: Partial<Settings>) => update((d) => Object.assign(d.settings, p));
  const flash = (t: string) => {
    setMsg(t);
    setTimeout(() => setMsg(''), 2400);
  };

  const preview = (accent: 'US' | 'UK', text = 'There is a small garden behind our house.') => {
    setSrcNow(null);
    speak(text, { engine: s.engine, accent, rate: s.rate, onSource: setSrcNow });
  };

  const doClearCache = async () => {
    const ok = await clearCache();
    const st = await cacheStats();
    setCache(st);
    flash(ok ? '已清空本机发音缓存' : '清理失败，请重试');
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
      const keepImported = d.imported;
      const keepBooks = d.books;
      Object.assign(d, data);
      // 瘦快照不含书籍正文，回滚时保留当前书库，避免书被“回滚没了”
      if (pending.slim) {
        d.imported = keepImported;
        d.books = keepBooks;
      }
    });
    setPending(null);
    flash('备份已恢复');
  };

  const restoreSnap = (snap: SnapInfo) => {
    const st = readSnapshot(snap.key);
    if (!st) {
      flash('这个快照读不出来，可能已损坏');
      return;
    }
    setPending({ data: st, name: `每日快照 ${snap.date}`, slim: snap.slim });
  };

  const doSnapshotNow = () => {
    snapshotToday(state);
    setSnaps(listSnapshots());
    flash('已为今天留一份快照');
  };

  const doReset = () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3500);
      return;
    }
    // 重置前先留一份快照，手滑也能捞回来
    snapshotToday(state);
    update((d) => {
      Object.assign(d, defaultState());
    });
    setArmed(false);
    setSnaps(listSnapshots());
    flash('已恢复出厂设置（重置前的数据已留快照）');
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
          <div className="set-row">
            <span className="set-label">界面音效</span>
            <Toggle on={s.sfx !== false} onChange={(v) => patch({ sfx: v })} />
            <span className="set-note inline">答对、答错、练完时的轻提示音（现场合成，不占体积）</span>
          </div>
          <p className="set-note">所有动画只使用 GPU 合成的 transform / opacity，适配 60–165Hz 高刷屏幕；觉得晃眼可调成“轻量”或“关闭”。</p>
        </section>

        <section className="card set-card audio-card">
          <h2><Icon name="volume" size={19} /> 发音</h2>

          <div className="pack-badge">
            <div className="pb-ico"><Icon name="sound" size={20} /></div>
            <div className="pb-body">
              <b>内置离线发音包已随安装包一起装好</b>
              <span>
                共 {pack.total} 条音频：美音 {pack.us} 条（整句 + 单词 + 音标例词） / 英音 {pack.uk} 条（单词 + 两词短语）。断网可用，点开就响。
              </span>
            </div>
          </div>

          <div className="set-row col">
            <span className="set-label">发音方式</span>
            <div className="engine-pick">
              {ENGINES.map((e) => (
                <button key={e.v} className={`engine-tile ${s.engine === e.v ? 'on' : ''}`} onClick={() => patch({ engine: e.v })}>
                  <b>{e.label}</b>
                  <span>{e.desc}</span>
                </button>
              ))}
            </div>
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

          <div className="set-row wrap">
            <button className="btn primary sm" onClick={() => preview('US')}>
              <Icon name="volume" size={16} /> 试听美音
            </button>
            <button className="btn soft sm" onClick={() => preview('UK')}>
              <Icon name="volume" size={16} /> 试听英音
            </button>
            <button className="btn ghost sm" onClick={() => preview(s.accent, 'There is')}>
              <Icon name="sound" size={16} /> 试听单词级（There is）
            </button>
            {srcNow && <span className="src-now">本次音源：{SOURCE_NAME[srcNow]}</span>}
          </div>

          <div className="set-row wrap">
            <span className="set-label">本机缓存</span>
            <span className="set-val">
              {cache ? `${cache.count} 条 · ${mb(cache.bytes)}` : '读取中…'}
            </span>
            <button className="btn ghost sm" onClick={doClearCache}><Icon name="trash" size={15} /> 清空缓存</button>
          </div>

          {!speechSupported() && (s.engine === 'sys' || s.engine === 'auto') && (
            <p className="set-warn">当前系统没有可用的语音合成引擎，纯系统语音会没声音；建议保持“自动”或“仅内置包”。</p>
          )}

          <p className="set-note">
            音源说明：单词与两词短语用有道词典的真人语料（美音 / 英音都有）；整句用清晰美音合成音，支持任意长度。英音长句没有免费离线源，会退回系统英音朗读。导入的书籍按需自动抓取并落盘，第二次起不再联网。
          </p>

          {voices.length > 0 && (
            <details className="voice-list">
              <summary>系统里可用的英语语音 {voices.length} 个</summary>
              <ul>
                {voices.map((v) => (
                  <li key={v.name}>
                    <span>{v.name}</span>
                    <em>{v.uk ? '英音' : '美音/其他'}</em>
                    <i>{v.lang}</i>
                  </li>
                ))}
              </ul>
            </details>
          )}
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
                onFile(e.currentTarget.files?.[0] || null);
                e.currentTarget.value = '';
              }}
            />
            <button className="btn ghost sm" onClick={doSnapshotNow}><Icon name="clock" size={16} /> 立刻存快照</button>
            <button className={`btn sm ${armed ? 'danger solid' : 'ghost danger'}`} onClick={doReset}>
              <Icon name="trash" size={16} /> {armed ? '再点一次确认清空' : '重置全部数据'}
            </button>
          </div>

          <div className="snap-box">
            <div className="snap-head">
              <b>每日自动快照</b>
              <span>每天第一次打开软件自动留一份，保留最近 7 份；重置前也会补一份。</span>
            </div>
            {snaps.length === 0 && <p className="set-note">还没有快照。</p>}
            <ul className="snap-list">
              {snaps.map((sn) => (
                <li key={sn.key}>
                  <span className="snap-date">{sn.date}</span>
                  <span className="snap-meta">
                    {sn.sentences} 句进度 · {mb(sn.bytes)}
                    {sn.slim && ' · 不含书籍正文'}
                  </span>
                  <button className="btn ghost sm" onClick={() => restoreSnap(sn)}>回滚到这一天</button>
                </li>
              ))}
            </ul>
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
