import { useMemo, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { buildImportedUnit, parseCourse, parseBook, buildBook, buildBookFromChapters } from '../lib/importer';
import { BOOK_ACCEPT, BOOK_FORMAT_LABEL, extractBookFile } from '../lib/bookFile';
import { ocrPdfBook, OcrRunResult } from '../lib/ocrBook';
import { addBook, addImportedUnit, removeImportedUnit, useStore } from '../state/store';
import { Icon, PageHead } from '../components/ui';

type Tab = 'book' | 'single';

interface OcrProgress {
  page: number;
  total: number;
  done: number;
  etaMs: number;
  startedAt: number;
}

const fmtSec = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s} 秒` : `${Math.floor(s / 60)} 分 ${String(s % 60).padStart(2, '0')} 秒`;
};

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

  /* --------------------------- 扫描版 PDF · OCR --------------------------- */
  const [ocrFile, setOcrFile] = useState<File | null>(null);
  const [ocrPages, setOcrPages] = useState(0);
  const [ocrFrom, setOcrFrom] = useState(1);
  const [ocrTo, setOcrTo] = useState(1);
  const [ocrRun, setOcrRun] = useState<OcrProgress | null>(null);
  const [ocrResult, setOcrResult] = useState<{ file: File; res: OcrRunResult } | null>(null);
  const ocrCancel = useRef(false);

  const resetOcr = () => {
    ocrCancel.current = true;
    setOcrFile(null);
    setOcrPages(0);
    setOcrRun(null);
    setOcrResult(null);
  };

  const startOcr = async (f: File, from: number, to: number) => {
    ocrCancel.current = false;
    const startedAt = Date.now();
    setOcrResult(null);
    setBookErrors([]);
    setOcrRun({ page: from, total: Math.max(1, to - from + 1), done: 0, etaMs: 0, startedAt });
    try {
      const res = await ocrPdfBook(f, {
        from,
        to,
        isCancelled: () => ocrCancel.current,
        onProgress: (p) => {
          setOcrRun({ page: p.page, total: p.total, done: p.donePages, etaMs: p.etaMs, startedAt });
        }
      });
      setOcrRun(null);
      if (res.cancelled) {
        if (res.chapters.length) {
          setOcrResult({ file: f, res });
          setBookErrors(['已取消。已经识别过的页码都已缓存，再点“继续识别”只补剩下的页，不用重来。']);
        } else {
          setBookErrors(['已取消。已经识别过的页码都已缓存，下次重新点开始会接着走。']);
        }
        return;
      }
      if (!res.chapters.length) {
        setBookErrors([
          '没有从这份 PDF 里认出课文：请确认它是英文教材或读物的扫描版（课文带 “Lesson / Unit / Chapter / 第 N 课” 之类的标题），或先把页码范围缩小到课文所在页再试。'
        ]);
        return;
      }
      setOcrResult({ file: f, res });
    } catch (e: any) {
      setOcrRun(null);
      setBookErrors([String(e?.message || e || '文字识别失败，请重试')]);
    }
  };

  const onPickFile = async (f: File | null) => {
    if (!f) return;
    setFileName(f.name);
    setBookErrors([]);
    setFileNotes([]);
    setFileFormat('');
    setBookText('');
    resetOcr();
    setLoading(true);
    try {
      const res = await extractBookFile(f);
      setBookText(res.text);
      setBookName(res.title || f.name.replace(/\.[^.]+$/, ''));
      setFileFormat(res.format);
      setFileNotes(res.notes || []);
      if (!res.text.trim()) setBookErrors(['文件里没有提取到文字，请确认这是一本文字版电子书。']);
    } catch (e: any) {
      if (e?.code === 'OCR_NEEDED') {
        // 扫描版 PDF：自动进入离线 OCR 流程，默认整本识别（可从“页码范围”改成只识别课文部分）
        const pages = Math.max(1, Number(e.pages || 0) || 1);
        setBookName(f.name.replace(/\.[^.]+$/, ''));
        setOcrFile(f);
        setOcrPages(pages);
        setOcrFrom(1);
        setOcrTo(pages);
        setFileFormat('扫描版 PDF · 离线识别');
        void startOcr(f, 1, pages);
      } else {
        setBookErrors([String(e?.message || e || '文件解析失败，请换一个文件试试')]);
      }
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

  const doImportOcr = () => {
    if (!ocrResult) return;
    const title = bookName || ocrResult.file.name.replace(/\.[^.]+$/, '') || '我的书';
    const res = buildBookFromChapters(title, ocrResult.res.chapters);
    if (!res.book || !res.units.length) {
      setBookErrors(res.errors.length ? res.errors : ['没有解析到英文句子。']);
      return;
    }
    setBookErrors([]);
    update((d) => addBook(d, res.book!, res.units));
    nav({ page: 'book', unitId: res.book.id });
  };

  const clearBook = () => {
    resetOcr();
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
  const busy = loading || !!ocrRun;

  /** 预览列表（普通解析与 OCR 解析共用一套渲染） */
  const renderPreview = (title: string, chapters: { title: string; sentences: { en: string; zh: string; chunks?: { length: number }[] }[] }[]) => {
    const total = chapters.reduce((n, c) => n + c.sentences.length, 0);
    const withZhAll = chapters.reduce((n, c) => n + c.sentences.filter((s) => s.zh).length, 0);
    return (
      <div className="import-preview">
        <b>
          解析结果：《{title}》 · {chapters.length} 个单元 · {total} 句{withZhAll ? `（${withZhAll} 句带中文译文）` : '（仅英文）'}
        </b>
        {chapters.slice(0, 8).map((c, i) => {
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
                  {s.chunks && <span className="pv-chunks">{s.chunks.length} 块</span>}
                </div>
              ))}
              {c.sentences.length > 2 && <div className="pv-more">… 本单元还有 {c.sentences.length - 2} 句</div>}
            </div>
          );
        })}
        {chapters.length > 8 && <div className="pv-more">… 以及其余 {chapters.length - 8} 个单元</div>}
      </div>
    );
  };

  return (
    <div className="page">
      <PageHead
        title="导入书籍与课程"
        sub="选一本电子书（文字版或扫描版 PDF 都行），软件按原书的课 / 篇拆好单元、按句拆行并配好中文，再一个单元一个单元地练。"
      />

      <div className="imp-tabs">
        <div className="seg">
          <button className={`seg-btn ${tab === 'book' ? 'on' : ''}`} onClick={() => setTab('book')}>选择一本书导入</button>
          <button className={`seg-btn ${tab === 'single' ? 'on' : ''}`} onClick={() => setTab('single')}>粘贴单讲课程</button>
        </div>
      </div>

      {tab === 'book' && (
        <div className="imp-single">
          <div className="card import-form">
            {!ocrFile && (
              <div className="field">
                <div
                  className={`book-drop ${dragOn ? 'drag' : ''} ${busy ? 'busy' : ''}`}
                  onClick={() => { if (!busy) fileRef.current?.click(); }}
                  onDragOver={(e) => { e.preventDefault(); if (!busy) setDragOn(true); }}
                  onDragLeave={() => setDragOn(false)}
                  onDrop={onDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !busy) fileRef.current?.click(); }}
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
                  <div className="book-drop-ico"><Icon name={loading ? 'review' : 'library'} size={26} /></div>
                  <div className="book-drop-main">
                    <b>{loading ? `正在读取 ${fileName || '电子书'}…` : fileName ? `已选择：${fileName}` : '点这里选一本书，或把文件拖进来'}</b>
                    <span>{loading ? '正在识别格式与章节，请稍候…' : '文字版、扫描版 PDF 都能直接选，不用先转成 txt'}</span>
                    <small>{BOOK_FORMAT_LABEL}</small>
                  </div>
                  {!busy && <span className="btn soft sm book-drop-btn"><Icon name="plus" size={15} /> 浏览电脑</span>}
                </div>
                {(fileFormat || fileNotes.length > 0) && !loading && (
                  <div className="book-file-meta">
                    {fileFormat && <span className="tag ok">{fileFormat}</span>}
                    {fileNotes.map((n, i) => <span className="book-file-note" key={i}><Icon name="info" size={13} /> {n}</span>)}
                  </div>
                )}
              </div>
            )}

            {/* ---------------------- 扫描版 PDF：识别进度 / 结果 ---------------------- */}
            {ocrFile && (
              <div className="ocr-card">
                <div className="ocr-head">
                  <div className="ocr-ico"><Icon name="review" size={20} /></div>
                  <div className="ocr-title">
                    <b>{ocrFile.name}</b>
                    <span>
                      扫描版 PDF · 共 {ocrPages} 页 · 本机离线多核并行识别（英文正文 + 中文译文分开认，不用联网）
                    </span>
                  </div>
                </div>

                {ocrRun && (
                  <>
                    <div className="ocr-bar"><div className="ocr-bar-in" style={{ width: `${Math.min(100, (ocrRun.done / Math.max(1, ocrRun.total)) * 100)}%` }} /></div>
                    <div className="ocr-meta">
                      <span>
                        正在识别第 <b>{ocrRun.page}</b> 页 · 已完成 <b>{ocrRun.done}</b> / {ocrRun.total} 页
                      </span>
                      <span>
                        已用 {fmtSec(Date.now() - ocrRun.startedAt)}
                        {ocrRun.done > 0 && ` · 约剩 ${fmtSec(ocrRun.etaMs)}`}
                      </span>
                    </div>
                    <div className="ocr-foot">
                      <span className="set-note">按 CPU 核数多路并行（最多 6 路）：16 线程机器实测 16 页约 15 秒、整本约 4–6 分钟（旧版约 15 分钟）；识别过的页会走缓存跳过重复渲染，第二次导入同一本书几秒出结果。只想练前几课可以取消后把范围改小，已识别的页不会重跑。</span>
                      <button className="btn ghost sm danger" onClick={() => { ocrCancel.current = true; }}>
                        <Icon name="trash" size={14} /> 取消识别
                      </button>
                    </div>
                  </>
                )}

                {!ocrRun && (
                  <>
                    <div className="ocr-range">
                      <span className="set-label">页码范围</span>
                      <input className="txt" type="number" min={1} max={ocrPages} value={ocrFrom} onChange={(e) => setOcrFrom(Math.max(1, Math.min(ocrPages, Number(e.target.value) || 1)))} />
                      <span className="ocr-sep">至</span>
                      <input className="txt" type="number" min={1} max={ocrPages} value={ocrTo} onChange={(e) => setOcrTo(Math.max(1, Math.min(ocrPages, Number(e.target.value) || 1)))} />
                      <span className="ocr-sep">页（默认整本；只提取课文所在页会快很多）</span>
                      <button className="btn soft sm" disabled={!!ocrRun} onClick={() => startOcr(ocrFile, Math.min(ocrFrom, ocrTo), Math.max(ocrFrom, ocrTo))}>
                        <Icon name="review" size={15} /> 重新识别
                      </button>
                    </div>
                    {ocrResult && (
                      <div className="ocr-actions">
                        <label className="ocr-name">
                          <span className="set-label">书名</span>
                          <input className="txt" value={bookName} onChange={(e) => setBookName(e.target.value)} placeholder="例如：新概念英语第一册" />
                        </label>
                        <button className="btn primary" onClick={doImportOcr}>
                          <Icon name="plus" size={17} /> 导入书库
                        </button>
                        <button className="btn ghost" onClick={clearBook}>换一本书</button>
                      </div>
                    )}
                  </>
                )}

                {ocrResult && renderPreview(bookName || ocrResult.file.name.replace(/\.[^.]+$/, ''), ocrResult.res.chapters)}
              </div>
            )}

            {bookText.trim() && !ocrFile && !loading && (
              <>
                <label className="field">
                  <span>书名（可留空，自动取文件里的书名或文件名）</span>
                  <input className="txt" value={bookName} onChange={(e) => setBookName(e.target.value)} placeholder="例如：新概念英语第一册" />
                </label>
                <div className="field">
                  <span>提取出的文字（可检查或微调后导入）</span>
                  <textarea
                    className="txt area book-area"
                    value={bookText}
                    onChange={(e) => { setBookText(e.target.value); setBookErrors([]); }}
                    rows={10}
                    spellCheck={false}
                  />
                </div>
                <div className="import-foot">
                  <button className="btn ghost" onClick={clearBook}>换一本书</button>
                  <button className="btn primary" onClick={doImportBook}>
                    <Icon name="plus" size={17} /> 导入书库
                  </button>
                </div>
                {renderPreview(bookPreview.title, bookPreview.chapters)}
              </>
            )}

            {bookErrors.length > 0 && (
              <div className="import-errors">
                {bookErrors.slice(0, 3).map((e, i) => <div key={i}><Icon name="info" size={14} /> {e}</div>)}
              </div>
            )}

            {!ocrFile && !bookText.trim() && !loading && (
              <details className="help-fold">
                <summary>支持哪些格式、怎么拆单元？（点开看）</summary>
                <ul>
                  <li><b>文字版电子书</b>：TXT / MD / EPUB / DOCX / 文字版 PDF / HTML / FB2 / ODT / RTF；按书内目录或 <code>Lesson 1</code>、<code>Unit 2</code>、<code>第 1 课</code>、<code># 标题</code> 等章节行拆单元。</li>
                  <li><b>扫描版 PDF</b>：整页是图片、没有文字层的书（如新概念学生用书扫描件），软件内置离线 OCR 自动逐页识别，按 “Lesson N” 标题拆成课、按句拆行，并把「参考译文」按句配到英文上。</li>
                  <li><b>中英配对</b>：文字版英文在前中文在后（或逐行交替）自动配对，也支持 <code>英文 ||| 中文</code>；只有英文的书也能练听写、拼块、挖空。</li>
                  <li><b>每个单元自己选玩法</b>：导入后在「书库」点开书，一个单元一个单元地练；长单元按每段 10 句分开。</li>
                  <li><b>版权提醒</b>：导入的书籍请确保你有权用于个人学习，请勿传播或商用。</li>
                </ul>
              </details>
            )}
          </div>
        </div>
      )}

      {tab === 'single' && (
        <div className="imp-single">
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
                rows={10}
                spellCheck={false}
              />
            </label>
            <div className="import-foot">
              <button className="btn ghost" onClick={() => { setText(''); setName(''); setErrors([]); }}>清空</button>
              <button className="btn primary" onClick={doImport}><Icon name="plus" size={17} /> 导入并开始学习</button>
            </div>
            {errors.length > 0 && (
              <div className="import-errors">
                {errors.slice(0, 3).map((e, i) => <div key={i}><Icon name="info" size={14} /> {e}</div>)}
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
            <details className="help-fold">
              <summary>单讲导入格式（点开看）</summary>
              <ul>
                <li><b>一行一句</b>：<code>英文句子 ||| 中文翻译</code>（也支持制表符分隔或纯英文行）。</li>
                <li><b>可选标题</b>：第一行写 <code># 课程名</code>。</li>
                <li><b>手动拆块（可选）</b>：第三栏写 <code>[主语]The sun / [谓语]rises / [状语]in the east</code>，成分可选：主语、谓语、宾语、表语、定语、状语、补语、连词、引导词、独立。</li>
                <li><b>想整本书导入？</b>切回「选择一本书导入」，软件会自动按书里的课 / 篇拆单元。</li>
              </ul>
            </details>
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
