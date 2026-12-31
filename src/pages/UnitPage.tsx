import { useState } from 'react';
import { PageProps } from '../nav';
import { BUILTIN_UNITS, findUnit } from '../data/curriculum';
import { countDue } from '../lib/exercises';
import { useStore } from '../state/store';
import { useSay } from '../lib/useSay';
import { ChunkSentence, WordAnchor } from '../components/SentenceView';
import WordPopover from '../components/WordPopover';
import { Icon, RankBadge } from '../components/ui';

export default function UnitPage({ route, nav, back }: PageProps) {
  const { state } = useStore();
  const say = useSay();
  const units = [...BUILTIN_UNITS, ...state.imported];
  const unit = findUnit(units, route.unitId);
  const [pop, setPop] = useState<WordAnchor | null>(null);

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
  // 导入/书籍单元：每 10 句一段；默认从第一句还没学过的段落开始
  const SLICE = 10;
  const firstUn = unit.auto ? unit.sentences.findIndex((s) => !state.progress[s.id]) : -1;
  const lastHere = state.lastPos && state.lastPos.unitId === unit.id ? state.lastPos : undefined;
  const startOff = lastHere
    ? lastHere.offset || 0
    : unit.auto && unit.sentences.length > SLICE && firstUn >= 0
      ? Math.floor(firstUn / SLICE) * SLICE
      : 0;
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
              <Icon name="check" size={14} /> 上次学到第 {lastHere.sentenceIndex} / {lastHere.sentenceTotal} 句（{lastHere.mode === 'review' ? '间隔复习' : '已记录学习位置'}），点下方按钮从第 {startOff + 1} 句所在段接着学。
            </div>
          )}
        </div>
        <div className="uh-actions">
          <button className="btn primary xl" onClick={() => nav({ page: 'learn', unitId: unit.id, mode: 'mix', offset: startOff, nonce: Date.now() })}>
            <Icon name="play" size={19} /> 开始综合闯关
            <small>{unit.auto ? '拼块 → 挖空 → 默写/听写' : '猜成分 → 拼块 → 挖空 → 默写'}</small>
          </button>
          <div className="uh-alt">
            <button className="btn soft" onClick={() => nav({ page: 'learn', unitId: unit.id, mode: 'recall', offset: startOff, nonce: Date.now() })}>
              <Icon name="book" size={17} /> 中译英默写
            </button>
            <button className="btn soft" onClick={() => nav({ page: 'learn', unitId: unit.id, mode: 'en2zh', offset: startOff, nonce: Date.now() })}>
              <Icon name="word" size={17} /> 英译中回译
            </button>
            <button className="btn soft" onClick={() => nav({ page: 'learn', unitId: unit.id, mode: 'dictation', offset: startOff, nonce: Date.now() })}>
              <Icon name="volume" size={17} /> 听写训练
            </button>
            <button className="btn soft" onClick={() => nav({ page: 'learn', unitId: unit.id, mode: 'all', offset: startOff, nonce: Date.now() })}>
              <Icon name="refresh" size={17} /> 混合挑战
            </button>
          </div>
          {unit.auto && unit.sentences.length > SLICE && (
            <p className="uh-seg-note">长单元按每段 {SLICE} 句分开练，学完一段自动接下一段；当前从第 {startOff + 1} 句开始。</p>
          )}
          {due > 0 && (
            <button className="btn gold" onClick={() => nav({ page: 'learn', unitId: unit.id, mode: 'review', nonce: Date.now() })}>
              <Icon name="review" size={17} /> 复习本讲到期句子（{due}）
            </button>
          )}
        </div>
      </section>

      <section className="guide-section">
        <h2 className="sec-title">本讲语法讲堂</h2>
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