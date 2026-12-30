import { useMemo, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { buildImportedUnit, parseCourse, parseBook, buildBook } from '../lib/importer';
import { BOOK_ACCEPT, BOOK_FORMAT_LABEL, extractBookFile } from '../lib/bookFile';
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
  const [fileFormat, setFileFormat] = useState('');
  const [fileNotes, setFileNotes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragOn, setDragOn] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const bookPreview = useMemo(() => parseBook(bookText, bookName || '我的书'), [bookText, bookName]);

  const onPickFile = async (f: File | null) => {
    if (!f) return;
    setFileName(f.name);
    setBookErrors([]);
    setFileNotes([]);
    setFileFormat('');
    setLoading(true);
    try {
      const res = await extractBookFile(f);
      setBookText(res.text);
      setBookName(res.title || f.name.replace(/\.[^.]+$/, ''));
      setFileFormat(res.format);
      setFileNotes(res.notes || []);
      if (!res.text.trim()) setBookErrors(['文件里没有提取到文字，请确认这是一本文字版电子书。']);
    } catch (e: any) {
      setBookText('');
      setBookErrors([String(e?.message || e || '文件解析失败，请换一个文件试试')]);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOn(false);
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) onPickFile(f);
  };

  const doImportBook = () => {
    if (loading) return;
    if (!bookText.trim()) {
      setBookErrors(['请先选择一本电子书文件，或把文字粘贴到下面。']);
      return;
    }
    const res = buildBook(bookText, bookName || fileName.replace(/\.[^.]+$/, '') || '我的书');
    if (!res.book || !res.units.length) {
      setBookErrors(res.errors.length ? res.errors : ['没有解析到英文句子，请检查文本内容。']);
      return;
    }
    setBookErrors([]);
    update((d) => addBook(d, res.book!, res.units));
    nav({ page: 'book', unitId: res.book.id });
  };

  const clearBook = () => {
    setBookText('');
    setBookName('');
    setFileName('');
    setFileFormat('');
    setFileNotes([]);
    setBookErrors([]);
    if (fileRef.current) fileRef.current.value = '';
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
        sub="从电脑里选一本电子书，软件按原书的课 / 单元 / 章节拆好，再一个单元一个单元地练。"
      />

      <div className="imp-tabs">
        <div className="seg">
          <button className={`seg-btn ${tab === 'book' ? 'on' : ''}`} onClick={() => setTab('book')}>选择一本书导入</button>
          <button className={`seg-btn ${tab === 'single' ? 'on' : ''}`} onClick={() => setTab('single')}>粘贴单讲课程</button>
        </div>
      </div>

      {tab === 'book' && (
        <div className="import-layout">
          <div className="card import-form">
            <div className="field">
              <span>选择电子书文件</span>
              <div
                className={`book-drop ${dragOn ? 'drag' : ''} ${loading ? 'busy' : ''}`}
                onClick={() => { if (!loading) fileRef.current?.click(); }}
                onDragOver={(e) => { e.preventDefault(); if (!loading) setDragOn(true); }}
                onDragLeave={() => setDragOn(false)}
                onDrop={onDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !loading) fileRef.current?.click(); }}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept={BOOK_ACCEPT}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files && e.target.files[0] ? e.target.files[0] : null;
                    e.target.value = '';
                    onPickFile(f);
                  }}
                />
                <div className="book-drop-ico"><Icon name={loading ? 'review' : 'library'} size={28} /></div>
                <div className="book-drop-main">
                  <b>{loading ? `正在解析 ${fileName || '电子书'}…` : fileName ? `已选择：${fileName}` : '点这里选择一本书，或把文件拖进来'}</b>
                  <span>{loading ? '正在按书名和章节提取文字，请稍候…' : '不用先转成 txt，常见电子书格式都可以直接选'}</span>
                  <small>{BOOK_FORMAT_LABEL}</small>
                </div>
                {!loading && <span className="btn soft sm book-drop-btn"><Icon name="plus" size={15} /> 浏览电脑</span>}
              </div>
              {(fileFormat || fileNotes.length > 0) && !loading && (
                <div className="book-file-meta">
                  {fileFormat && <span className="tag ok">已解析 · {fileFormat}</span>}
                  {fileNotes.map((n, i) => <span className="book-file-note" key={i}><Icon name="info" size={13} /> {n}</span>)}
                </div>
              )}
            </div>

            <label className="field">
              <span>书名（可留空，自动取文件里的书名或文件名）</span>
              <input className="txt" value={bookName} onChange={(e) => setBookName(e.target.value)} placeholder="例如：新概念英语第一册" />
            </label>

            <div className="field">
              <span>{fileName ? '提取出的文字（可检查或微调后导入）' : '或者直接粘贴书籍文字（可选）'}</span>
              <textarea
                className="txt area book-area"
                value={bookText}
                onChange={(e) => { setBookText(e.target.value); setBookErrors([]); }}
                placeholder={'也可以直接粘贴课文：\nLesson 1 A new morning\nGood morning, Tom. How are you today?   ← 每行一句英文\n好的，早上好，汤姆。你今天好吗？        ← 下一段中文按顺序配对\n\n或是「英文 ||| 中文」；只有英文的书也能练听写、拼块、挖空。'}
                rows={12}
                spellCheck={false}
              />
            </div>
            <div className="import-foot">
              <button className="btn ghost" onClick={clearBook} disabled={loading}>清空</button>
              <button className="btn primary" onClick={doImportBook} disabled={loading || !bookText.trim()}>
                <Icon name="plus" size={17} /> 导入书库
              </button>
            </div>
            {bookErrors.length > 0 && (
              <div className="import-errors">
                {bookErrors.slice(0, 5).map((e, i) => <div key={i}><Icon name="info" size={14} /> {e}</div>)}
              </div>
            )}
            {bookText.trim() && !loading && (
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
            <h3><Icon name="info" size={18} /> 书籍怎么导、怎么分单元</h3>
            <ul>
              <li><b>直接选书</b>：点上面的选择框或把书拖进来。支持 <code>TXT</code>、<code>MD</code>、<code>EPUB</code>、<code>DOCX</code>、<code>PDF</code>（文字版）、<code>HTML</code>、<code>FB2</code>、<code>ODT</code>、<code>RTF</code>；不用先转成 txt。</li>
              <li><b>按原书结构拆</b>：EPUB 按书内目录（spine / 章节文件）拆；DOCX / PDF / HTML 识别标题样式与 <code>Lesson 1</code>、<code>Unit 2</code>、<code>Chapter 3</code>、<code>第 1 课 / 第 2 单元 / 第三章</code>、<code># 标题</code> 等章节行，遇到就开一个新单元。</li>
              <li><b>扫描版 PDF</b>：只有图片、没有文字层的 PDF 无法直接抽字，会提示你先转成可复制文字的 PDF 或 EPUB；MOBI / AZW3 也请先转成 EPUB。</li>
              <li><b>中英自动配对</b>：英文段落在前、中文段落在后（或逐行交替）都可以，程序按句子顺序一一配对；<code>英文 ||| 中文</code> 也能识别。</li>
              <li><b>只有英文的书</b>：照样能练——综合闯关、听写训练、混合挑战、拼块、挖空；需要中文的「中译英 / 英译中」会自动换成听写或跳过。</li>
              <li><b>每个单元自己选玩法</b>：导入后在「书库」里点开书，一个单元一个单元地练；长单元按每段 10 句分开。</li>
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
              <li><b>想整本书导入？</b>切回上面的「选择一本书导入」，软件会自动按书里的课 / 单元 / 章节拆章。</li>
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
