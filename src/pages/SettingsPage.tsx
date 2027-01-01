import { useEffect, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { Settings } from '../types';
import { defaultState, importState, listSnapshots, mergeState, readSnapshot, SnapInfo, snapshotToday, summaryOfState, useStore } from '../state/store';
import { buildBackupZip, readStateFromFile, readStateFromZip } from '../lib/backupZip';
import { cacheStats, clearCache, listVoiceProfiles, packCount, speak, speechSupported, SpeakSource, VoiceProfile } from '../lib/tts';
import { SOURCE_NAME } from '../lib/useSay';
import { Icon } from '../components/ui';

const THEMES: { k: Settings['theme']; name: string; desc: string }[] = [
  { k: 'frost', name: '霜璃', desc: '亚克力玻璃 · 靛蓝渐变，默认主题' },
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

const mb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

export default function SettingsPage({}: PageProps) {
  const { state, update } = useStore();
  const s = state.settings;
  const [version, setVersion] = useState('2.0.0');
  const [armed, setArmed] = useState(false);
  const [pending, setPending] = useState<{ data: any; name: string; slim?: boolean; summary: ReturnType<typeof summaryOfState> } | null>(null);
  const [msg, setMsg] = useState('');
  const [cache, setCache] = useState<{ count: number; bytes: number; dir: string } | null>(null);
  const [srcNow, setSrcNow] = useState<SpeakSource | null>(null);
  const [snaps, setSnaps] = useState<SnapInfo[]>([]);
  const [profiles, setProfiles] = useState<VoiceProfile[]>([]);
  const [sample, setSample] = useState('There is a small garden behind our house.');
  const fileRef = useRef<HTMLInputElement>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pack = packCount();

  useEffect(() => {
    window.juxi?.version().then(setVersion).catch(() => {});
    cacheStats().then(setCache).catch(() => {});
    setSnaps(listSnapshots());
    const refreshProfiles = () => setProfiles(listVoiceProfiles());
    refreshProfiles();
    // 系统语音清单是异步加载的，进页面后再补刷两次
    const t1 = setTimeout(refreshProfiles, 400);
    const t2 = setTimeout(refreshProfiles, 1200);

    // 每次进入设置都补记一份当天快照，首日使用也能回滚
    snapshotToday(state);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const patch = (p: Partial<Settings>) => update((d) => Object.assign(d.settings, p));
  const flash = (t: string) => {
    setMsg(t);
    // 连续操作时清掉上一条提示的定时器，避免旧定时器把新提示提前清空
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setMsg(''), 2800);
  };

  useEffect(() => () => { if (flashTimer.current) clearTimeout(flashTimer.current); }, []);

  const previewVoice = (voiceId: string, text = sample || 'There is a small garden behind our house.') => {
    setSrcNow(null);
    speak(text, { engine: s.engine, accent: s.accent, rate: s.rate, voice: voiceId, onSource: setSrcNow });
  };

  const pickVoice = (id: string) => patch({ voice: id });

  const doClearCache = async () => {
    const ok = await clearCache();
    const st = await cacheStats();
    setCache(st);
    flash(ok ? '已清空本机发音缓存' : '清理失败，请重试');
  };

  const doExport = async () => {
    // v2.0.0：导出为 ZIP 全量压缩包（state.json + 书库全部书籍 + 六阶课程 + 报告 + 生词本 + 学习记录）
    flash('正在打包全量备份压缩包…');
    let built;
    try {
      built = await buildBackupZip(state, version);
    } catch (err: any) {
      flash(`打包失败：${err?.message || err}`);
      return;
    }
    const defaultName = built.defaultName;
    const api = window.juxi?.data;
    if (api?.export) {
      // 桌面端：弹系统「另存为」，导到哪里由自己选
      const r = await api.export({ base64: built.base64, defaultName });
      if (r?.canceled) return;
      if (r?.ok) flash(`已导出全量压缩包（${mb(built.bytes)}）：${r.path}`);
      else flash(`导出失败：${r.error || '未知错误'}`);
      return;
    }
    // 浏览器降级：直接下载到默认下载目录
    const url = URL.createObjectURL(built.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = defaultName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
    flash('已导出全量备份压缩包到“下载”文件夹');
  };

  const acceptBackupText = (raw: string, name: string) => {
    const st = importState(raw);
    if (!st) {
      flash('这个文件不是有效的鹿鸣备份');
      return;
    }
    setPending({ data: st, name, summary: summaryOfState(st) });
  };

  const pickBackup = async () => {
    const api = window.juxi?.data;
    if (api?.import) {
      // 桌面端：弹系统「打开文件」选 ZIP 压缩包（也兼容旧版 JSON）
      flash('正在读取备份压缩包…');
      const r = await api.import();
      if (!r || r.canceled) return;
      if (!r.ok) {
        flash(`读取备份失败：${r.error || '未知错误'}`);
        return;
      }
      if (r.kind === 'zip' && typeof r.base64 === 'string') {
        try {
          const raw = await readStateFromZip(r.base64);
          if (!raw) {
            flash('这个压缩包里没有找到鹿鸣学习数据（state.json），不是有效的鹿鸣备份');
            return;
          }
          acceptBackupText(raw, r.name || '备份压缩包');
        } catch (err: any) {
          flash(`解压备份失败：${err?.message || err}`);
        }
        return;
      }
      if (typeof r.content !== 'string') {
        flash(`读取备份失败：${r?.error || '未知错误'}`);
        return;
      }
      acceptBackupText(r.content, r.name || '备份文件');
      return;
    }
    fileRef.current?.click();
  };

  const onFile = async (f: File | null) => {
    if (!f) return;
    try {
      flash('正在读取备份文件…');
      const raw = await readStateFromFile(f);
      if (!raw) {
        flash('这个文件里没有找到鹿鸣学习数据，不是有效的鹿鸣备份');
        return;
      }
      acceptBackupText(raw, f.name);
    } catch (err: any) {
      flash(`读取备份失败：${err?.message || err}`);
    }
  };

  /** replace = 整份覆盖恢复；merge = 只补进备份里新增的书、单元与进度 */
  const applyImport = (mode: 'replace' | 'merge') => {
    if (!pending) return;
    const data = pending.data;
    const slim = pending.slim;
    let added = { addedBooks: 0, addedUnits: 0, addedProgress: 0 };
    if (mode === 'merge') {
      // 先在当前状态的副本上算一遍“会新增多少”，用于导出后立即提示（update 回调本身是异步调度的）
      try {
        added = mergeState(structuredClone(state), data);
      } catch {
        added = { addedBooks: 0, addedUnits: 0, addedProgress: 0 };
      }
    }
    update((d) => {
      if (mode === 'merge') {
        mergeState(d, data);
        return;
      }
      const keepImported = d.imported;
      const keepBooks = d.books;
      Object.assign(d, data);
      // 瘦快照不含书籍正文，回滚时保留当前书库，避免书被“回滚没了”
      if (slim) {
        d.imported = keepImported;
        d.books = keepBooks;
      }
    });
    setPending(null);
    if (mode === 'merge') {
      flash(`已合并：新增 ${added.addedBooks} 本书、${added.addedUnits} 个单元、${added.addedProgress} 条进度`);
    } else {
      flash('备份已恢复（整份覆盖）');
    }
  };

  const restoreSnap = (snap: SnapInfo) => {
    const st = readSnapshot(snap.key);
    if (!st) {
      flash('这个快照读不出来，可能已损坏');
      return;
    }
    setPending({ data: st, name: `每日快照 ${snap.date}`, slim: snap.slim, summary: summaryOfState(st) });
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
          <div className="set-row" data-testid="keyfx-row">
            <span className="set-label">键盘敲击反馈</span>
            <Toggle on={s.keyFx !== false} onChange={(v) => patch({ keyFx: v })} />
            <span className="set-note inline">在输入框里打字、按回车时的一声轻「嗒」+ 输入框轻微下压回弹（需界面音效开着才有声）</span>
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
            <span className="set-label">选择发音人</span>
            <div className="voice-pick">
              {profiles.map((p) => (
                <div
                  key={p.id}
                  className={`voice-tile ${(s.voice || 'auto') === p.id ? 'on' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => pickVoice(p.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickVoice(p.id); } }}
                >
                  <span className="vt-dot" />
                  <div className="vt-body">
                    <div className="vt-top"><b>{p.name}</b><span className="vt-tag">{p.tag}</span></div>
                    <span className="vt-desc">{p.desc}</span>
                  </div>
                  <button
                    className="btn soft sm vt-play"
                    onClick={(e) => { e.stopPropagation(); previewVoice(p.id); }}
                    title="用这个发音人读一遍试听句"
                  >
                    <Icon name="volume" size={15} /> 试听
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="set-row wrap">
            <span className="set-label">试听句</span>
            <input
              className="txt"
              style={{ flex: 1, minWidth: 260 }}
              value={sample}
              onChange={(e) => setSample(e.target.value)}
              placeholder="输入任意英文，点上面任意发音人的「试听」"
              spellCheck={false}
            />
          </div>
          {(s.voice || 'auto') === 'auto' && (
            <div className="set-row">
              <span className="set-label">口音偏好</span>
              <Seg
                value={s.accent}
                options={[{ v: 'US', label: '美音 US' }, { v: 'UK', label: '英音 UK' }]}
                onChange={(v) => patch({ accent: v })}
              />
              <span className="set-note inline">只在「智能推荐」下生效；选了具体发音人就以它为准</span>
            </div>
          )}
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
            <span className="set-label">本机缓存</span>
            <span className="set-val">
              {cache ? `${cache.count} 条 · ${mb(cache.bytes)}` : '读取中…'}
            </span>
            <button className="btn ghost sm" onClick={doClearCache}><Icon name="trash" size={15} /> 清空缓存</button>
            {srcNow && <span className="src-now">本次音源：{SOURCE_NAME[srcNow]}</span>}
          </div>

          {!speechSupported() && (
            <p className="set-warn">当前系统没有可用的语音合成引擎，标「系统语音」的发音人会没声音；建议用「智能推荐」或离线 / 在线发音人。</p>
          )}

          <p className="set-note">
            发音人说明：离线发音人来自安装包自带的音频（断网可用、零延迟）；在线音源有有道真人（单词、短句最自然）与百度合成音（美音、英音整句都能读；有道读不了的长句会自动改走百度同口音）（第一次听完自动落进本机缓存，第二次起不再联网）；系统语音是 Windows 本机已装的英语语音（如 Zira / David / Mark，装有 Natural 神经语音时会排在前面）。逐个点「试听」挑一个最顺耳的即可。
          </p>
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
          <h2><Icon name="word" size={19} /> 背单词目标</h2>
          <div className="set-row">
            <span className="set-label">每日新词</span>
            <Seg
              value={s.wordDailyNew || 10}
              options={[5, 10, 15, 20, 30].map((n) => ({ v: n, label: `${n} 词` }))}
              onChange={(v) => patch({ wordDailyNew: v })}
            />
          </div>
          <div className="set-row">
            <span className="set-label">每日复习上限</span>
            <Seg
              value={s.wordDailyReview || 40}
              options={[20, 40, 60, 80, 120].map((n) => ({ v: n, label: `${n} 词` }))}
              onChange={(v) => patch({ wordDailyReview: v })}
            />
          </div>
          <p className="set-note">到期复习优先安排，新词按这个上限补充；复习上限控制一组里最多排多少到期词（默认 40，时间紧就调小）。背单词页面里也能随时改新词数量。</p>
          <div className="set-row">
            <span className="set-label">拼写答错要重抄</span>
            <Toggle on={s.wordSpellRewrite !== false} onChange={(v) => patch({ wordSpellRewrite: v })} />
          </div>
          <p className="set-note">开着时，拼写题写错了必须照着正确拼写抄一遍才能进下一词——手过一遍比眼睛看十遍管用。嫌慢可以关掉。</p>
        </section>

        <section className="card set-card">
          <h2><Icon name="info" size={19} /> 数据与备份</h2>
          <div className="set-row wrap">
            <button className="btn primary" onClick={doExport} title="把书库全部书籍、六阶课程进度（含本课单词与语法训练、每种模式闯到哪）、句子与闯关进度、背单词进度与生词本、学习记录、统计与设置整份打包导出为一个 ZIP 压缩包">
              <Icon name="down" size={17} /> 导出全部数据（ZIP 压缩包）
            </button>
            <button className="btn soft" onClick={pickBackup} title="选择一份鹿鸣 ZIP 压缩包（或旧版 JSON 备份），可整份覆盖恢复，也可合并进当前数据">
              <Icon name="up" size={17} /> 导入数据（ZIP / 旧版 JSON）
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".zip,.json,application/zip,application/json"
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
          <p className="set-note">
            导出内容（ZIP 全量压缩包）：<code>state.json</code>（完整学习状态，含单词记忆进度、句子进度、闯关模式进度，导入时用它还原）、<code>data/books.json</code>（书库每本书每一课全部句子）、
            <code>data/grammar-lessons.json</code>（鹿鸣六阶课程 44 课 264 句与语块、本课单词）、<code>data/words.csv</code>（生词本与单词记忆阶段）、<code>data/records.csv</code>（学习记录）、
            <code>report/</code> 下的学习报告 / 书库进度 / 鹿鸣课程进度，以及外观与发音设置、统计、上次学到第几课第几句。
            导出时弹出系统「另存为」自己选位置（默认文件名 <code>Luming-Backup-v{version}-日期.zip</code>）。导入时也选这份 ZIP 即可，可选<b>整份覆盖</b>或<b>合并补入</b>；旧版 <code>.json</code> 与旧版「句析」备份也能导入。
          </p>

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
              <span>
                「{pending.name}」：{pending.summary.books} 本书 · {pending.summary.units} 个单元 · {pending.summary.sentences} 句 · {pending.summary.progress} 条句子进度 · {pending.summary.wordProgress || 0} 个单词进度 · {pending.summary.records || 0} 条学习记录 · {pending.summary.words} 个生词。要覆盖当前数据，还是合并进来？
              </span>
              <button className="btn primary sm" onClick={() => applyImport('replace')} title="用备份整份覆盖当前全部学习数据">整份覆盖</button>
              {!pending.slim && (
                <button className="btn soft sm" onClick={() => applyImport('merge')} title="保留当前数据，只把备份里新增的书、单元与进度补进来">合并补入</button>
              )}
              <button className="btn ghost sm" onClick={() => setPending(null)}>取消</button>
            </div>
          )}
          <p className="set-note">完整状态（书库、句子与单词进度、学习记录、设置等）保存在本机应用数据目录的 <code>juxi-state.json</code>（不再受浏览器存储 5MB 配额限制，大书也不会丢）。从旧版「句析」升级时会自动把旧数据搬过来。换电脑前导出 ZIP 压缩包，在新电脑上导入即可；每天还会自动留一份本机快照。</p>
        </section>

        <section className="card set-card about-card">
          <h2><Icon name="spark" size={19} /> 关于鹿鸣</h2>
          <p><b>鹿鸣 v{version}</b> · 英语学习台（Windows 桌面版）</p>
          <p className="set-note">方法：单词用卡片 + 间隔重复（看词自评、四选一、听音选词、看义拼写）；句子一句一句地学——先看和听，再猜成分、拼语块、补空缺、写整句、听写，最后按记忆曲线复习。鹿鸣自编八阶课程（〇阶 A0- → 七阶 B1+）共 78 课 1004 句：每课先过本课单词（可跳过），再练本课句子的语法训练（可跳过）；默写 / 看中写英 / 听音写英文 答错要照着抄对一遍，抄对后隔 3 题再考一次；另有 3 个核心词库，全部离线可用。</p>
          <p className="set-note">文档：软件目录下的 docs 文件夹。入口是《00_总操作文档.md》，它管着全部子文档。</p>
        </section>
      </div>
    </div>
  );
}
