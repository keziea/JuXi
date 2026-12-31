import { useState } from 'react';
import { PageProps } from '../nav';
import { SessionMode } from '../types';
import { findBook } from '../lib/books';
import { isDrillMode, modeBookStats, modeIcon, modeName, modeUnitStats, MODE_META } from '../lib/modes';
import { removeBook, useStore } from '../state/store';
import { Icon, RankBadge } from '../components/ui';
import ModeChooser, { ModeProgressInfo } from '../components/ModeChooser';

type BookStage = 'idle' | 'choose' | 'units';

export default function BookPage({ route, nav, back }: PageProps) {
  const { state, update } = useStore();
  const book = findBook(state, route.unitId);
  const initialMode = isDrillMode(route.mode) ? (route.mode as SessionMode) : null;
  // v1.8.1：进书先停在书页概览（只有「开始闯关」按钮）；点它才展开闯关类型，选好确定后再列单元
  const [stage, setStage] = useState<BookStage>(initialMode ? 'units' : 'idle');
  const [picked, setPicked] = useState<SessionMode | null>(initialMode);
  const [mode, setMode] = useState<SessionMode | null>(initialMode);

  if (!book) {
    return (
      <div className="page">
        <div className="empty card">
          <h3>没有找到这本书</h3>
          <p>可能已经被删除了，回到书库重新选择。</p>
          <div className="row gap">
            <button className="btn primary" onClick={() => nav({ page: 'books' })}>去书库</button>
            <button className="btn soft" onClick={back}>返回</button>
          </div>
        </div>
      </div>
    );
  }

  const total = book.units.reduce((n, u) => n + u.sentences.length, 0);
  const learned = book.units.reduce((n, u) => n + u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length, 0);
  const pct = total ? Math.round((learned / total) * 100) : 0;
  // v1.5.0：这本书上次学到哪一课、第几句
  const bp =
    state.lastPos && (state.lastPos.bookId === book.id || book.units.some((u) => u.id === state.lastPos!.unitId))
      ? state.lastPos
      : undefined;
  const lastRec =
    bp ||
    (state.records || []).find((r) => r.bookId === book.id || book.units.some((u) => u.id === r.unitId));
  const lastUnit = lastRec ? book.units.find((u) => u.id === lastRec.unitId) : undefined;
  const lastMode = isDrillMode(lastRec?.mode) ? (lastRec!.mode as SessionMode) : null;

  /** v1.8.1：某一闯关类型在「这本书」上的进度（百分比 + 闯到第几单元第几句） */
  const modeProgressOf = (m: SessionMode): ModeProgressInfo => {
    const st = modeBookStats(state, book.units, m);
    if (!st.total) {
      return { pct: 0, started: false, where: '本书的句子没有中文，这一类型用不了；可换听写 · 选英文 / 听音写英文 / 综合闯关', unavailable: true };
    }
    const idx = st.lastUnitId ? book.units.findIndex((u) => u.id === st.lastUnitId) : -1;
    const started = st.done > 0 || (!!st.lastUnitId && idx >= 0);
    if (!started || idx < 0) {
      return { pct: 0, started: false, where: `还没开始 · 本书共 ${st.totalUnits} 单元 ${st.total} 句` };
    }
    return {
      pct: st.pct,
      started: true,
      where: `已闯到 第 ${idx + 1} 单元 · 第 ${st.lastIndex || 1} 句`,
      detail: `已通过 ${st.passedUnits} / ${st.totalUnits} 单元 · 已练 ${st.done} / ${st.total} 句`
    };
  };

  const del = () => {
    if (!window.confirm(`确定删除书籍《${book.title}》吗？书里所有单元的学习进度也会一起清掉。`)) return;
    update((d) => removeBook(d, book.id));
    nav({ page: 'books' });
  };

  const openChooser = () => {
    setStage('choose');
    requestAnimationFrame(() => {
      const el = document.querySelector('.book-choose') as HTMLElement | null;
      if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const enterUnits = (m: SessionMode) => {
    setMode(m);
    setStage('units');
    requestAnimationFrame(() => document.querySelector('.content')?.scrollTo({ top: 0 }));
  };

  const hero = (
    <section className="book-hero card">
      <div className="bk-cover lg">
        <span className="bk-cover-t">{book.builtin ? '拾语自编' : '拾语书库'}</span>
        <span className="bk-cover-n">
          {book.builtin
            ? (book.title.match(/第[一二三四五六七八九十]+册/) || [book.title.replace(/\s+/g, '').slice(0, 4)])[0]
            : book.title.replace(/\s+/g, '').slice(0, 6) || '未命名'}
        </span>
      </div>
      <div className="bh-main">
        <div className="uh-tags">
          {book.builtin ? (
            <>
              <span className="tag">拾语自编课程</span>
              <span className="tag level">{book.level}</span>
            </>
          ) : (
            <>
              <span className="tag">书籍导入</span>
              <span className="tag level">自动拆解</span>
            </>
          )}
          <span className="tag ok">已学 {learned} / {total} 句</span>
        </div>
        <h1>{book.title}</h1>
        <p className="uh-sub">
          {stage === 'idle'
            ? '点「开始闯关」选这一轮怎么闯：听写、默写、看英文写中文，还是看中文写英文。每种类型分开记进度。'
            : stage === 'choose'
              ? '每种闯关类型上都写着这一类型在本书里的进度：百分比、闯到第几单元第几句；选好类型点「确定」按它继续闯。'
              : `正在闯「${modeName(mode || undefined)}」：每一课单独记这一种类型的进度，点一课就从还没练到的那一句接着来。`}
        </p>
        <div className="uh-meta">
          <span>{book.units.length} 个单元</span>
          <span><Icon name="check" size={15} /> 共 {total} 句 · 已学 {learned} 句</span>
          <span><Icon name="target" size={15} /> 整书进度 {pct}%</span>
        </div>
        <div className="pb bh-pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
        <div className="bk-last">
          <Icon name="check" size={14} />
          {lastRec
            ? `上次练的是「${modeName(lastRec.mode)}」${lastUnit ? ` · ${lastUnit.title}` : ''}，到第 ${lastRec.sentenceIndex} / ${lastRec.sentenceTotal} 句（${new Date(lastRec.at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}）`
            : stage === 'idle'
              ? '这本书还没开始闯，点「开始闯关」选一种类型吧。'
              : stage === 'choose'
                ? '选一种类型点「确定」，就开始按这一类型闯这本书。'
                : `已选「${modeName(mode || undefined)}」，还没有记录：点下面任意一课，从第 1 句开始闯。`}
        </div>
      </div>
      <div className="bh-actions">
        {stage === 'idle' && (
          <button className="btn primary xl bh-go bh-start" data-testid="book-start" onClick={openChooser}>
            <span className="bh-go-main"><Icon name="play" size={19} /> 开始闯关</span>
            <small>先选类型：听写 / 默写 / 看英写中 / 看中写英</small>
          </button>
        )}
        {stage === 'choose' && (
          <button className="btn ghost sm" onClick={() => setStage('idle')}>
            <Icon name="left" size={15} /> 收起闯关类型
          </button>
        )}
        {stage !== 'units' && lastUnit && lastMode && (
          <button
            className="btn soft bh-go"
            onClick={() => nav({ page: 'learn', unitId: lastUnit.id, mode: lastMode, nonce: Date.now() })}
          >
            <span className="bh-go-main"><Icon name="play" size={17} /> 继续上次 · {modeName(lastMode)}</span>
            <small>{lastUnit.title.length > 14 ? lastUnit.title.slice(0, 14) + '…' : lastUnit.title} · 第 {lastRec!.sentenceIndex} 句</small>
          </button>
        )}
        {!book.builtin && (
          <button className="btn ghost sm danger" onClick={del}><Icon name="trash" size={15} /> 删除这本书</button>
        )}
      </div>
    </section>
  );

  const m = (mode || 'recall') as SessionMode;
  const ms = modeBookStats(state, book.units, m);
  const mdef = MODE_META[m] || MODE_META.mix;
  const curProg = modeProgressOf(m);
  const lastIdx = ms.lastUnitId ? book.units.findIndex((u) => u.id === ms.lastUnitId) : -1;

  return (
    <div className="page book-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回</button>
      {hero}

      {stage === 'choose' && (
        <section className="book-choose card" data-testid="book-choose">
          <div className="bc-head">
            <h2>选择闯关类型</h2>
            <p>点一种类型，点「确定」按它继续闯。卡片上的进度条只算这一类型：百分比是它在这本书里的进度，下面写着闯到第几单元、第几句；默写练到哪、听写练到哪，互不混在一起。</p>
          </div>
          <ModeChooser
            value={picked}
            onChange={setPicked}
            onConfirm={() => {
              if (picked) enterUnits(picked);
            }}
            confirmLabel="确定 · 按这个类型继续闯"
            hint={
              picked
                ? (() => {
                    const p = modeProgressOf(picked);
                    return p.unavailable
                      ? `已选：${modeName(picked)} · 这一类型在本书用不了（句子没有中文）`
                      : p.started
                        ? `已选：${modeName(picked)} · ${p.where} · ${p.pct}% · 点确定接着闯`
                        : `已选：${modeName(picked)} · 还没开始（0%）· 点确定从第 1 单元开始`;
                  })()
                : '先选一种闯关类型，再点确定'
            }
            progress={modeProgressOf}
          />
        </section>
      )}

      {stage === 'units' && (
        <>
          <section className={`book-mode-bar card m-${m}`}>
            <div className="bmb-ico"><Icon name={modeIcon(m)} size={26} /></div>
            <div className="bmb-main">
              <div className="bmb-kicker">当前闯关类型</div>
              <h2>{mdef.label}</h2>
              <p>{mdef.desc}</p>
            </div>
            <div className="bmb-stat">
              <b>{ms.pct}%</b>
              <span> · 已通过 {ms.passedUnits} / {ms.totalUnits} 单元</span>
              <em>已练 {ms.done} / {ms.total} 句{curProg.started && lastIdx >= 0 ? ` · 闯到 第 ${lastIdx + 1} 单元` : ''}</em>
              <div className="pb bmb-pb"><div className="pb-fill" style={{ width: `${ms.pct}%` }} /></div>
            </div>
            <div className="bmb-actions">
              {ms.lastUnitId && (
                <button
                  className="btn primary"
                  onClick={() => nav({ page: 'learn', unitId: ms.lastUnitId, mode: m, nonce: Date.now() })}
                >
                  <Icon name="play" size={17} /> 继续上次{ms.lastUnitTitle ? ` · ${ms.lastUnitTitle}` : ''}{ms.lastIndex ? ` 第 ${ms.lastIndex} 句` : ''}
                </button>
              )}
              <button className="btn soft" onClick={() => setStage('choose')}>
                <Icon name="refresh" size={16} /> 换一种类型
              </button>
            </div>
          </section>

          <section className="book-units">
            <h2 className="sec-title">
              目录 · {mdef.label} <span className="sec-hint">点一课，从「{mdef.short}」还没练到的那一句开始；每课单独记这一种类型的进度</span>
            </h2>
            {ms.total === 0 ? (
              <div className="empty card small">
                <p>这本书的句子都没有中文，{mdef.label}暂时练不了。请换「听写 · 选英文」「听音写英文」或「综合闯关」。</p>
                <button className="btn primary" onClick={() => setStage('choose')}>重新选类型</button>
              </div>
            ) : (
              <div className="unit-list">
                {book.units.map((u, i) => {
                  const st = modeUnitStats(state, m, u);
                  const usable = st.total > 0;
                  const here = !!ms.lastUnitId && ms.lastUnitId === u.id;
                  return (
                    <button
                      className={`book-unit card ${st.passed ? 'passed' : ''} ${here ? 'here' : ''} ${!usable ? 'disabled' : ''}`}
                      key={u.id}
                      disabled={!usable}
                      onClick={() => nav({ page: 'learn', unitId: u.id, mode: m, nonce: Date.now() })}
                    >
                      <span className="bu-idx">{String(i + 1).padStart(2, '0')}</span>
                      <div className="bu-main">
                        <div className="bu-title">
                          {u.title}
                          {st.passed && <span className="tag ok">已通过</span>}
                          {!st.passed && st.done > 0 && <span className="tag warn">继续第 {st.nextIndex} 句</span>}
                          {here && <span className="tag">上次闯到这里</span>}
                        </div>
                        <div className="bu-sub">
                          {usable
                            ? `${st.total} 句${mdef.needsZh ? '（带中文）' : ''} · ${mdef.short}进度 ${st.done}/${st.total}`
                            : '本课没有中文，这一类型跳过；可换听写·选英文 / 听音写英文 / 综合闯关'}
                          {st.lastIndex && st.done > 0 && st.done < st.total ? ` · 上次到第 ${st.lastIndex} 句` : ''}
                        </div>
                        {usable && (
                          <div className="pub">
                            <div className="pb"><div className="pb-fill" style={{ width: `${st.pct}%` }} /></div>
                            <span>{st.done}/{st.total} 句 · {st.pct}%</span>
                          </div>
                        )}
                      </div>
                      <div className="bu-side">
                        {st.best && <RankBadge rank={st.best} size="sm" />}
                        <Icon name={usable ? 'right' : 'x'} size={18} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
