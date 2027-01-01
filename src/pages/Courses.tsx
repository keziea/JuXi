import { useState } from 'react';
import { PageProps } from '../nav';
import { STAGES } from '../data/curriculum';
import { isDrillMode, modeUnitStats, MODE_META } from '../lib/modes';
import { useStore } from '../state/store';
import { Icon, PageHead } from '../components/ui';
import { Unit } from '../types';

function learnedOf(state: any, u: Unit): number {
  return u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
}

/**
 * 课程页（v2.4.0）：默认只把「当前正在学的这一阶」摊开，
 * 其余七阶收成清爽的摘要条（写清前几课主题、进度和「展开这一阶」按钮），
 * 不再一屏往下滚 78 张卡片。想看全部随时点「全部展开」。
 */
export default function Courses({ nav }: PageProps) {
  const { state } = useStore();
  const allUnits = STAGES.flatMap((s) => s.book.units);
  const totalSentences = allUnits.reduce((n, u) => n + u.sentences.length, 0);
  const learnedSentences = allUnits.reduce((n, u) => n + learnedOf(state, u), 0);
  const totalPct = totalSentences ? Math.round((learnedSentences / totalSentences) * 100) : 0;

  let curStageIdx = 0;
  let curUnit: Unit | undefined;
  let curAt = 0;
  for (const s of STAGES) {
    for (const u of s.book.units) {
      const at = state.course?.[u.id]?.at || 0;
      if (at > curAt) {
        curAt = at;
        curUnit = u;
        curStageIdx = STAGES.findIndex((x) => x.id === s.id);
      }
    }
  }
  if (!curUnit && state.lastPos) {
    const hit = allUnits.find((u) => u.id === state.lastPos!.unitId);
    if (hit) {
      curUnit = hit;
      const ci = STAGES.findIndex((s) => s.book.units.some((u) => u.id === hit.id));
      curStageIdx = ci < 0 ? 0 : ci;
    }
  }
  if (!curUnit) curUnit = STAGES[0].book.units[0];

  const cur = curUnit;
  const curStage = STAGES[curStageIdx];
  const curOrd = cur.ord || curStage.book.units.findIndex((u) => u.id === cur.id) + 1;
  const curCourse = state.course?.[cur.id];
  const curLearned = learnedOf(state, cur);
  const curPct = cur.sentences.length ? Math.round((curLearned / cur.sentences.length) * 100) : 0;
  const curMode = isDrillMode(curCourse?.lastMode) ? curCourse!.lastMode! : '';
  const curModeMeta = curMode ? MODE_META[curMode] : undefined;
  const curModeStat = curMode ? modeUnitStats(state, curMode, cur) : undefined;
  const curModePct = curModeStat?.pct || 0;

  const [expandAll, setExpandAll] = useState(false);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const isOpen = (id: string) => toggled[id] ?? (expandAll ? true : id === curStage.id);
  const toggleOne = (id: string) => setToggled((m) => ({ ...m, [id]: !isOpen(id) }));
  const openCount = STAGES.filter((s) => isOpen(s.id)).length;

  return (
    <div className="page courses-page">
      <PageHead
        title="课程"
        sub="从小学零起点一句一句往上走：八阶 78 课 1004 句。默认只展开你正在学的这一阶，想看别的阶点一下就展开，也可以直接跳课。"
        action={<button className="btn soft" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={17} /> 导入自己的书</button>}
      />

      <section className="course-top card" data-testid="course-now">
        <div className="ct-main">
          <div className="ct-kicker">当前学到</div>
          <h2 className="ct-title">
            {curStage.cn} · {curStage.book.title.split('·').slice(-1)[0]?.trim() || curStage.band} · 第 {curOrd} 课
          </h2>
          <p className="ct-sub">{cur.title} · {cur.subtitle}</p>
          <div className="ct-tags">
            <span className="tag ok">{curStage.band}</span>
            {state.course?.[cur.id]?.vocabSkipped ? <span className="tag">单词已跳过</span> : <span className="tag">单词 {(cur.vocab || []).length} 个</span>}
            {state.course?.[cur.id]?.grammarSkipped ? <span className="tag">语法已跳过</span> : <span className="tag">{cur.sentences.length} 句语法训练</span>}
            {curModeMeta && <span className="tag warn">{curModeMeta.short} {curModePct}%</span>}
          </div>
          <div className="bk-progress ct-prog">
            <div className="pb"><div className="pb-fill" style={{ width: `${curPct}%` }} /></div>
            <span>本课已学 {curLearned} / {cur.sentences.length} 句 · {curPct}%</span>
          </div>
        </div>
        <div className="ct-side">
          <button className="btn primary xl" onClick={() => nav({ page: 'lesson', unitId: cur.id })}>
            <Icon name="play" size={19} /> {curLearned > 0 || curCourse ? '继续这一课' : '进入第一课'} <Icon name="right" size={17} />
          </button>
          <div className="ct-total">
            <span>八阶总进度</span>
            <b>{totalPct}%</b>
            <em>已学 {learnedSentences} / {totalSentences} 句 · {allUnits.length} 课</em>
          </div>
        </div>
      </section>

      <div className="stage-toolbar card">
        <div className="st-words">
          <span><b>八阶阶梯课表</b>（当前展开 {openCount} / 8 阶）</span>
          <span>点任意一阶的标题栏都能展开或收起</span>
        </div>
        <div className="st-collapse-btns">
          <button
            type="button"
            className={`btn sm ${expandAll && openCount === 8 ? 'soft on' : 'ghost'}`}
            onClick={() => { setExpandAll(true); setToggled({}); }}
            data-testid="stages-expand-all"
          >
            全部展开（78 课）
          </button>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => { setExpandAll(false); setToggled({}); }}
            data-testid="stages-collapse"
          >
            只展开当前这一阶
          </button>
        </div>
      </div>

      <div className="stage-list">
        {STAGES.map((s) => {
          const open = isOpen(s.id);
          const units = s.book.units;
          const total = units.reduce((n, u) => n + u.sentences.length, 0);
          const learned = units.reduce((n, u) => n + learnedOf(state, u), 0);
          const pct = total ? Math.round((learned / total) * 100) : 0;
          const doneLessons = units.filter((u) => u.sentences.every((x) => state.progress[x.id] && state.progress[x.id].lv > 0)).length;
          const previewTitles = units.slice(0, 4).map((u) => u.title).join(' · ');
          return (
            <section className={`stage-card card ${open ? 'is-open' : 'is-collapsed'}`} key={s.id} data-stage={s.id}>
              <div className="stage-head" onClick={() => toggleOne(s.id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleOne(s.id); } }}>
                <div className="stage-badge">{s.cn}</div>
                <div className="stage-info">
                  <div className="stage-title-row">
                    <h3>{s.cn} · {s.band}</h3>
                    <span className="tag ok">{s.book.level}</span>
                    <span className="tag">{units.length} 课 · {total} 句</span>
                    {s.id === curStage.id && <span className="tag warn">正在学这一阶</span>}
                  </div>
                  <p className="stage-sub">{s.book.subtitle}</p>
                </div>
                <div className="stage-prog">
                  <div className="pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
                  <span>{doneLessons}/{units.length} 课学完 · {pct}%</span>
                </div>
                <button
                  type="button"
                  className="btn soft stage-toggle-btn"
                  data-testid={`stage-toggle-${s.id}`}
                  onClick={(e) => { e.stopPropagation(); toggleOne(s.id); }}
                >
                  <Icon name={open ? 'down' : 'right'} size={15} /> {open ? '收起课表' : '展开这一阶'}
                </button>
              </div>
              {!open && <div className="stage-preview">这一阶包括：{previewTitles} 等 {units.length} 课</div>}
              {open && (
                <div className="lesson-list">
                  {units.map((u, i) => {
                    const lr = learnedOf(state, u);
                    const lp = u.sentences.length ? Math.round((lr / u.sentences.length) * 100) : 0;
                    const cp = state.course?.[u.id];
                    const lm = isDrillMode(cp?.lastMode) ? cp!.lastMode! : '';
                    const lmStat = lm ? modeUnitStats(state, lm, u) : undefined;
                    const lmPct = lmStat?.pct || 0;
                    const lastSent = cp?.lastIdx != null && lr > 0 && lr < u.sentences.length ? cp.lastIdx + 1 : 0;
                    const full = lr >= u.sentences.length;
                    return (
                      <button className={`lesson-row ${full ? 'done' : ''}`} key={u.id} data-lesson={u.id} onClick={() => nav({ page: 'lesson', unitId: u.id })}>
                        <span className="lr-idx">{String(i + 1).padStart(2, '0')}</span>
                        <span className="lr-main">
                          <span className="lr-title">
                            {u.title}
                            {full && <span className="tag ok">已学完</span>}
                            {!full && lr > 0 && <span className="tag">学到 {lr}/{u.sentences.length} 句{lastSent ? ` · 下次第 ${lastSent} 句` : ''}</span>}
                            {cp?.vocabSkipped && <span className="tag">单词跳过</span>}
                            {cp?.grammarSkipped && <span className="tag">语法跳过</span>}
                          </span>
                          <span className="lr-sub">{u.subtitle}{lm ? ` · 最近练「${MODE_META[lm]?.short || lm}」${lmPct}%` : ''}</span>
                          <span className="lr-bar"><span className="pb"><span className="pb-fill" style={{ width: `${lp}%` }} /></span><em>{lp}%</em></span>
                        </span>
                        <span className="lr-go"><Icon name="right" size={17} /></span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
