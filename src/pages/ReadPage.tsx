import { useEffect, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { findBook } from '../lib/books';
import { useSay } from '../lib/useSay';
import { useStore } from '../state/store';
import { Icon } from '../components/ui';
import WordPopover from '../components/WordPopover';

/**
 * v2.0.0：翻开阅读（书库里任意一本自己导入的书）。
 *  - 点任意一个单词 → 弹出释义（中文 + 英文）并朗读，可收藏到生词本；
 *  - 点句子右边的喇叭 → 读出整句，同时显示这句的中文翻译；
 *  - 「朗读本课」把整课一句一句读下去；「显示全部中文」一次全展开。
 */
export default function ReadPage({ route, nav, back }: PageProps) {
  const { state } = useStore();
  const say = useSay();
  const book = findBook(state, route.unitId);
  const [ui, setUi] = useState(0);
  const [pop, setPop] = useState<{ word: string; x: number; y: number } | null>(null);
  const [showZh, setShowZh] = useState<Record<string, boolean>>({});
  const [allZh, setAllZh] = useState(false);
  const [readingAll, setReadingAll] = useState(false);
  const timers = useRef<number[]>([]);

  const units = book?.units || [];
  const unit = units[Math.min(ui, Math.max(0, units.length - 1))];

  useEffect(() => {
    setUi(0);
    setShowZh({});
    setAllZh(false);
  }, [route.unitId]);

  const stopAll = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setReadingAll(false);
  };
  useEffect(() => () => stopAll(), []);

  if (!book || !unit) {
    return (
      <div className="page">
        <div className="empty card">
          <h3>没有找到这本书</h3>
          <p>可能已经删掉了，回书库重新选一本。</p>
          <div className="row gap">
            <button className="btn primary" onClick={() => nav({ page: 'books' })}>去书库</button>
            <button className="btn soft" onClick={back}>返回</button>
          </div>
        </div>
      </div>
    );
  }

  const sentences = unit.sentences || [];

  const clickWord = (raw: string, ev: React.MouseEvent) => {
    const w = raw.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
    if (!w) return;
    ev.stopPropagation();
    const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    setPop({ word: w, x: r.left + r.width / 2, y: r.bottom + 8 });
  };

  const speakSentence = (sid: string, en: string) => {
    say(en);
    setShowZh((m) => ({ ...m, [sid]: !m[sid] }));
  };

  const readAll = () => {
    if (readingAll) {
      stopAll();
      return;
    }
    stopAll();
    setReadingAll(true);
    const rate = state.settings.rate || 1;
    let acc = 0;
    sentences.forEach((s) => {
      const delay = acc;
      timers.current.push(window.setTimeout(() => say(s.en), delay));
      acc += Math.max(1800, Math.round((s.en.length / (2.6 * rate)) * 1000) + 700);
    });
    timers.current.push(window.setTimeout(() => setReadingAll(false), acc + 200));
  };

  const goto = (i: number) => {
    stopAll();
    setUi(Math.max(0, Math.min(units.length - 1, i)));
    setShowZh({});
    requestAnimationFrame(() => document.querySelector('.content')?.scrollTo({ top: 0 }));
  };

  return (
    <div className="page read-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回书页</button>

      <section className="read-head card">
        <div className="rd-book">
          <span className="tag">翻开阅读</span>
          <h1>{book.title}</h1>
          <p>{unit.title}{unit.subtitle ? ` · ${unit.subtitle}` : ''} <em>第 {Math.min(ui, units.length - 1) + 1} / {units.length} 章 · {sentences.length} 句</em></p>
        </div>
        <div className="rd-tools">
          <button className="btn soft sm" onClick={() => goto(ui - 1)} disabled={ui <= 0}>
            <Icon name="left" size={15} /> 上一章
          </button>
          <button className="btn soft sm" onClick={() => goto(ui + 1)} disabled={ui >= units.length - 1}>
            下一章 <Icon name="right" size={15} />
          </button>
        </div>
      </section>

      <section className="read-paper card">
        <div className="rp-bar">
          <h2>{unit.title}</h2>
          <div className="rp-actions">
            <button className={`btn sm ${readingAll ? 'primary' : 'soft'}`} onClick={readAll} data-testid="read-all">
              <Icon name={readingAll ? 'pause' : 'volume'} size={16} /> {readingAll ? '停止朗读' : '朗读本课'}
            </button>
            <button className={`btn sm ${allZh ? 'primary' : 'soft'}`} onClick={() => setAllZh((v) => !v)} data-testid="read-toggle-zh">
              <Icon name="word" size={16} /> {allZh ? '收起中文' : '显示全部中文'}
            </button>
          </div>
        </div>
        <div className="rp-hint">点单词看释义并朗读 · 点句子右侧的喇叭读整句、看中文</div>

        {sentences.length === 0 ? (
          <div className="empty small"><p>这一章没有可读的句子。</p></div>
        ) : (
          <div className="rp-lines">
            {sentences.map((s, i) => {
              const show = allZh || !!showZh[s.id];
              return (
                <div className={`rp-line ${show ? 'show-zh' : ''}`} key={s.id} data-sid={s.id}>
                  <div className="rpl-main">
                    <span className="rpl-idx">{i + 1}</span>
                    <p className="rpl-en">
                      {s.en.split(/(\s+)/).map((tok, k) =>
                        /^\s+$/.test(tok) ? (
                          <span key={k}> </span>
                        ) : (
                          <button className="rpl-word" key={k} onClick={(e) => clickWord(tok, e)}>
                            {tok}
                          </button>
                        )
                      )}
                    </p>
                    <button
                      className="rpl-say"
                      onClick={() => speakSentence(s.id, s.en)}
                      title="读这一句并看中文"
                      aria-label="朗读这一句"
                      data-testid={`read-say-${i}`}
                    >
                      <Icon name="volume" size={17} />
                    </button>
                  </div>
                  {show && (
                    <div className="rpl-zh" data-testid={`read-zh-${i}`}>
                      {s.zh ? s.zh : <span className="rpl-nozh">这一句没有中文翻译；可以点上面的单词逐个看释义。</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {pop && <WordPopover word={pop.word} x={pop.x} y={pop.y} onClose={() => setPop(null)} />}
    </div>
  );
}
