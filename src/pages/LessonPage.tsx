import { useMemo, useState } from 'react';
import { PageProps } from '../nav';
import { SessionMode, Unit } from '../types';
import { STAGES } from '../data/curriculum';
import { modeUnitStats } from '../lib/modes';
import { useSay } from '../lib/useSay';
import { sfxDone, sfxTap } from '../lib/sfx';
import { useStore } from '../state/store';
import { Icon, IconName } from '../components/ui';
import VocabDrill from '../components/VocabDrill';
import { VOCAB_WORDS } from '../data/vocab';

const VOCAB_ZH_MAP = new Map(VOCAB_WORDS.map((w) => [w.word.toLowerCase(), w.zh]));

/** 本课页平铺直显的 6 种句子练法：名字不重复、不误导，点一下直接开练 */
const LESSON_MODES: { mode: SessionMode; title: string; desc: string; icon: IconName }[] = [
  { mode: 'copy', title: '跟打抄写', desc: '英文原句居中放，照着一句句敲，边敲边读熟句感', icon: 'pen' },
  { mode: 'recall', title: '默写英文', desc: '看中文写英文；写错带你抄对，隔 3 题再考一次', icon: 'pen' },
  { mode: 'dictation', title: '听音默写', desc: '只听发音不看选项，把听到的完整英文敲出来', icon: 'headphone' },
  { mode: 'listen-en', title: '听音选句', desc: '听发音，从 4 个英文句子里选一句（不用打字）', icon: 'volume' },
  { mode: 'en2zh', title: '看英文写中文', desc: '读懂中间的英文句子，写出中文意思（大意对即可）', icon: 'translate' },
  { mode: 'mix', title: '综合闯关', desc: '猜成分、拼语块、挖空、默写轮着练，把句法学透', icon: 'target' }
];

