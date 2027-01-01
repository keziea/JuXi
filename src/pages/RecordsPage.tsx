import { useMemo, useState } from 'react';
import { PageProps } from '../nav';
import { BUILTIN_UNITS, findUnit, PACKS } from '../data/curriculum';
import { listBooks } from '../lib/books';
import { isDrillMode, modeBookStats, modeName, SESSION_MODES } from '../lib/modes';
import { deckList, deckStats } from '../lib/vocab';
import { useStore } from '../state/store';
import { StudyRecord, Unit } from '../types';
import { Icon, PageHead, RankBadge } from '../components/ui';

function fmtTime(at: number): string {
  if (!at) return '—';
  const d = new Date(at);
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) return `今天 ${hm}`;
  return `${d.getMonth() + 1}-${pad(d.getDate())} ${hm}`;
}

function learnedCount(u: Unit, progress: Record<string, { lv: number }>): number {
  return u.sentences.filter((s) => progress[s.id] && progress[s.id].lv > 0).length;
}

export default function RecordsPage({ nav }: PageProps) {
  const { state } = useStore();
  const units = useMemo(() => [...BUILTIN_UNITS, ...state.imported], [state.imported]);
  const books = useMemo(() => listBooks(state), [state.books, state.imported]);
  const records = state.records || [];

  const learnedSentences = (Object.values(state.progress) as { lv: number }[]).filter((p) => p.lv > 0).length;
  const lessonsStarted = Object.keys(state.lessons).length;
  const lessonsDone = (Object.values(state.lessons) as { done: boolean }[]).filter((l) => l.done).length;
  const wordCount = Object.keys(state.words || {}).length;

  const lp = state.lastPos;
  const lpUnit = lp ? findUnit(units, lp.unitId) : undefined;
  const lpInBook = lp?.bookId ? books.find((b) => b.id === lp.bookId) : undefined;
  const lpContext = lp
    ? lpInBook
      ? `《${lpInBook.title}》`
      : lpUnit && BUILTIN_UNITS.some((u) => u.id === lpUnit.id)
        ? `鹿鸣自编 · ${lpUnit.pack}`
        : lp.pack || '导入课程'
    : '';

  // 继续学：优先用断点（同一单元），否则按上次学到的句子所在段落继续
  const sess =
    lp && state.lastSession && state.lastSession.unitId === lp.unitId && state.lastSession.steps > 0
      ? state.lastSession
      : undefined;
  const resumeMode = sess?.mode || lp?.mode || 'mix';
  const resumeOffset = isDrillMode(resumeMode) ? undefined : (sess?.offset ?? lp?.offset ?? 0);
  const driftModes = SESSION_MODES.filter((m) => m !== 'review');
  // v2.3.1：8 张模式卡在零进度时全是一模一样的「0/1004 句 · 还没练过」，整屏噪音。
  // 做法：默认只展示「已练过的模式」；一个都没练过时只给 3 张入门推荐，其余收进「展开全部 8 种模式」。
  const [showAllModes, setShowAllModes] = useState(false);
  const modeStats = driftModes.map((m) => ({ m, st: modeBookStats(state, units, m) }));
  const modesWithProgress = modeStats.filter((x) => x.st.done > 0);
  const modesShown = showAllModes ? modeStats : modesWithProgress.length ? modesWithProgress : modeStats.slice(0, 3);
  const modesHiddenCount = modeStats.length - modesShown.length;

  // 每本书最后学到哪
  const bookLast = (bookId: string) => {
    if (lp && lp.bookId === bookId) return lp;
    const r = records.find((x) => x.bookId === bookId);
    if (!r) return undefined;
    return { unitId: r.unitId, unitTitle: r.unitTitle, sentenceIndex: r.sentenceIndex, sentenceTotal: r.sentenceTotal, at: r.at };
  };
  const packLast = (ids: string[]) => {
    if (lp && ids.includes(lp.unitId)) return lp;
    const r = records.find((x) => ids.includes(x.unitId));
    if (!r) return undefined;
    return { unitId: r.unitId, unitTitle: r.unitTitle, sentenceIndex: r.sentenceIndex, sentenceTotal: r.sentenceTotal, at: r.at };
  };
  const lastAtOfUnit = (uid: string): number => {
    if (lp?.unitId === uid) return lp.at;
    const r = records.find((x) => x.unitId === uid);
    return r?.at || state.lessons[uid]?.lastAt || 0;
  };

  const renderUnitRow = (u: Unit, i: number, lastPosHere: boolean) => {
    const n = u.sentences.length;
    const got = learnedCount(u, state.progress);
    const up = n ? Math.round((got / n) * 100) : 0;
    const l = state.lessons[u.id];
    const r = lastPosHere && lp ? lp : records.find((x) => x.unitId === u.id);
    return (
      <button className={`rec-unit card ${lastPosHere ? 'here' : ''}`} key={u.id} onClick={() => nav({ page: 'unit', unitId: u.id })}>
        <span className="rec-unit-idx">{String(i + 1).padStart(2, '0')}</span>
        <div className="rec-unit-main">
          <div className="rec-unit-title">
            {u.title}
            {lastPosHere && <span className="tag warn">上次学到第 {lp!.sentenceIndex} / {lp!.sentenceTotal} 句</span>}
          </div>
          <div className="pub">
            <div className="pb"><div className="pb-fill" style={{ width: `${up}%` }} /></div>
            <span>已学 {got}/{n} 句</span>
          </div>
          <div className="rec-unit-sub">
            {r && (
              <span>
                最近：第 {r.sentenceIndex}/{r.sentenceTotal} 句 · {fmtTime(r.at)}
              </span>
            )}
            {!r && l && <span>最近练习：{fmtTime(l.lastAt)}</span>}
            {!r && !l && <span>还没开始</span>}
          </div>
        </div>
        <div className="rec-unit-side">
          {l?.done && <span className="tag ok">已通关</span>}
          {l?.best && <RankBadge rank={l.best} size="sm" />}
          <Icon name="right" size={17} />
        </div>
      </button>
    );
  };

  return (
    <div className="page records-page">
      <PageHead
        title="学习记录"
        sub="记着每一本书、每一课、每一句：上次学到哪、哪几句学过了、每次练得怎么样。重启软件或导入书籍后都会一直保留。"
        action={
          <button className="btn soft" onClick={() => nav({ page: 'stats' })}>
            <Icon name="chart" size={16} /> 学习统计
          </button>
        }
      />

      {/* 上次学到哪 */}
      <section className="rec-now card">
        {lp && lpUnit ? (
          <>
            <div className="rec-now-ico"><Icon name="play" size={24} /></div>
            <div className="rec-now-main">
              <div className="rec-now-kicker">上次学到</div>
              <h2>
                {lpContext} · {lp.unitTitle}
              </h2>
              <p>
                第 <b>{lp.sentenceIndex}</b> / {lp.sentenceTotal} 句 · {modeName(lp.mode)}
                {sess ? ` · 停在第 ${sess.idx + 1}/${sess.steps} 步` : ''} · {fmtTime(lp.at)}
              </p>
              <div className="rec-now-en">{lp.unitId && findUnit(units, lp.unitId)?.sentences.find((s) => s.id === lp.sentenceId)?.en}</div>
            </div>
            <button
              className="btn primary xl"
              onClick={() => nav({ page: 'learn', unitId: lp.unitId, mode: resumeMode as any, offset: resumeOffset, nonce: Date.now() })}
            >
              <Icon name="play" size={18} /> 继续学
            </button>
          </>
        ) : (
          <>
            <div className="rec-now-ico"><Icon name="book" size={24} /></div>
            <div className="rec-now-main">
              <div className="rec-now-kicker">学习记录</div>
              <h2>还没有学习记录</h2>
              <p>去「鹿鸣课程」或「书库」选一册、一册里选一课开始闯关，学完第一句就会记在这里：哪本书、第几课、第几句、什么模式。</p>
            </div>
            <button className="btn primary xl" onClick={() => nav({ page: 'courses' })}>
              <Icon name="play" size={18} /> 开始学习
            </button>
          </>
        )}
      </section>

      {/* 总览 */}
      <section className="stat-row rec-stats">
        <div className="stat card">
          <div className="stat-ico t1"><Icon name="check" size={20} /></div>
          <div className="stat-body"><b>{learnedSentences}</b><span>已学句子</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t2"><Icon name="book" size={20} /></div>
          <div className="stat-body"><b>{lessonsStarted}</b><span>学过的课</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t3"><Icon name="target" size={20} /></div>
          <div className="stat-body"><b>{lessonsDone}</b><span>已通关的课</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t4"><Icon name="word" size={20} /></div>
          <div className="stat-body"><b>{wordCount}</b><span>生词本词条</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t1"><Icon name="star" size={20} /></div>
          <div className="stat-body"><b>{state.stats.xp || 0}</b><span>累计 XP</span></div>
        </div>
      </section>

      {/* 按闯关类型分开记的进度（v1.6.0） */}
      <section className="rec-section">
        <h2 className="sec-title">按闯关类型进度 <span className="sec-hint">听写、默写、看英写中、看中写英…每种类型各记各的，互不覆盖</span></h2>
        <div className="rec-modes">
          {modesShown.map(({ m, st }) => {
            const lastU = st.lastUnitId ? findUnit(units, st.lastUnitId) : undefined;
            const prog = st.total ? Math.round((st.done / st.total) * 100) : 0;
            return (
              <div className={`rec-mode card${st.done ? ' has' : ''}`} key={m}>
                <div className="rec-mode-top">
                  <b>{modeName(m)}</b>
                  <span>{st.done} / {st.total} 句 · {prog}%</span>
                </div>
                <div className="pb"><div className="pb-fill" style={{ width: `${prog}%` }} /></div>
                <div className="rec-mode-foot">
                  <span>{lastU ? `上次：${lastU.title} 第 ${st.lastIndex || 1} 句` : '还没练过'}</span>
                  {st.done > 0 && lastU ? (
                    <button
                      className="btn soft sm"
                      onClick={() => nav({ page: 'learn', unitId: lastU.id, mode: m as any, nonce: Date.now() })}
                    >
                      <Icon name="play" size={13} /> 继续
                    </button>
                  ) : (
                    <span className="muted small">去书库或课程里选它</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {modesHiddenCount > 0 && (
          <button className="va-link" data-testid="rec-modes-toggle" onClick={() => setShowAllModes(true)}>
            展开全部 {modeStats.length} 种模式（还有 {modesHiddenCount} 种没练过）
          </button>
        )}
        {showAllModes && (
          <button className="va-link" onClick={() => setShowAllModes(false)}>
            收起，只看练过的
          </button>
        )}
      </section>

      {/* 背单词进度（v1.7.0） */}
      <section className="rec-section">
        <h2 className="sec-title">背单词进度 <span className="sec-hint">每个词库已学多少、掌握多少、还有多少到期复习</span></h2>
        <div className="rec-modes">
          {deckList(state).map((d) => {
            const st = deckStats(state, d.id);
            const prog = st.total ? Math.round((st.learned / st.total) * 100) : 0;
            return (
              <div className={`rec-mode card${st.learned ? ' has' : ''}`} key={d.id}>
                <div className="rec-mode-top">
                  <b>{d.name}</b>
                  <span>{st.learned} / {st.total} 词 · {prog}%</span>
                </div>
                <div className="pb"><div className="pb-fill" style={{ width: `${prog}%` }} /></div>
                <div className="rec-mode-foot">
                  <span>已掌握 {st.mastered} 词 · 待复习 {st.due} 词</span>
                  <button className="btn soft sm" onClick={() => nav({ page: 'vocab', nonce: Date.now() })}>
                    <Icon name="word" size={13} /> 去背单词
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 书库进度 */}
      <section className="rec-section">
        <h2 className="sec-title">书库进度 <span className="sec-hint">每本书学到哪一课、第几句</span></h2>
        {books.length === 0 ? (
          <div className="card rec-empty">
            <p>书库还没有书。导入一本电子书后，这里会记录每本书每一课的进度和上次学到的句子。</p>
            <button className="btn primary" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={16} /> 导入书籍</button>
          </div>
        ) : (
          <div className="rec-books">
            {books.map((b) => {
              const total = b.units.reduce((n, u) => n + u.sentences.length, 0);
              const learned = b.units.reduce((n, u) => n + learnedCount(u, state.progress), 0);
              const pct = total ? Math.round((learned / total) * 100) : 0;
              const bl = bookLast(b.id);
              return (
                <div className="rec-book card" key={b.id}>
                  <div className="rec-book-head">
                    <div>
                      <h3>{b.title}</h3>
                      <p>
                        {b.units.length} 课 · 已学 {learned}/{total} 句 · {pct}%
                        {bl ? ` · 上次学到「${bl.unitTitle}」第 ${bl.sentenceIndex}/${bl.sentenceTotal} 句（${fmtTime(bl.at)}）` : ' · 还没开始学'}
                      </p>
                    </div>
                    <div className="rec-book-actions">
                      <div className="pb rec-book-pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
                      <button className="btn soft sm" onClick={() => nav({ page: 'book', unitId: b.id })}>
                        打开书 <Icon name="right" size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="rec-unit-list">
                    {b.units.map((u, i) => renderUnitRow(u, i, !!lp && lp.unitId === u.id))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 鹿鸣自编课程进度（v2.0.0：六阶阶梯课程） */}
      <section className="rec-section">
        <h2 className="sec-title">鹿鸣自编课程进度 <span className="sec-hint">六阶 · 每阶 6–8 课 · 每课 6 句 · 每课先过单词再练句子</span></h2>
        <div className="rec-books">
          {PACKS.map((pack) => {
            const list = pack.ids.map((id) => findUnit(BUILTIN_UNITS, id)).filter(Boolean) as Unit[];
            const total = list.reduce((n, u) => n + u.sentences.length, 0);
            const learned = list.reduce((n, u) => n + learnedCount(u, state.progress), 0);
            const pct = total ? Math.round((learned / total) * 100) : 0;
            const pl = packLast(pack.ids);
            return (
              <div className="rec-book card" key={pack.name}>
                <div className="rec-book-head">
                  <div>
                    <h3>{pack.name}</h3>
                    <p>
                      {pack.desc} · 已学 {learned}/{total} 句 · {pct}%
                      {pl ? ` · 上次学到「${pl.unitTitle}」第 ${pl.sentenceIndex}/${pl.sentenceTotal} 句（${fmtTime(pl.at)}）` : ' · 还没开始'}
                    </p>
                  </div>
                  <div className="rec-book-actions">
                    <div className="pb rec-book-pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
                  </div>
                </div>
                <div className="rec-unit-list">
                  {list.map((u, i) => renderUnitRow(u, i, !!lp && lp.unitId === u.id))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 最近学习时间线 */}
      <section className="rec-section">
        <h2 className="sec-title">最近学习记录 <span className="sec-hint">按时间倒序，最近完成的句子排在最上面</span></h2>
        {records.length === 0 ? (
          <div className="card rec-empty">
            <p>还没有完成的句子。每学完一句（综合闯关 / 默写 / 听写 / 回译 / 复习），这里都会记一条。</p>
          </div>
        ) : (
          <div className="rec-timeline">
            {records.slice(0, 80).map((r: StudyRecord) => (
              <div className="rec-item card" key={r.id}>
                <div className="rec-item-time">{fmtTime(r.at)}</div>
                <div className="rec-item-main">
                  <div className="rec-item-meta">
                    <span className="tag">{r.pack || '鹿鸣课程'}</span>
                    <span className="tag level">{r.unitTitle}</span>
                    <span className="tag warn">第 {r.sentenceIndex} / {r.sentenceTotal} 句</span>
                    <span className="tag">{modeName(r.mode)}</span>
                    {r.rank && <RankBadge rank={r.rank} size="sm" />}
                  </div>
                  <div className="rec-item-en">{r.en}</div>
                  {r.zh && <div className="rec-item-zh">{r.zh}</div>}
                </div>
              </div>
            ))}
            {records.length > 80 && <div className="rec-more">仅显示最近 80 条，共保留最近 {records.length} 条（导出压缩包会包含全部记录）。</div>}
          </div>
        )}
      </section>
    </div>
  );
}
