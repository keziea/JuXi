import { PageProps } from '../nav';
import { findBook } from '../lib/books';
import { removeBook, useStore } from '../state/store';
import { Icon, RankBadge } from '../components/ui';

export default function BookPage({ route, nav, back }: PageProps) {
  const { state, update } = useStore();
  const book = findBook(state, route.unitId);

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
  const nextUnit = book.units.find((u) => !state.lessons[u.id]?.done) || book.units[0];
  // v1.5.0：这本书上次学到哪一课、第几句
  const bp = state.lastPos && state.lastPos.bookId === book.id ? state.lastPos : undefined;
  const lastRec = bp || (state.records || []).find((r) => r.bookId === book.id);
  const lastUnit = lastRec ? book.units.find((u) => u.id === lastRec.unitId) : undefined;

  const del = () => {
    if (!window.confirm(`确定删除书籍《${book.title}》吗？书里所有单元的学习进度也会一起清掉。`)) return;
    update((d) => removeBook(d, book.id));
    nav({ page: 'books' });
  };

  return (
    <div className="page book-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回书库</button>

      <section className="book-hero card">
        <div className="bk-cover lg">
          <span className="bk-cover-t">句析书库</span>
          <span className="bk-cover-n">{book.title.replace(/\s+/g, '').slice(0, 6) || '未命名'}</span>
        </div>
        <div className="bh-main">
          <div className="uh-tags">
            <span className="tag">书籍导入</span>
            <span className="tag level">自动拆解</span>
            <span className="tag ok">已通关 {doneUnits} / {book.units.length} 单元</span>
          </div>
          <h1>{book.title}</h1>
          <p className="uh-sub">按原书单元逐个来：点开一个单元，自己选听写、中译英、英译中、综合闯关或混合挑战。长单元自动按每段 10 句分开练。</p>
          <div className="uh-meta">
            <span><Icon name="book" size={15} /> {book.units.length} 个单元</span>
            <span><Icon name="check" size={15} /> 共 {total} 句 · 已学 {learned} 句</span>
            <span><Icon name="target" size={15} /> 整书进度 {pct}%</span>
          </div>
          <div className="pb bh-pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
          <div className="bk-last">
            <Icon name="check" size={14} />
            {lastRec
              ? `上次学到${lastUnit ? `「${lastUnit.title}」` : ''}第 ${lastRec.sentenceIndex} / ${lastRec.sentenceTotal} 句（${new Date(lastRec.at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}）`
              : '这本书还没开始学，选一个单元开始吧。'}
          </div>
        </div>
        <div className="bh-actions">
          {lastUnit && bp && (
            <button className="btn soft xl bh-go" onClick={() => nav({ page: 'learn', unitId: lastUnit.id, mode: bp.mode as any, offset: bp.offset || 0, nonce: Date.now() })}>
              <span className="bh-go-main"><Icon name="play" size={19} /> 继续上次 · 第 {bp.sentenceIndex} 句</span>
              <small>{lastUnit.title.length > 14 ? lastUnit.title.slice(0, 14) + '…' : lastUnit.title}</small>
            </button>
          )}
          {nextUnit && (
            <button className="btn primary xl bh-go" onClick={() => nav({ page: 'unit', unitId: nextUnit.id })}>
              <span className="bh-go-main"><Icon name="play" size={19} /> 继续学</span>
              <small>下一单元：{nextUnit.title.length > 14 ? nextUnit.title.slice(0, 14) + '…' : nextUnit.title}</small>
            </button>
          )}
          <button className="btn ghost sm danger" onClick={del}><Icon name="trash" size={15} /> 删除这本书</button>
        </div>
      </section>

      <section className="book-units">
        <h2 className="sec-title">目录 · 按单元练 <span className="sec-hint">点一个单元 → 选择这个单元怎么练</span></h2>
        <div className="unit-list">
          {book.units.map((u, i) => {
            const n = u.sentences.length;
            const got = u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
            const up = n ? Math.round((got / n) * 100) : 0;
            const lp = state.lessons[u.id];
            const here = !!lastUnit && lastUnit.id === u.id && !!lastRec;
            return (
              <button className="book-unit card" key={u.id} onClick={() => nav({ page: 'unit', unitId: u.id })}>
                <span className="bu-idx">{String(i + 1).padStart(2, '0')}</span>
                <div className="bu-main">
                  <div className="bu-title">{u.title}{here && lastRec && <span className="tag warn">上次学到第 {lastRec.sentenceIndex} / {lastRec.sentenceTotal} 句</span>}</div>
                  <div className="bu-sub">{n} 句{u.sentences.some((s) => s.zh) ? ' · 含中文' : ' · 仅英文（听写 / 拼块 / 挖空）'}</div>
                  <div className="pub"><div className="pb"><div className="pb-fill" style={{ width: `${up}%` }} /></div><span>已学 {got}/{n}</span></div>
                </div>
                <div className="bu-side">
                  {lp?.done && <span className="tag ok">已通关</span>}
                  <RankBadge rank={lp?.best} size="sm" />
                  <Icon name="right" size={18} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}