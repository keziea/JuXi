import { PageProps } from '../nav';
import { listBooks } from '../lib/books';
import { isDrillMode, modeName } from '../lib/modes';
import { removeBook, useStore } from '../state/store';
import { Icon, PageHead } from '../components/ui';

/** 科学书库支持的导入格式（与「导入书籍」页的 BOOK_ACCEPT 一致） */
const FORMATS: { ext: string; name: string; tip: string }[] = [
  { ext: 'TXT', name: '纯文本', tip: '最省事，一行一句最好；按「第 1 课 / Lesson 1」分章' },
  { ext: 'MD', name: 'Markdown', tip: '# 标题 自动当章节，段落自动拆句' },
  { ext: 'EPUB', name: '电子书', tip: '按原书目录拆章，带中文的句子能直接练' },
  { ext: 'DOCX', name: 'Word 文档', tip: '标题 1 / 标题 2 当章节' },
  { ext: 'PDF', name: 'PDF（含扫描版）', tip: '扫描版自动 OCR，按页与章节拆单元' },
  { ext: 'HTML', name: '网页', tip: 'h1–h3 当章节，正文拆句' },
  { ext: 'FB2 / ODT / RTF', name: '其他常见电子书', tip: '同样按章节拆单元' }
];

/**
 * v2.0.0：书库 = 纯「科学书库」，不再内置任何书。
 * 自编课程在「课程」页；这里只放用户自己导入的书：
 * 导入 → 分章拆句 → 可翻开阅读（点词看释义并朗读、点句读整句看中文）→ 也可「开始闯关」按类型练。
 */
export default function BooksPage({ nav }: PageProps) {
  const { state, update } = useStore();
  const books = listBooks(state);

  const del = (id: string, title: string) => {
    if (!window.confirm(`确定删除书籍《${title}》吗？书里所有单元的学习进度也会一起清掉。`)) return;
    update((d) => removeBook(d, id));
  };

  return (
    <div className="page books-page">
      <PageHead
        title="科学书库"
        sub="书由你自己导入：导进来以后先分章、再把每章拆成一句一句，读的时候点单词看释义、点句子听发音看中文；想练了，点「开始闯关」按类型练。书库不内置书——内置的阶梯课在「课程」页。"
        action={
          <button className="btn primary" onClick={() => nav({ page: 'import' })}>
            <Icon name="plus" size={17} /> 导入书籍
          </button>
        }
      />

      <section className="sci-guide card" data-testid="sci-guide">
        <div className="sg-head">
          <div>
            <h2>可以导入哪些书？</h2>
            <p>只要是文字版电子书都行。最推荐带中文翻译的教材（如新概念、自编讲义）：有中文的句子能直接练默写、看中写英；没有中文的英文原版书也能导入，用来翻开阅读、点词查释义。</p>
          </div>
          <div className="sg-badge"><b>{books.length}</b><span>本已导入</span></div>
        </div>
        <div className="sg-formats">
          {FORMATS.map((f) => (
            <div className="sg-format" key={f.ext}>
              <b>{f.ext}</b>
              <span>{f.name}</span>
              <em>{f.tip}</em>
            </div>
          ))}
        </div>
        <div className="sg-steps">
          <div><i>1</i><b>选书导入</b><span>拖进文件或点「导入书籍」，大书分批读、不卡界面</span></div>
          <div><i>2</i><b>自动分章拆句</b><span>按「第 X 课 / Lesson / 单元」分章，再拆成完整句子</span></div>
          <div><i>3</i><b>翻开就读</b><span>点单词看中文释义并朗读，点句子读整句、看中文翻译</span></div>
          <div><i>4</i><b>开始闯关</b><span>选听写 / 默写 / 看英写中 / 看中写英，每种类型分开记进度</span></div>
        </div>
      </section>

      {books.length === 0 ? (
        <div className="empty card small books-empty" data-testid="books-empty">
          <h3>还没有导入自己的书</h3>
          <p>点下面的按钮选一本电子书（TXT / MD / EPUB / DOCX / PDF / HTML / FB2 / ODT / RTF），导进来就能翻开阅读、点词看释义、点句听发音；有中文的句子还能直接开始闯关。想从零开始学，先去「课程」页上一阶课。</p>
          <div className="row gap">
            <button className="btn primary xl" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={18} /> 选择一本书导入</button>
            <button className="btn soft xl" onClick={() => nav({ page: 'courses' })}><Icon name="book" size={18} /> 去课程页</button>
          </div>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((b) => {
            const sentences = b.units.reduce((n, u) => n + u.sentences.length, 0);
            const learned = b.units.reduce((n, u) => n + u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length, 0);
            const pct = sentences ? Math.round((learned / sentences) * 100) : 0;
            const withZh = b.units.reduce((n, u) => n + u.sentences.filter((s) => !!(s.zh && s.zh.trim())).length, 0);
            const lp =
              state.lastPos && (state.lastPos.bookId === b.id || b.units.some((u) => u.id === state.lastPos!.unitId))
                ? state.lastPos
                : undefined;
            const lastRec =
              lp || (state.records || []).find((r) => r.bookId === b.id || b.units.some((u) => u.id === r.unitId));
            const lastUnit = lastRec ? b.units.find((u) => u.id === lastRec.unitId) : undefined;
            return (
              <div className="book-card card" key={b.id} data-book-id={b.id}>
                <button className="bk-cover" onClick={() => nav({ page: 'book', unitId: b.id })} aria-label={b.title}>
                  <span className="bk-cover-t">我的书库</span>
                  <span className="bk-cover-n">{b.title.replace(/\s+/g, '').slice(0, 6) || '未命名'}</span>
                </button>
                <div className="bk-main">
                  <div className="bk-title-row">
                    <b className="bk-title">{b.title}</b>
                    <span className="tag">{b.units.length} 单元 · {sentences} 句</span>
                    {withZh > 0 && <span className="tag ok">带中文 {withZh} 句</span>}
                  </div>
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
                    <button className="btn primary sm" onClick={() => nav({ page: 'read', unitId: b.id })}>
                      <Icon name="book" size={15} /> 翻开阅读
                    </button>
                    <button className="btn soft sm" onClick={() => nav({ page: 'book', unitId: b.id })}>
                      开始闯关 <Icon name="right" size={15} />
                    </button>
                    <button className="btn ghost sm danger" onClick={() => del(b.id, b.title)}>
                      <Icon name="trash" size={15} /> 删除
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
