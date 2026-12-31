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

/**
 * v2.0.0：本课页（课程里的「一课」）。
 * 两段式，一段都不想做可以直接跳过：
 *   ① 本课单词：打开看一眼，全会 → 「已全部认识 · 跳过单词」
 *   ② 语法训练：选一种模式（听写 / 默写 / 看英写中 / 看中写英 ……），按本课进度继续闯；全会 → 「跳过本课」
 * 下面还列着本课的 6 个句子，可以先听一遍再决定练哪种。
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
  const [opened, setOpened] = useState<Record<string, boolean>>({});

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
  const learnedKeys = new Set(cp?.known || []);
  const openedAll = vocab.length > 0 && vocab.every((v) => opened[v.t] || learnedKeys.has(v.t.toLowerCase()));

  const touch = (patch: Partial<NonNullable<typeof cp>>) => {
    update((d) => {
      const c = (d.course ||= {});
      const cur = c[unit.id] || { known: [], at: Date.now() };
      c[unit.id] = { ...cur, ...patch, at: Date.now() };
    });
  };

  const openVocab = (t: string) => {
    sfxTap();
    setOpened((o) => ({ ...o, [t]: true }));
  };

  const skipVocab = () => {
    sfxDone();
    touch({ vocabSkipped: true, known: vocab.map((v) => v.t.toLowerCase()) });
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-testid="lesson-grammar"]') as HTMLElement | null;
      if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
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
    if (!st.done) return { pct: 0, started: false, where: `还没开始 · 本课 ${st.total} 句` };
    return {
      pct: st.pct,
      started: true,
      where: `已闯到 第 ${st.lastIndex || st.nextIndex} 句${st.passed ? ' · 本课已通过' : ''}`,
      detail: `已练 ${st.done} / ${st.total} 句${lastMode === m ? ' · 上次练的就是这个' : ''}`
    };
  };

  const startMode = (mode: SessionMode) => {
    touch({ lastMode: mode, lastIdx: 0, grammarSkipped: false });
    nav({ page: 'learn', unitId: unit.id, mode, nonce: Date.now() });
  };

  return (
    <div className="page lesson-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回</button>

      <section className="lesson-hero card">
        <div className="lh-badge">{stage?.cn || '课程'}</div>
        <div className="lh-main">
          <div className="uh-tags">
            <span className="tag">{stage?.band}</span>
            <span className="tag">{stage?.book.level}</span>
            <span className="tag ok">第 {ord} 课 / 共 {stage?.book.units.length} 课</span>
            <span className="tag">已学 {learned} / {unit.sentences.length} 句 · {lessonPct}%</span>
          </div>
          <h1>{unit.title}</h1>
          <p className="uh-sub">{unit.subtitle}</p>
          <div className="lh-pattern"><b>本课句型</b><code>{unit.pattern}</code></div>
          <div className="lh-guide">
            {(unit.guide || []).map((g, i) => (
              <div className="lh-guide-card" key={i}>
                <b>{g.h}</b>
                <p>{g.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lesson-sec card" data-testid="lesson-vocab">
        <div className="ls-head">
          <div>
            <h2><span className="ls-step">1</span> 本课单词 <em>{vocab.length} 个</em></h2>
            <p>点一下卡片看中文，再点喇叭听发音。全部认识就点「已全部认识 · 跳过单词」，直接去练句子；有一个拿不准，留在这一课把它过掉。</p>
          </div>
          <div className="ls-actions">
            {cp?.vocabSkipped ? (
              <span className="tag ok"><Icon name="check" size={14} /> 已标记全会 · 单词已跳过</span>
            ) : (
              <>
                <button className="btn soft" onClick={skipVocab} data-testid="lesson-skip-vocab">
                  <Icon name="check" size={16} /> 已全部认识 · 跳过单词
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    sfxDone();
                    touch({ vocabSkipped: false, known: vocab.filter((v) => opened[v.t]).map((v) => v.t.toLowerCase()) });
                    requestAnimationFrame(() => {
                      const el = document.querySelector('[data-testid="lesson-grammar"]') as HTMLElement | null;
                      if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                  }}
                  data-testid="lesson-vocab-done"
                >
                  单词过完了 · 去练语法 <Icon name="right" size={16} />
                </button>
              </>
            )}
          </div>
        </div>
        <div className="vocab-grid">
          {vocab.map((v) => {
            const shown = !!opened[v.t] || learnedKeys.has(v.t.toLowerCase()) || !!cp?.vocabSkipped;
            return (
              <div className={`vocab-chip ${shown ? 'on' : ''}`} key={v.t}>
                <button className="vc-main" onClick={() => openVocab(v.t)} aria-expanded={shown}>
                  <b className="vc-en">{v.t}</b>
                  <span className="vc-zh">{shown ? v.g : '点一下看中文'}</span>
                </button>
                <button className="vc-say" onClick={() => say(v.t)} title="听发音" aria-label={`朗读 ${v.t}`}>
                  <Icon name="volume" size={16} />
                </button>
              </div>
            );
          })}
        </div>
        {openedAll && !cp?.vocabSkipped && (
          <div className="ls-note"><Icon name="check" size={15} /> 这些词你都翻开看过了，点「单词过完了 · 去练语法」开始练句子。</div>
        )}
      </section>

      <section className="lesson-sec card" data-testid="lesson-grammar">
        <div className="ls-head">
          <div>
            <h2><span className="ls-step">2</span> 语法训练 <em>{unit.sentences.length} 句</em></h2>
            <p>选一种练法，点「确定」开始或接着上次那一句。每种练法分开记进度：默写练到哪、听写练到哪，卡片上都写着百分比。本课句子都会了，也可以直接跳过这一课。</p>
          </div>
          <div className="ls-actions">
            {cp?.grammarSkipped && <span className="tag ok"><Icon name="check" size={14} /> 语法已跳过</span>}
            <button className="btn ghost sm" onClick={skipLesson} data-testid="lesson-skip-all">
              <Icon name="right" size={15} /> 本课我都会 · {next ? '跳到下一课' : '回到课程'}
            </button>
          </div>
        </div>
        <ModeChooser
          value={picked}
          onChange={setPicked}
          onConfirm={() => {
            if (picked) startMode(picked);
          }}
          confirmLabel={picked ? `确定 · 开始${MODE_META[picked]?.short || ''}` : '确定 · 选好类型后开始'}
          hint={picked ? `已选：${MODE_META[picked]?.label || picked} · 点确定进入本课练习` : '先选一种练法，再点确定'}
          progress={progressOf}
        />
      </section>

      <section className="lesson-sec card" data-testid="lesson-sentences">
        <div className="ls-head">
          <div>
            <h2><span className="ls-step">3</span> 本课句子 <em>{unit.sentences.length} 句</em></h2>
            <p>先听一听这一课要说的句子：点句子听发音，中文和语法点都写在下面。听完再回去练，心里更有底。</p>
          </div>
        </div>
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
