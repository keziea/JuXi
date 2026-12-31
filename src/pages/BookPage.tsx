import { useState } from 'react';
import { PageProps } from '../nav';
import { SessionMode } from '../types';
import { findBook } from '../lib/books';
import { isDrillMode, modeBookStats, modeIcon, modeName, modeUnitStats, MODE_META } from '../lib/modes';
import { removeBook, useStore } from '../state/store';
import { Icon, RankBadge } from '../components/ui';
import ModeChooser from '../components/ModeChooser';

export default function BookPage({ route, nav, back }: PageProps) {
  const { state, update } = useStore();
  const book = findBook(state, route.unitId);
  const initialMode = isDrillMode(route.mode) ? (route.mode as SessionMode) : null;
  const [stage, setStage] = useState<'choose' | 'units'>(initialMode ? 'units' : 'choose');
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
  const doneUnits = book.units.filter((u) => state.lessons[u.id]?.done).length;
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

  const del = () => {
    if (!window.confirm(`确定删除书籍《${book.title}》吗？书里所有单元的学习进度也会一起清掉。`)) return;
    update((d) => removeBook(d, book.id));
    nav({ page: 'books' });
  };

  const enterUnits = (m: SessionMode) => {
    setMode(m);
    setStage('units');
    requestAnimationFrame(() => document.querySelector('.content')?.scrollTo({ top: 0 }));
  };

  const hero = (
    <section className="book-hero card">
      <div className="bk-cover lg">
        <span className="bk-cover-t">词句书库</span>
        <span className="bk-cover-n">{book.title.replace(/\s+/g, '').slice(0, 6) || '未命名'}</span>
      </div>
      <div className="bh-main">
        <div className="uh-tags">
          <span className="tag">书籍导入</span>
          <span className="tag level">自动拆解</span>
          <span className="tag ok">已学 {learned} / {total} 句</span>
        </div>
        <h1>{book.title}</h1>
        <p className="uh-sub">
          {stage === 'choose'
            ? '先选这一轮怎么闯：听写、默写、看英文写中文，还是看中文写英文。每种类型分开记进度。'
            : `正在闯「${modeName(mode || undefined)}」：每一课单独记这一种类型的进度，点一课就从还没练到的那一句接着来。`}
        </p>
        <div className="uh-meta">
          <span><Icon name="book" size={15} /> {book.units.length} 个单元</span>
          <span><Icon name="check" size={15} /> 共 {total} 句 · 已学 {learned} 句</span>
          <span><Icon name="target" size={15} /> 整书进度 {pct}%</span>
        </div>
        <div className="pb bh-pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
        <div className="bk-last">
          <Icon name="check" size={14} />
          {lastRec
            ? `上次练的是「${modeName(lastRec.mode)}」${lastUnit ? ` · ${lastUnit.title}` : ''}，到第 ${lastRec.sentenceIndex} / ${lastRec.sentenceTotal} 句（${new Date(lastRec.at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}）`
            : '这本书还没开始闯，先选一种类型吧。'}
        </div>
      </div>
      <div className="bh-actions">
        {stage === 'choose' && lastUnit && lastMode && (
          <button
            className="btn soft xl bh-go"
            onClick={() => nav({ page: 'learn', unitId: lastUnit.id, mode: lastMode, nonce: Date.now() })}
          >
            <span className="bh-go-main"><Icon name="play" size={19} /> 继续上次 · {modeName(lastMode)}</span>
            <small>{lastUnit.title.length > 14 ? lastUnit.title.slice(0, 14) + '…' : lastUnit.title} · 第 {lastRec!.sentenceIndex} 句</small>
          </button>
        )}
        <button className="btn ghost sm danger" onClick={del}><Icon name="trash" size={15} /> 删除这本书</button>
      </div>
    </section>
  );

  if (stage === 'choose') {
    return (
      <div className="page book-page">
        <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回</button>
        {hero}
        <section className="book-choose card">
          <div className="bc-head">
            <h2>选择闯关类型</h2>
            <p>先选一种类型，点「确定」后再看全部单元；每一种类型的进度分开记：默写练到第几课第几句、听写练到第几课第几句，互不混在一起。</p>
          </div>
          <ModeChooser
            value={picked}
            onChange={setPicked}
            onConfirm={() => {
              if (picked) enterUnits(picked);
            }}
            confirmLabel="确定 · 下一步选单元"
            hint={
              picked
                ? `已选：${modeName(picked)} · 点确定后列出 ${book.units.length} 课，按这一类型的进度来`
                : '先选一种闯关类型，再点确定'
            }
            stats={(m) => {
              const st = modeBookStats(state, book.units, m);
              if (!st.total) return '本书没有带中文的句子，可选听写·选英文 / 听音写英文 / 综合闯关';
              return st.done > 0
                ? `已练 ${st.done}/${st.total} 句 · 已通过 ${st.passedUnits}/${st.totalUnits} 课 · ${st.pct}%`
                : `${st.totalUnits} 课 · ${st.total} 句 · 还没开始`;
            }}
          />
        </section>
      </div>
    );
  }

  const m = mode || 'recall';
  const ms = modeBookStats(state, book.units, m);
  const mdef = MODE_META[m] || MODE_META.mix;

  return (
    <div className="page book-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回</button>
      {hero}

      <section className={`book-mode-bar card m-${m}`}>
        <div className="bmb-ico"><Icon name={modeIcon(m)} size={26} /></div>
        <div className="bmb-main">
          <div className="bmb-kicker">当前闯关类型</div>
          <h2>{mdef.label}</h2>
          <p>{mdef.desc}</p>
        </div>
        <div className="bmb-stat">
          <b>{ms.passedUnits} / {ms.totalUnits}</b>
          <span>已通过课数</span>
          <em>已练 {ms.done} / {ms.total} 句 · {ms.pct}%</em>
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
                      {here && <span className="tag">上次练到这里</span>}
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
    </div>
  );
}