export default function LessonPage({ route, nav, back }: PageProps) {
  const { state, update } = useStore();
  const say = useSay();
  const unit: Unit | undefined = useMemo(
    () => STAGES.flatMap((s) => s.book.units).find((u) => u.id === route.unitId),
    [route.unitId]
  );
  const allUnits = useMemo(() => STAGES.flatMap((s) => s.book.units), []);
  const idx = unit ? allUnits.findIndex((u) => u.id === unit.id) : -1;
  const next = idx >= 0 ? allUnits[idx + 1] : undefined;
  const stage = unit ? STAGES.find((s) => s.book.units.some((u) => u.id === unit.id)) : undefined;

  const [showVocab, setShowVocab] = useState(false);
  const [hideVocabZh, setHideVocabZh] = useState(false);
  const [showSentences, setShowSentences] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  if (!unit) {
    return (
      <div className="page">
        <div className="empty card">
          <h3>没有找到这一课</h3>
          <p>这门课可能已经换了版本，回课程页重新选一课。</p>
          <div className="row gap">
            <button className="btn primary" onClick={() => nav({ page: 'courses' })}>回课程</button>
            <button className="btn soft" onClick={back}>返回</button>
          </div>
        </div>
      </div>
    );
  }

  const ord = unit.ord || (stage ? stage.book.units.findIndex((u) => u.id === unit.id) + 1 : idx + 1);
  const vocab = unit.vocab || [];
  const cp = state.course?.[unit.id];
  const learned = unit.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
  const lessonPct = unit.sentences.length ? Math.round((learned / unit.sentences.length) * 100) : 0;
  const knownKeys = new Set(cp?.known || []);
  const vocabDone = cp?.vocabSkipped || (vocab.length > 0 && vocab.every((v) => knownKeys.has(v.t.toLowerCase())));

  const touch = (patch: Partial<NonNullable<typeof cp>>) => {
    update((d) => {
      const c = (d.course ||= {});
      const cur = c[unit.id] || { known: [], at: Date.now() };
      c[unit.id] = { ...cur, ...patch, at: Date.now() };
    });
  };

  const skipVocab = () => {
    sfxDone();
    touch({ vocabSkipped: true, known: vocab.map((v) => v.t.toLowerCase()) });
    setShowVocab(false);
  };

  const skipLesson = () => {
    sfxDone();
    touch({ grammarSkipped: true });
    if (next) nav({ page: 'lesson', unitId: next.id });
    else nav({ page: 'courses' });
  };

  const startMode = (mode: SessionMode) => {
    sfxTap();
    touch({ lastMode: mode, grammarSkipped: false });
    nav({ page: 'learn', unitId: unit.id, mode, nonce: Date.now() });
  };

  return (
    <div className="page lesson-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回课程</button>

      <section className="lesson-hero card">
        <div className="lh-badge">{stage?.cn || '课程'}</div>
        <div className="lh-main">
          <div className="uh-tags">
            <span className="tag">{stage?.book.level}</span>
            <span className="tag ok">第 {ord} 课 / 共 {stage?.book.units.length} 课</span>
            <span className="tag">已学 {learned} / {unit.sentences.length} 句 · {lessonPct}%</span>
          </div>
          <h1>{unit.title}</h1>
          <p className="uh-sub">{unit.subtitle}</p>
          <div className="lh-pattern"><b>本课句型</b><code>{unit.pattern}</code></div>
          <button className="lh-guide-toggle" onClick={() => setGuideOpen((v) => !v)} aria-expanded={guideOpen}>
            <Icon name={guideOpen ? 'down' : 'right'} size={14} />
            本课语法讲解 {guideOpen ? '（收起）' : '（点开看 2 条要点）'}
          </button>
          {guideOpen && (
            <div className="lh-guide">
              {(unit.guide || []).map((g, i) => (
                <div className="lh-guide-card" key={i}>
                  <b>{g.h}</b>
                  <p>{g.b}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="lesson-sec card" data-testid="lesson-vocab">
        <div className="ls-head">
          <div>
            <h2><span className="ls-step">1</span> 本课单词 <em>{vocab.length} 个</em></h2>
            <p>英文和中文意思都在下面卡片上，点卡片听发音。全会就直接跳过，去下面练句子。</p>
          </div>
          <div className="ls-actions">
            {vocab.length === 0 ? (
              <span className="tag">本课没有抽到单词，直接练句子</span>
            ) : vocabDone ? (
              <span className="tag ok"><Icon name="check" size={14} /> 单词已过</span>
            ) : (
              <>
                <button
                  className="btn primary lg"
                  onClick={() => {
                    sfxTap();
                    setShowVocab(true);
                  }}
                  data-testid="lesson-start-vocab"
                >
                  <Icon name="pen" size={17} /> 学这几个词
                </button>
                <button className="btn soft lg" onClick={skipVocab} data-testid="lesson-skip-vocab">
                  全会，跳过
                </button>
              </>
            )}
          </div>
        </div>
        {vocabDone && !showVocab && (
          <div className="ls-note">
            <Icon name="check" size={15} /> 这一步已完成，往下练句子就行。
          </div>
        )}
        {!vocabDone && !showVocab && vocab.length > 0 && (
          <>
            <div className="vocab-preview-bar">
              <span>本课要用到的词（点卡片听读音）：</span>
              <button type="button" className="btn ghost sm" onClick={() => setHideVocabZh((v) => !v)}>
                {hideVocabZh ? '显示中文释义' : '遮住中文自测'}
              </button>
            </div>
            <div className="vocab-preview-grid">
              {vocab.map((v) => (
                <button className="vd-chip" key={v.t} onClick={() => { sfxTap(); say(v.t); }} title={`${v.t} — ${v.g}（点一下听发音）`}>
                  <span className="vd-chip-main">
                    <b className="vd-chip-en">{v.t}</b>
                    {!hideVocabZh && (v.g.trim().toLowerCase() !== v.t.toLowerCase()
                      ? <span className="vd-chip-zh">{v.g}</span>
                      : VOCAB_ZH_MAP.get(v.t.toLowerCase()) && <span className="vd-chip-zh">{VOCAB_ZH_MAP.get(v.t.toLowerCase())}</span>)}
                  </span>
                  <span className="vd-chip-say"><Icon name="volume" size={16} /></span>
                </button>
              ))}
            </div>
          </>
        )}
        {showVocab && (
          <VocabDrill
            vocab={vocab}
            onExit={() => setShowVocab(false)}
            onDone={(known) => {
              touch({ vocabSkipped: false, known });
              setShowVocab(false);
              requestAnimationFrame(() => {
                const el = document.querySelector('[data-testid="lesson-grammar"]') as HTMLElement | null;
                if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              });
            }}
          />
        )}
      </section>

      <section className="lesson-sec card" data-testid="lesson-grammar">
        <div className="ls-head">
          <div>
            <h2><span className="ls-step">2</span> 句子训练 <em>{unit.sentences.length} 句 · 句型与语法一起练</em></h2>
            <p>想怎么练就点哪一张卡，<b>点一下就开练</b>，每种练法各记各的进度。练句子时语法会按语块自动拆给你看。</p>
          </div>
          <div className="ls-actions">
            {cp?.grammarSkipped && <span className="tag ok"><Icon name="check" size={14} /> 本课已跳</span>}
            <button className="btn soft" onClick={skipLesson} data-testid="lesson-skip-all">
              本课都会 · {next ? '下一课' : '回课程'} <Icon name="right" size={15} />
            </button>
          </div>
        </div>
        <div className="lm-grid">
          {LESSON_MODES.map((m) => {
            const st = modeUnitStats(state, m.mode, unit);
            return (
              <button
                type="button"
                key={m.mode}
                className="lm-card"
                data-testid={`lesson-mode-${m.mode}`}
                onClick={() => startMode(m.mode)}
              >
                <div className="lm-top">
                  <span className="lm-ico"><Icon name={m.icon} size={21} /></span>
                  <b className="lm-title">{m.title}</b>
                  {st.pct > 0 && <span className="lm-pct">{st.passed ? '已通关' : `${st.pct}%`}</span>}
                </div>
                <span className="lm-desc">{m.desc}</span>
                <div className="lm-bar">
                  <div className="pb"><div className="pb-fill" style={{ width: `${st.pct}%` }} /></div>
                </div>
                <span className="lm-foot">{st.done > 0 ? `已练 ${st.done} / ${st.total} 句 · 点我接着练` : `本课 ${st.total} 句 · 点我开练`}</span>
              </button>
            );
          })}
        </div>
        <div className="lm-alt">
          <span className="lm-alt-label">也可以选：</span>
          <button type="button" className="lm-link" data-testid="lesson-mode-listen-zh" onClick={() => startMode('listen-zh')}>
            <Icon name="volume" size={14} /> 听音选中文
          </button>
          <button type="button" className="lm-link" data-testid="lesson-mode-all" onClick={() => startMode('all')}>
            <Icon name="refresh" size={14} /> 混合挑战（每句随机 3 种题型）
          </button>
        </div>
      </section>

      <section className="lesson-sec card lite" data-testid="lesson-sentences">
        <button className="ls-fold" onClick={() => setShowSentences((v) => !v)} aria-expanded={showSentences}>
          <span><Icon name={showSentences ? 'down' : 'right'} size={14} /> 先听一遍本课句子（{unit.sentences.length} 句）</span>
          <span className="ls-fold-sub">同句型的换词句已经交错排开，点开听听这课怎么说话</span>
        </button>
        {showSentences && (
          <div className="ls-sents">
            {unit.sentences.map((s, i) => (
              <button className="ls-sent" key={s.id} onClick={() => say(s.en)}>
                <span className="lss-idx">{i + 1}</span>
                <span className="lss-main">
                  <b className="lss-en">{s.en}</b>
                  <span className="lss-zh">{s.zh}</span>
                  <span className="lss-tip">{s.tip}</span>
                </span>
                <Icon name="volume" size={17} />
              </button>
            ))}
          </div>
        )}
        {next && (
          <div className="ls-next">
            <button className="btn soft lg" onClick={() => nav({ page: 'lesson', unitId: next.id })}>
              下一课：{next.title} <Icon name="right" size={16} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
