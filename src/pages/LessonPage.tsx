import { useMemo, useState } from 'react';
import { PageProps } from '../nav';
import { SessionMode, Unit } from '../types';
import { STAGES } from '../data/curriculum';
import { isDrillMode, modeUnitStats, MODE_META } from '../lib/modes';
import { useSay } from '../lib/useSay';
import { sfxDone, sfxTap } from '../lib/sfx';
import { useStore } from '../state/store';
import { Icon } from '../components/ui';
import ModeChooser, { ModeProgressInfo } from '../components/ModeChooser';
import VocabDrill from '../components/VocabDrill';

/**
 * v2.1.0：本课页（课程里的「一课」），故意只留两步。
 *   ① 本课单词：点「学这几个词」进去默写 / 听写；全会就点「全会，跳过」。
 *   ② 句子训练：点一下「开始练句子」，底下才展开四种练法（听写 / 默写 / 看英写中 / 看中写英），
 *      选一种点确定，就按这个练法接着上次的进度闯；本课都会就直接跳下一课。
 * 默认不展开任何东西，页面上只看得见两条主按钮，先把「点哪里」这件事变简单。
 * 最下面还有一条折叠的「先听一遍本课句子」，想旁观这一课说了什么再点开。
 */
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

  const [picked, setPicked] = useState<SessionMode | null>(null);
  const [showVocab, setShowVocab] = useState(false);
  const [showModes, setShowModes] = useState(false);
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
    setShowModes(true);
  };

  const skipLesson = () => {
    sfxDone();
    touch({ grammarSkipped: true });
    if (next) nav({ page: 'lesson', unitId: next.id });
    else nav({ page: 'courses' });
  };

  const progressOf = (m: SessionMode): ModeProgressInfo => {
    const st = modeUnitStats(state, m, unit);
    const lastMode = isDrillMode(cp?.lastMode) ? cp!.lastMode! : '';
    if (!st.total) return { pct: 0, started: false, where: '本课句子没有中文，这一类型用不了', unavailable: true };
    if (!st.done) {
      const from = st.nextIndex ? `从第 ${st.nextIndex} 句开始` : '从头开始';
      return { pct: 0, started: false, where: `还没开始 · 本课 ${st.total} 句 · ${from}` };
    }
    return {
      pct: st.pct,
      started: true,
      where: st.passed ? `本课已通过 · ${st.done} / ${st.total} 句` : `已练 ${st.done} / ${st.total} 句 · 下次第 ${st.nextIndex} 句`,
      detail: lastMode === m ? '上次练的就是这一类型' : undefined
    };
  };

  // v2.2.0 修：原来每次开始某个模式都把 lastIdx 清成 0，把「上次停在第几句」的记录抹掉了
  const startMode = (mode: SessionMode) => {
    touch({ lastMode: mode, grammarSkipped: false });
    nav({ page: 'learn', unitId: unit.id, mode, nonce: Date.now() });
  };

  return (
    <div className="page lesson-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回</button>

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
            本课讲解 {guideOpen ? '收起' : '看两条要点'}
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
            <p>先看这几个词。会敲了就练句子；全都会，直接跳过这一步。</p>
          </div>
          <div className="ls-actions">
            {vocab.length === 0 ? (
              <span className="tag">本课没有抽到单词，直接练句子</span>
            ) : vocabDone ? (
              <span className="tag ok"><Icon name="check" size={14} /> 单词已过</span>
            ) : (
              <>
                <button
                  className="btn primary"
                  onClick={() => {
                    sfxTap();
                    setShowVocab(true);
                  }}
                  data-testid="lesson-start-vocab"
                >
                  <Icon name="word" size={16} /> 学这几个词
                </button>
                <button className="btn soft" onClick={skipVocab} data-testid="lesson-skip-vocab">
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
          <div className="vd-peek">
            {vocab.slice(0, 8).map((v) => (
              <button className="vd-chip" key={v.t} onClick={() => { sfxTap(); say(v.t); }} title="点一下听发音">
                {v.t}
              </button>
            ))}
            {vocab.length > 8 && <span className="vd-more">+{vocab.length - 8}</span>}
          </div>
        )}
        {showVocab && (
          <VocabDrill
            vocab={vocab}
            onExit={() => setShowVocab(false)}
            onDone={(known) => {
              touch({ vocabSkipped: false, known });
              setShowVocab(false);
              setShowModes(true);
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
            <h2><span className="ls-step">2</span> 句子训练 <em>{unit.sentences.length} 句</em></h2>
            <p>点一下「开始练句子」，底下再选练法。每种练法各记各的进度。</p>
          </div>
          <div className="ls-actions">
            {cp?.grammarSkipped && <span className="tag ok"><Icon name="check" size={14} /> 本课已跳</span>}
            <button
              className="btn primary"
              onClick={() => {
                sfxTap();
                setShowModes((v) => !v);
              }}
              data-testid="lesson-start-grammar"
            >
              <Icon name="play" size={16} /> {showModes ? '收起练法' : '开始练句子'}
            </button>
            <button className="btn ghost sm" onClick={skipLesson} data-testid="lesson-skip-all">
              {next ? '本课都会 · 下一课' : '本课都会 · 回课程'} <Icon name="right" size={15} />
            </button>
          </div>
        </div>
        {showModes && (
          <div className="mode-panel">
            <ModeChooser
              value={picked}
              onChange={setPicked}
              onConfirm={() => {
                if (picked) startMode(picked);
              }}
              confirmLabel={picked ? `确定 · 开始${MODE_META[picked]?.short || ''}` : '确定 · 选好类型后开始'}
              hint={picked ? `已选：${MODE_META[picked]?.label || picked} · 点确定继续` : '先选一种练法，再点确定'}
              progress={progressOf}
            />
          </div>
        )}
      </section>

      <section className="lesson-sec card lite" data-testid="lesson-sentences">
        <button className="ls-fold" onClick={() => setShowSentences((v) => !v)} aria-expanded={showSentences}>
          <span><Icon name={showSentences ? 'down' : 'right'} size={14} /> 先听一遍本课句子（{unit.sentences.length} 句）</span>
          <span className="ls-fold-sub">想先看看要练什么，点开听听发音</span>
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
            <button className="btn soft" onClick={() => nav({ page: 'lesson', unitId: next.id })}>
              下一课：{next.title} <Icon name="right" size={15} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
