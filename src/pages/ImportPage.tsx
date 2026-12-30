import { useMemo, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { buildImportedUnit, parseCourse, IMPORT_SAMPLE, parseBook, buildBook, BOOK_SAMPLE } from '../lib/importer';
import { addBook, addImportedUnit, removeImportedUnit, useStore } from '../state/store';
import { Icon, PageHead } from '../components/ui';

type Tab = 'book' | 'single';

export default function ImportPage({ nav }: PageProps) {
  const { state, update } = useStore();
  const [tab, setTab] = useState<Tab>('book');

  /* ------------------------------ 书籍导入 ------------------------------ */
  const [bookName, setBookName] = useState('');
  const [bookText, setBookText] = useState('');
  const [bookErrors, setBookErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const bookPreview = useMemo(() => parseBook(bookText, bookName || '我的书'), [bookText, bookName]);

  const onPickFile = (f: File | null) => {
    if (!f) return;
    setFileName(f.name);
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '').replace(/^\uFEFF/, '');
      setBookText(txt);
      if (!bookName) setBookName(f.name.replace(/\.[^.]+$/, ''));
      setBookErrors([]);
    };
    reader.readAsText(f, 'utf-8');
  };

  const doImportBook = () => {
    const res = buildBook(bookText, bookName || fileName.replace(/\.[^.]+$/, '') || '我的书');
    if (!res.book || !res.units.length) {
      setBookErrors(res.errors.length ? res.errors : ['没有解析到英文句子，请检查文本内容。']);
      return;
    }
    setBookErrors([]);
    update((d) => addBook(d, res.book!, res.units));
    nav({ page: 'book', unitId: res.book.id });
  };

  /* ------------------------------ 单讲导入 ------------------------------ */
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const preview = useMemo(() => parseCourse(text, name || '我的导入课程'), [text, name]);

  const doImport = () => {
    const res = buildImportedUnit(text, name);
    if (!res.unit) {
      setErrors(res.errors.length ? res.errors : ['没有解析到英文句子，请检查格式：每行一句「英文 ||| 中文」。']);
      return;
    }
    setErrors([]);
    update((d) => addImportedUnit(d, res.unit!));
    nav({ page: 'unit', unitId: res.unit.id });
  };

  const remove = (id: string, title: string) => {
    if (!window.confirm(`确定删除导入课程《${title}》吗？该课程的学习进度也会一起清掉。`)) return;
    update((d) => removeImportedUnit(d, id));
  };

  const singleUnits = state.imported.filter((u) => !u.bookId);

  return (
    <div className="page">
      <PageHead
        title="导入书籍与课程"
        sub="整本书导进来按单元练，或者只导入一讲课程。支持 .txt / .md 文件和直接粘贴，自动识别中英对照。"
      />

      <div className="imp-tabs">
        <div className="seg">
          <button className={`seg-btn ${tab === 'book' ? 'on' : ''}`} onClick={() => setTab('book')}>导入整本书（按单元分章）</button>
          <button className={`seg-btn ${tab === 'single' ? 'on' : ''}`} onClick={() => setTab('single')}>导入单讲课程</button>
        </div>
      </div>

      {tab === 'book' && (
        <div className="import-layout">
          <div className="card import-form">
            <label className="field">
              <span>书名（可留空，自动取文件第一行 # 标题或文件名）</span>
              <input className="txt" value={bookName} onChange={(e) => setBookName(e.target.value)} placeholder="例如：新概念英语第一册" />
            </label>
            <div className="field">
              <span>选择电子书文件（.txt / .md，UTF-8 编码）</span>
              <div className="file-row">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,.md,.text,.markdown,text/plain"
                  style={{ display: 'none' }}
                  onChange={(e) => onPickFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
                />
                <button className="btn soft" onClick={() => fileRef.current?.click()}>
                  <Icon name="library" size={16} /> 选择文件
                </button>
                <span className="file-name">{fileName || '未选择文件（也可以直接把书的内容粘贴到下面）'}</span>
              </div>
            </div>
            <label className="field">
              <span>书籍内容</span>
              <textarea
                className="txt area book-area"
                value={bookText}
                onChange={(e) => { setBookText(e.target.value); setBookErrors([]); }}
                placeholder={'支持这几种写法，混着写也行：\nLesson 1 A new morning\nGood morning, Tom. How are you today?   ← 每行一句英文\n好的，早上好，汤姆。你今天好吗？        ← 下一段中文按顺序配对\n\n或是「英文 ||| 中文」；只有英文的书也能练听写、拼块、挖空。'}
                rows={14}
                spellCheck={false}
              />
            </label>
            <div className="import-foot">
              <button className="btn soft" onClick={() => { setBookText(BOOK_SAMPLE); setBookName('我的第一本英语读本'); setBookErrors([]); }}>
                <Icon name="magic" size={16} /> 填入示例书
              </button>
              <button className="btn ghost" onClick={() => { setBookText(''); setBookName(''); setFileName(''); setBookErrors([]); }}>清空</button>
              <button className="btn primary" onClick={doImportBook}><Icon name="plus" size={17} /> 导入书库</button>
            </div>
            {bookErrors.length > 0 && (
              <div className="import-errors">
                {bookErrors.slice(0, 5).map((e, i) => <div key={i}><Icon name="info" size={14} /> {e}</div>)}
              </div>
            )}
            {bookText.trim() && (
              <div className="import-preview">
                <b>
                  解析预览：《{bookPreview.title}》 · {bookPreview.chapters.length} 个单元 ·{' '}
                  {bookPreview.chapters.reduce((n, c) => n + c.sentences.length, 0)} 句
                </b>
                {bookPreview.chapters.slice(0, 8).map((c, i) => {
                  const withZh = c.sentences.filter((s) => s.zh).length;
                  return (
                    <div className="pv-chapter" key={i}>
                      <div className="pv-ch-title">
                        <span className="pv-ch-no">{String(i + 1).padStart(2, '0')}</span>
                        <b>{c.title}</b>
                        <span className="pv-ch-meta">{c.sentences.length} 句{withZh ? ` · ${withZh} 句有中文` : ' · 仅英文'}</span>
                      </div>
                      {c.sentences.slice(0, 2).map((s, k) => (
                        <div className="pv-row" key={k}>
                          <span className="pv-en">{s.en}</span>
                          <span className="pv-zh">{s.zh || '（无中文）'}</span>
                          <span className="pv-chunks">{s.chunks.length} 块</span>
                        </div>
                      ))}
                      {c.sentences.length > 2 && <div className="pv-more">… 本单元还有 {c.sentences.length - 2} 句</div>}
                    </div>
                  );
                })}
                {bookPreview.chapters.length > 8 && <div className="pv-more">… 以及其余 {bookPreview.chapters.length - 8} 个单元</div>}
              </div>
            )}
          </div>

          <div className="card import-help">
            <h3><Icon name="info" size={18} /> 书籍怎么分单元</h3>
            <ul>
              <li><b>自动识别章节标题</b>：<code>Lesson 1</code>、<code>Unit 2</code>、<code>Chapter 3</code>、<code>第 1 课 / 第 2 单元 / 第三章</code>、Markdown 的 <code># 标题</code>、短的全大写标题行、<code>1. 标题</code> 这类短编号行，遇到就自动开一个新单元。</li>
              <li><b>中英自动配对</b>：英文段落在前、中文段落在后（或逐行交替）都可以，程序按句子顺序一一配对；<code>英文 ||| 中文</code> 也能识别。</li>
              <li><b>只有英文的书</b>：照样能练——综合闯关、听写训练、混合挑战、拼块、挖空；需要中文的「中译英 / 英译中」会自动换成听写或跳过。</li>
              <li><b>每个单元自己选玩法</b>：导入后在「书库」里点开书，一个单元一个单元地练；长单元按每段 10 句分开。</li>
              <li><b>编码</b>：文件请用 UTF-8 保存（Windows 记事本「另存为」里编码选 UTF-8）；GBK 文件可先另存为 UTF-8 再导入。</li>
              <li><b>版权提醒</b>：导入的书籍请确保你有权用于个人学习，请勿传播或商用。</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'single' && (
        <div className="import-layout">
          <div className="card import-form">
            <label className="field">
              <span>课程名称</span>
              <input className="txt" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：新概念二 · 第 1 课" />
            </label>
            <label className="field">
              <span>课程内容（每行一句）</span>
              <textarea
                className="txt area"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={'How are you doing today? ||| 你今天过得怎么样？\nI am fine, thank you. ||| 我很好，谢谢。\n…也可以只写英文行，或用制表符分隔英文与中文'}
                rows={12}
                spellCheck={false}
              />
            </label>
            <div className="import-foot">
              <button className="btn soft" onClick={() => setText(IMPORT_SAMPLE)}><Icon name="magic" size={16} /> 填入示例</button>
              <button className="btn ghost" onClick={() => { setText(''); setName(''); setErrors([]); }}>清空</button>
              <button className="btn primary" onClick={doImport}><Icon name="plus" size={17} /> 导入并开始学习</button>
            </div>
            {errors.length > 0 && (
              <div className="import-errors">
                {errors.slice(0, 5).map((e, i) => <div key={i}><Icon name="info" size={14} /> {e}</div>)}
              </div>
            )}
            {text.trim() && (
              <div className="import-preview">
                <b>解析预览：{preview.sentences.length} 句</b>
                {preview.sentences.slice(0, 4).map((s, i) => (
                  <div className="pv-row" key={i}>
                    <span className="pv-en">{s.en}</span>
                    <span className="pv-zh">{s.zh || '（无中文）'}</span>
                    <span className="pv-chunks">{s.chunks.length} 块</span>
                  </div>
                ))}
                {preview.sentences.length > 4 && <div className="pv-more">… 以及其余 {preview.sentences.length - 4} 句</div>}
              </div>
            )}
          </div>

          <div className="card import-help">
            <h3><Icon name="info" size={18} /> 单讲导入格式</h3>
            <ul>
              <li><b>一行一句</b>：<code>英文句子 ||| 中文翻译</code>（竖线三个；也支持制表符、纯英文行）。</li>
              <li><b>可选标题</b>：第一行写 <code># 课程名</code>。</li>
              <li><b>手动拆块（可选）</b>：第三栏写 <code>[主语]The sun / [谓语]rises / [状语]in the east</code>，成分可选：主语、谓语、宾语、表语、定语、状语、补语、连词、引导词、独立。</li>
              <li><b>自动拆解</b>：不写第三栏时，程序按连词、介词、助动词自动断块，仅作拼块与断句参考，不代表严格语法标注。</li>
              <li><b>想整本书导入？</b>切回上面的「导入整本书」，会自动按课 / 单元分章。</li>
              <li><b>版权提醒</b>：导入《新概念英语》等教材内容仅供个人学习使用，请勿传播或商用。</li>
            </ul>
          </div>
        </div>
      )}

      {singleUnits.length > 0 && (
        <section className="imported-list">
          <h2 className="sec-title">已导入的单讲课程</h2>
          {singleUnits.map((u) => (
            <div className="imported-row card" key={u.id}>
              <div className="ir-main">
                <b>{u.title}</b>
                <span>{u.sentences.length} 句 · {u.subtitle}</span>
              </div>
              <button className="btn soft sm" onClick={() => nav({ page: 'unit', unitId: u.id })}>打开</button>
              <button className="btn ghost sm danger" onClick={() => remove(u.id, u.title)}><Icon name="trash" size={15} /> 删除</button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}