import { useMemo } from 'react';
import { PageProps } from '../../nav';
import { Icon, PageHead } from '../../components/ui';
import { STAGE_SQL, StageRow, todayStr, useDb, useDbOne } from '../../lib/db';
import { localToday } from '../../lib/stats';

interface DayRow { date: string; answers: number; correct: number; minutes: number; new_variants: number; reviews: number }
interface HeatRow { d: string; n: number; ok: number }
interface KindRow { kind: string; n: number; ok: number }
interface PatAgg { total: number; mastered: number; touched: number }

const KIND_ZH: Record<string, string> = {
  framework: '框架练习', reverse: '反向理解', transfer: '迁移测试', recall: '默写', dictation: '听写', copy: '抄写',
  trans: '中译英', listen: '听写·选英文', word: '背单词', dialog: '情景对话', review: '间隔复习', 'review-sentence': '旧句复习'
};

function lastDays(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(localToday(new Date(Date.now() - i * 86400000)));
  return out;
}

export default function Stats3({ nav }: PageProps) {
  const today = todayStr();
  const d14 = useMemo(() => lastDays(14), []);
  const d84 = useMemo(() => lastDays(84), []);

  const { data: streak } = useDbOne<{ current: number; best: number; last_date: string | null }>('SELECT current, best, last_date FROM streak WHERE id = 1');
  const { data: daily } = useDb<DayRow>('SELECT date, answers, correct, minutes, new_variants, reviews FROM daily_stats WHERE date >= ? ORDER BY date', [d14[0]], [d14[0]]);
  const { data: heat } = useDb<HeatRow>("SELECT substr(at,1,10) AS d, COUNT(*) AS n, SUM(correct) AS ok FROM answer_log WHERE at >= ? GROUP BY d", [d84[0] + ' 00:00:00'], [d84[0]]);
  const { data: kinds } = useDb<KindRow>('SELECT kind, COUNT(*) AS n, SUM(correct) AS ok FROM answer_log GROUP BY kind ORDER BY n DESC');
  const { data: aggRows } = useDbOne<PatAgg>(
    'SELECT (SELECT COUNT(*) FROM patterns) AS total, (SELECT COUNT(*) FROM pattern_progress WHERE mastered = 1) AS mastered, (SELECT COUNT(*) FROM pattern_progress WHERE attempts > 0) AS touched'
  );
  const { data: vRows } = useDbOne<{ n: number }>('SELECT COUNT(*) AS n FROM variant_progress WHERE flow_done = 1');
  const { data: genRows } = useDbOne<{ n: number }>('SELECT COUNT(*) AS n FROM variants v JOIN pattern_progress pp ON pp.pattern_id = v.pattern_id WHERE pp.mastered = 1');
  const { data: dlgRows } = useDbOne<{ n: number; avg: number | null }>('SELECT COUNT(*) AS n, AVG(score) AS avg FROM dialogue_attempts');
  const { data: stages } = useDb<StageRow>(STAGE_SQL);
  const { data: wrongTop } = useDb<{ t: string; n: number }>("SELECT COALESCE(NULLIF(wrong_type,''),'未分类') AS t, COUNT(*) AS n FROM mistakes WHERE resolved = 0 GROUP BY t ORDER BY n DESC LIMIT 6");
  const { data: weak } = useDb<{ id: string; en: string; zh: string; mastery: number; attempts: number }>(
    'SELECT p.id, p.en, p.zh, pp.mastery, pp.attempts FROM pattern_progress pp JOIN patterns p ON p.id = pp.pattern_id WHERE pp.mastered = 0 ORDER BY pp.mastery ASC, pp.attempts DESC LIMIT 5'
  );
  const { data: todayRow } = useDbOne<DayRow>('SELECT date, answers, correct, minutes, new_variants, reviews FROM daily_stats WHERE date = ?', [today], [today]);
  const { data: logAgg } = useDbOne<{ n: number; ok: number }>('SELECT COUNT(*) AS n, SUM(correct) AS ok FROM answer_log');
  const { data: revAgg } = useDbOne<{ n: number }>('SELECT COUNT(*) AS n FROM review_log');
  const { data: msAgg } = useDbOne<{ n: number }>('SELECT COUNT(*) AS n FROM mistakes WHERE resolved = 1');

  const dailyMap = useMemo(() => {
    const m: Record<string, DayRow> = {};
    for (const r of daily) m[r.date] = r;
    return m;
  }, [daily]);
  const maxAns = Math.max(10, ...d14.map((d) => Number(dailyMap[d]?.answers || 0)));

  const heatMap = useMemo(() => {
    const m: Record<string, number> = {};
    for (const h of heat) m[h.d] = Number(h.n || 0);
    return m;
  }, [heat]);
  const maxHeat = Math.max(1, ...Object.values(heatMap));
  const heatCells = useMemo(() => {
    // 84 天按周排：先补空格让第一列对齐到周日
    const first = new Date(d84[0] + 'T12:00:00').getDay();
    const pad: (string | null)[] = Array(first).fill(null);
    return [...pad, ...d84];
  }, [d84]);
  const activeDays = useMemo(() => d84.filter((d) => (heatMap[d] || 0) > 0).length, [d84, heatMap]);

  const total = Number(aggRows?.total || 0);
  const mastered = Number(aggRows?.mastered || 0);
  const touched = Number(aggRows?.touched || 0);
  const learning = Math.max(0, touched - mastered);
  const untouched = Math.max(0, total - touched);
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

  const allN = Number(logAgg?.n || 0);
  const allOk = Number(logAgg?.ok || 0);

  // 成就：不单独记一份真假，全部从库里现算 —— 达标就亮，数据变回去就灭，做不了假
  const genN = Number(genRows?.n || 0);
  const dlgN = Number(dlgRows?.n || 0);
  const revN = Number(revAgg?.n || 0);
  const msDone = Number(msAgg?.n || 0);
  const streakBest = Number(streak?.best || 0);
  const stageTouched = stages.filter((s) => Number(s.mastered || 0) > 0).length;
  const ACH: { id: string; name: string; desc: string; icon: 'spark' | 'book' | 'target' | 'headphone' | 'review' | 'check' | 'flame' | 'star'; cur: number; goal: number }[] = [
    { id: 'first-frame', name: '开口第一句', desc: '完整练完 1 个框架', icon: 'spark', cur: touched, goal: 1 },
    { id: 'first-master', name: '第一个掌握', desc: '掌握度到 100% 的框架满 1 个', icon: 'star', cur: mastered, goal: 1 },
    { id: 'ten-frames', name: '十个骨架', desc: '掌握 10 个框架', icon: 'book', cur: mastered, goal: 10 },
    { id: 'ten-sent', name: '十句成串', desc: '已掌握框架能生成的句子满 10 条', icon: 'target', cur: genN, goal: 10 },
    { id: 'hundred-sent', name: '百句成河', desc: '已掌握框架能生成的句子满 100 条', icon: 'target', cur: genN, goal: 100 },
    { id: 'dlg-1', name: '对话新手上路', desc: '演完 1 段情景对话', icon: 'headphone', cur: dlgN, goal: 1 },
    { id: 'dlg-10', name: '对话老手', desc: '演完 10 段情景对话', icon: 'headphone', cur: dlgN, goal: 10 },
    { id: 'rev-10', name: '复习不断线', desc: '间隔复习 10 张卡片', icon: 'review', cur: revN, goal: 10 },
    { id: 'rev-50', name: '复习五十', desc: '间隔复习 50 张卡片', icon: 'review', cur: revN, goal: 50 },
    { id: 'ms-5', name: '错题清道夫', desc: '订正 5 条错题', icon: 'check', cur: msDone, goal: 5 },
    { id: 'streak-3', name: '连续三天', desc: '连续学习 3 天', icon: 'flame', cur: streakBest, goal: 3 },
    { id: 'streak-7', name: '连续一周', desc: '连续学习 7 天', icon: 'flame', cur: streakBest, goal: 7 },
    { id: 'streak-30', name: '连续一月', desc: '连续学习 30 天', icon: 'flame', cur: streakBest, goal: 30 },
    { id: 'q-100', name: '百题斩', desc: '累计作答 100 题', icon: 'check', cur: allN, goal: 100 },
    { id: 'q-1000', name: '千题成', desc: '累计作答 1000 题', icon: 'check', cur: allN, goal: 1000 },
    { id: 'all-stages', name: '十阶全开', desc: '十个阶段各至少掌握 1 个框架', icon: 'star', cur: stageTouched, goal: 10 }
  ];
  const achDone = ACH.filter((a) => a.cur >= a.goal).length;

  return (
    <div className="page">
      <PageHead
        title="学习统计"
        sub="全部数字来自本机数据库的真实答题流水，没有写死的示例值。"
        action={<button className="btn soft" onClick={() => nav({ page: 'review3' })}><Icon name="review" size={16} /> 去复习</button>}
      />

      <section className="stat-row">
        <div className="stat card">
          <div className="stat-ico t3"><Icon name="flame" size={20} /></div>
          <div className="stat-body"><b>{streak?.current ?? 0} 天</b><span>连续打卡（最长 {streak?.best ?? 0} 天）</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t1"><Icon name="target" size={20} /></div>
          <div className="stat-body"><b>{pct(mastered, total)}%</b><span>框架掌握 {mastered} / {total}</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t2"><Icon name="check" size={20} /></div>
          <div className="stat-body"><b>{allN ? pct(allOk, allN) + '%' : '—'}</b><span>累计正确 {allOk} / {allN} 题</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t4"><Icon name="spark" size={20} /></div>
          <div className="stat-body"><b>{Number(genRows?.n || 0)} 句</b><span>已掌握框架可生成的句子</span></div>
        </div>
      </section>

      <section className="stat-row">
        <div className="stat card">
          <div className="stat-ico t1"><Icon name="book" size={20} /></div>
          <div className="stat-body"><b>{Number(vRows?.n || 0)} 条</b><span>念过的变体</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t2"><Icon name="headphone" size={20} /></div>
          <div className="stat-body"><b>{Number(dlgRows?.n || 0)} 次</b><span>情景对话（平均 {dlgRows?.avg != null ? Math.round(Number(dlgRows.avg) * 100) + '%' : '—'}）</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t3"><Icon name="clock" size={20} /></div>
          <div className="stat-body"><b>{todayRow?.minutes ? Number(todayRow.minutes).toFixed(1) + ' 分' : '—'}</b><span>今日学习时长</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t4"><Icon name="review" size={20} /></div>
          <div className="stat-body"><b>{Number(todayRow?.reviews || 0)} 张</b><span>今日复习卡片</span></div>
        </div>
      </section>

      {/* 近 14 天 */}
      <section className="map-section">
        <PageHead title="近 14 天答题量" sub={`柱高 = 当天作答次数，深色段 = 答对。最高一天 ${maxAns} 题。`} />
        <div className="card st-chart">
          {d14.map((d) => {
            const r = dailyMap[d];
            const n = Number(r?.answers || 0);
            const ok = Number(r?.correct || 0);
            const h = Math.round((n / maxAns) * 100);
            const okH = n ? Math.round((ok / n) * h) : 0;
            return (
              <div className="st-col" key={d} title={`${d}：作答 ${n} 题，答对 ${ok} 题`}>
                <div className="st-col-n">{n || ''}</div>
                <div className="st-bar">
                  <span className="st-bar-ok" style={{ height: `${okH}%` }} />
                  <span className="st-bar-all" style={{ height: `${h}%` }} />
                </div>
                <div className={`st-col-d ${d === today ? 'today' : ''}`}>{d.slice(5)}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 热力图 */}
      <section className="map-section">
        <PageHead title="近 12 周学习热力" sub={`每一格是一天，颜色越深当天答得越多。这 84 天里有 ${activeDays} 天动过。`} />
        <div className="card st-heat-card">
          <div className="st-heat">
            {heatCells.map((d, i) => {
              if (!d) return <span className="st-hc pad" key={'p' + i} />;
              const n = heatMap[d] || 0;
              const lv = n === 0 ? 0 : Math.min(4, 1 + Math.floor((n / maxHeat) * 3.99));
              return <span className={`st-hc l${lv}`} key={d} title={`${d}：${n} 题`} />;
            })}
          </div>
          <div className="st-heat-legend">
            <span>少</span><i className="st-hc l0" /><i className="st-hc l1" /><i className="st-hc l2" /><i className="st-hc l3" /><i className="st-hc l4" /><span>多</span>
          </div>
        </div>
      </section>

      {/* 掌握分布 */}
      <section className="map-section">
        <PageHead title="框架掌握分布" sub={`共 ${total} 个框架：已掌握 ${mastered}、练习中 ${learning}、还没动过 ${untouched}。掌握度 = 变体流 25% + 反向理解 25% + 迁移测试 50%。`} />
        <div className="card st-dist">
          <div className="st-dist-bar">
            <span className="d-mastered" style={{ width: `${pct(mastered, total)}%` }} />
            <span className="d-learning" style={{ width: `${pct(learning, total)}%` }} />
            <span className="d-new" style={{ width: `${pct(untouched, total)}%` }} />
          </div>
          <div className="st-dist-legend">
            <span><i className="d-mastered" /> 已掌握 <b>{mastered}</b></span>
            <span><i className="d-learning" /> 练习中 <b>{learning}</b></span>
            <span><i className="d-new" /> 没动过 <b>{untouched}</b></span>
          </div>
        </div>
      </section>

      {/* 阶段完成度 */}
      <section className="map-section">
        <PageHead title="阶段完成度" sub="每个阶段已掌握的框架占本阶框架数的比例。还没内容的阶段标「内容待补」。" />
        <div className="card st-stages">
          {stages.map((s) => (
            <div className="st-stage" key={s.id}>
              <span className="st-stage-code">{s.code}</span>
              <span className="st-stage-name">{s.name}</span>
              <span className="pb st-stage-pb"><span className="pb-fill" style={{ width: `${s.patterns ? pct(s.mastered, s.patterns) : 0}%` }} /></span>
              <em>{s.patterns ? `${s.mastered} / ${s.patterns}` : '内容待补'}</em>
            </div>
          ))}
        </div>
      </section>

      {/* 成就 */}
      <section className="map-section">
        <PageHead title={`成就（已点亮 ${achDone} / ${ACH.length}）`} sub="每一条都按本机真实学习记录现算：达标就亮，不用手动领。" />
        <div className="ach-grid">
          {ACH.map((a) => {
            const done = a.cur >= a.goal;
            const pA = Math.min(100, Math.round((Math.min(a.cur, a.goal) / a.goal) * 100));
            return (
              <div className={`ach card ${done ? 'on' : ''}`} key={a.id}>
                <div className="ach-ico"><Icon name={a.icon} size={18} /></div>
                <div className="ach-body">
                  <b>{a.name}{done && <span className="ach-ok"><Icon name="check" size={12} /> 已点亮</span>}</b>
                  <span>{a.desc}</span>
                  <span className="pb ach-pb"><span className="pb-fill" style={{ width: `${pA}%` }} /></span>
                  <em>{Math.min(a.cur, a.goal)} / {a.goal}</em>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="st-two">
        <section className="map-section">
          <PageHead title="各题型正确率" sub="按答题流水里的题型分。" />
          <div className="card st-kinds">
            {kinds.length === 0 && <div className="st-empty">还没有答题流水。</div>}
            {kinds.map((k) => (
              <div className="st-kind" key={k.kind}>
                <span className="st-kind-name">{KIND_ZH[k.kind] || k.kind}</span>
                <span className="pb st-kind-pb"><span className="pb-fill" style={{ width: `${pct(Number(k.ok || 0), Number(k.n))}%` }} /></span>
                <em>{pct(Number(k.ok || 0), Number(k.n))}%</em>
                <span className="st-kind-n">{k.ok || 0} / {k.n}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="map-section">
          <PageHead title="薄弱项" sub="还没掌握、掌握度最低的框架；以及未订正错题的类型分布。" />
          <div className="card st-weak">
            {weak.length === 0 && <div className="st-empty">还没有练过的框架，练一个就会出现。</div>}
            {weak.map((w) => (
              <button className="st-weak-row" key={w.id} onClick={() => nav({ page: 'framework', unitId: w.id })}>
                <b>{w.en}</b>
                <em>{Math.round(Number(w.mastery) * 100)}% · 练过 {w.attempts} 轮</em>
              </button>
            ))}
            {wrongTop.length > 0 && (
              <div className="st-wrong">
                {wrongTop.map((w) => (
                  <span className="st-wrong-chip" key={w.t}>{w.t} <b>{w.n}</b></span>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
