import { useState } from 'react';
import { PageProps } from '../nav';
import { SessionMode } from '../types';
import { BUILTIN_UNITS, findUnit } from '../data/curriculum';
import { countDue } from '../lib/exercises';
import { modeName, modeUnitStats } from '../lib/modes';
import { useStore } from '../state/store';
import { useSay } from '../lib/useSay';
import { ChunkSentence, WordAnchor } from '../components/SentenceView';
import WordPopover from '../components/WordPopover';
import ModeChooser from '../components/ModeChooser';
import { Icon, RankBadge } from '../components/ui';

export default function UnitPage({ route, nav, back }: PageProps) {
  const { state } = useStore();
  const say = useSay();
  const units = [...BUILTIN_UNITS, ...state.imported];
  const unit = findUnit(units, route.unitId);
  const [pop, setPop] = useState<WordAnchor | null>(null);
  const [pickOpen, setPickOpen] = useState(false);
  const [pick, setPick] = useState<SessionMode | null>(null);

  if (!unit) {
    return (
      <div className="page">
        <div className="empty card">
          <h3>没有找到这讲课程</h3>
          <button className="btn primary" onClick={() => nav({ page: 'courses' })}>返回课程列表</button>
        </div>
      </div>
    );
  }

  const lp = state.lessons[unit.id];
  const learned = unit.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
  const due = countDue(units, state.progress, unit.id);
  // 导入/书籍单元：每 10 句一段
  const SLICE = 10;
  const lastHere = state.lastPos && state.lastPos.unitId === unit.id ? state.lastPos : undefined;
  const segCount = unit.auto ? Math.ceil(unit.sentences.length / SLICE) : 1;

  return (
    <div className="page unit-page">
      <button className="crumb" onClick={back}><Icon name="left" size={16} /> 返回</button>

      <section className="unit-hero card">
        <div className="uh-left">
          <div className="uh-tags">
            <span className="tag">{unit.pack}</span>
            <span className="tag level">{unit.level}</span>
            {unit.auto && <span className="tag warn">自动拆解</span>}
            {lp?.done && <span className="tag ok">已通关 · {lp.best}</span>}
          </div>
          <h1>{unit.title}</h1>
          <p className="uh-sub">{unit.subtitle}</p>
          <div className="uh-pattern"><span>核心句型</span><code>{unit.pattern}</code></div>
          <div className="uh-meta">
            <span><Icon name="book" size={15} /> {unit.sentences.length} 句</span>
            <span><Icon name="check" size={15} /> 已学 {learned} 句</span>
            <span><Icon name="target" size={15} /> {unit.auto && unit.sentences.length > SLICE ? `共 ${segCount} 段 · 每段 ${SLICE} 句` : '综合练习 ≈ 15 分钟'}</span>
          </div>
          {lastHere && (
            <div className="bk-last">
              <Icon name="check" size={14} /> 上次练的是「{modeName(lastHere.mode)}」，到第 {lastHere.sentenceIndex} / {lastHere.sentenceTotal} 句。点「开始闯关」选同一种类型，会从这一类型还没练到的句子接着来。
            </div>
          )}
        </div>
        <div className="uh-actions">
          <button
            className="btn primary xl"
            onClick={() => {
              setPick(null);
              setPickOpen(true);
            }}
          >
            <Icon name="play" size={19} /> 开始闯关
            <small>先选类型：听写 / 默写 / 看英文写中文 / 看中文写英文</small>
          </button>
          <p className="uh-seg-note">每一种类型分开记进度：默写练到第几句、听写练到第几句，互不混在一起。</p>
          {due > 0 && (
            <button className="btn gold" onClick={() => nav({ page: 'learn', unitId: unit.id, mode: 'review', nonce: Date.now() })}>
              <Icon name="review" size={17} /> 复习本讲到期句子（{due}）
            </button>
          )}
        </div>
      </section>

      {pickOpen && (
        <div className="modal-mask" onClick={() => setPickOpen(false)}>
          <div className="mode-modal card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="选择闯关类型">
            <div className="mode-modal-head">
              <div>
                <h2>选择闯关类型</h2>
                <p>先选怎么闯，点「确定」立刻开始；这一类型的进度会单独记在这一课里。</p>
              </div>
              <button className="icon-btn big" onClick={() => setPickOpen(false)} title="关闭"><Icon name="close" size={20} /></button>
            </div>
            <ModeChooser
              value={pick}
              onChange={setPick}
              onConfirm={() => {
                if (!pick) return;
                setPickOpen(false);
                nav({ page: 'learn', unitId: unit.id, mode: pick, nonce: Date.now() });
              }}
              confirmLabel="确定 · 开始闯关"
              hint={pick ? `已选：${modeName(pick)} · 点确定立刻开始这一类型` : '先选一种闯关类型，再点确定'}
              stats={(m) => {
                const st = modeUnitStats(state, m, unit);
                if (!st.total) return '本课没有中文，这一类型不可用';
                return st.done > 0 ? `已练 ${st.done}/${st.total} 句${st.passed ? ' · 已通过' : ` · 继续第 ${st.nextIndex} 句`}` : `共 ${st.total} 句 · 还没开始`;
              }}
              progress={(m) => {
                const st = modeUnitStats(state, m, unit);
                if (!st.total) return { pct: 0, started: false, where: '本课没有中文，这一类型用不了', unavailable: true };
                if (st.done <= 0) return { pct: 0, started: false, where: `还没开始 · 本课共 ${st.total} 句` };
                return {
                  pct: st.pct,
                  started: true,
                  where: `已练到 第 ${st.lastIndex || st.nextIndex} 句`,
                  detail: `已练 ${st.done} / ${st.total} 句${st.passed ? ' · 已通关' : ''}`
                };
              }}
            />
          </div>
        </div>
      )}

      <section className="guide-section">
        <h2 className="sec-title">本课语法讲解</h2>
        <div className="guide-grid">
          {unit.guide.map((g, i) => (
            <div className="guide-card card" key={i}>
              <div className="gc-no">{i + 1}</div>
              <h3>{g.h}</h3>
              <p>{g.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="sentence-section">
        <h2 className="sec-title">本讲句子 <span className="sec-hint">按颜色区分句子成分 · 点单词查释义 · 点喇叭听发音</span></h2>
        <div className="sent-list">
          {unit.sentences.map((s, i) => {
            const p = state.progress[s.id];
            return (
              <div className="sent-row card" key={s.id}>
                <div className="sr-idx">{String(i + 1).padStart(2, '0')}</div>
                <div className="sr-main">
                  <ChunkSentence sentence={s} onWord={(a) => setPop(a)} />
                  <div className="sr-zh">{s.zh || '（无中文）'}</div>
                </div>
                <div className="sr-side">
                  {lastHere?.sentenceId === s.id && <span className="tag warn">上次学到</span>}
                  {p && <RankBadge rank={p.best} size="sm" />}
                  <button className="icon-btn" title="朗读" onClick={() => say(s.en)}><Icon name="volume" size={19} /></button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {pop && <WordPopover word={pop.word} x={pop.x} y={pop.y} onClose={() => setPop(null)} />}
    </div>
  );
}