import { PageProps } from '../nav';
import { listBooks } from '../lib/books';
import { isDrillMode, modeName } from '../lib/modes';
import { removeBook, useStore } from '../state/store';
import { Icon, PageHead } from '../components/ui';

export default function BooksPage({ nav }: PageProps) {
  const { state, update } = useStore();
  const books = listBooks(state);
  const myBooks = books.filter((b) => !b.builtin);

  const del = (id: string, title: string) => {
    if (!window.confirm(`确定删除书籍《${title}》吗？书里所有单元的学习进度也会一起清掉。`)) return;
    update((d) => removeBook(d, id));
  };

  return (
    <div className="page">
      <PageHead
        title="书库"
        sub="点开一本书，先点「开始闯关」再选类型：听写（选英文 / 选中文）、默写、看英文写中文、看中文写英文；每种类型分开记进度（百分比 + 闯到第几单元第几句）。最前面四本是拾语自编的阶梯课程，后面是自己导入的书。"
        action={
          <button className="btn primary" onClick={() => nav({ page: 'import' })}>
            <Icon name="plus" size={17} /> 导入书籍
          </button>
        }
      />

      <div className="book-grid">
        {books.map((b) => {
          const sentences = b.units.reduce((n, u) => n + u.sentences.length, 0);
          const learned = b.units.reduce((n, u) => n + u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length, 0);
          const pct = sentences ? Math.round((learned / sentences) * 100) : 0;
          const lp =
            state.lastPos && (state.lastPos.bookId === b.id || b.units.some((u) => u.id === state.lastPos!.unitId))
              ? state.lastPos
              : undefined;
          const lastRec =
            lp || (state.records || []).find((r) => r.bookId === b.id || b.units.some((u) => u.id === r.unitId));
          const lastUnit = lastRec ? b.units.find((u) => u.id === lastRec.unitId) : undefined;
          return (
            <div className={`book-card card ${b.builtin ? 'builtin' : ''}`} key={b.id} data-book-id={b.id}>
              <button className="bk-cover" onClick={() => nav({ page: 'book', unitId: b.id })} aria-label={b.title}>
                <span className="bk-cover-t">{b.builtin ? '拾语自编' : '拾语书库'}</span>
                <span className="bk-cover-n">
                  {b.builtin
                    ? (b.title.match(/第[一二三四五六七八九十]+册/) || [b.title.replace(/\s+/g, '').slice(0, 4)])[0]
                    : b.title.replace(/\s+/g, '').slice(0, 6) || '未命名'}
                </span>
              </button>
              <div className="bk-main">
                <div className="bk-title-row">
                  <b className="bk-title">{b.title}</b>
                  {b.builtin && <span className="tag ok">{b.level} · 自编</span>}
                  <span className="tag">{b.units.length} 单元 · {sentences} 句</span>
                </div>
                {b.builtin && b.subtitle && <div className="bk-subtitle">{b.subtitle}</div>}
                <div className="bk-progress">
                  <div className="pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
                  <span>已学 {learned} / {sentences} 句 · {pct}%</span>
                </div>
                {lastRec && (
                  <div className="bk-last">
                    <Icon name="check" size={14} /> 上次练「{modeName(lastRec.mode)}」{lastUnit ? ` · ${lastUnit.title}` : ''} 第 {lastRec.sentenceIndex} / {lastRec.sentenceTotal} 句
                    <button
                      className="btn soft sm"
                      onClick={() =>
                        lastUnit &&
                        nav({
                          page: 'learn',
                          unitId: lastUnit.id,
                          mode: (lp?.mode || 'mix') as any,
                          ...(isDrillMode(lastRec.mode) ? {} : { offset: lp?.offset || 0 }),
                          nonce: Date.now()
                        })
                      }
                    >
                      <Icon name="play" size={14} /> 继续上次
                    </button>
                  </div>
                )}
                <div className="bk-actions">
                  <button className="btn primary sm" onClick={() => nav({ page: 'book', unitId: b.id })}>
                    打开书 · 开始闯关 <Icon name="right" size={15} />
                  </button>
                  {b.builtin ? (
                    <span className="tag">内置 · 不可删除</span>
                  ) : (
                    <button className="btn ghost sm danger" onClick={() => del(b.id, b.title)}>
                      <Icon name="trash" size={15} /> 删除
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {myBooks.length === 0 && (
        <div className="empty card small" style={{ marginTop: 18 }}>
          <p>还没有导入自己的书。电子书（TXT、EPUB、DOCX、PDF、MD、HTML）导进来后，会按原书的「Lesson / Unit / 章节 / 第 X 课」拆成一个个单元，和上面四册一样可以选类型闯关。</p>
          <div className="row gap">
            <button className="btn primary" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={17} /> 选择一本书导入</button>
          </div>
        </div>
      )}
    </div>
  );
}
