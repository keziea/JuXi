import { PageProps } from '../nav';
import { BUILTIN_UNITS } from '../data/curriculum';
import { dateKeyOffset, fmtMin } from '../lib/check';
import { LEVEL_NAME } from '../lib/srs';
import { newWordsLearnedToday, totalDueCount } from '../lib/vocab';
import { WordProg } from '../types';
import { useStore } from '../state/store';
import { Icon, PageHead, RankBadge } from '../components/ui';

export default function StatsPage({ nav }: PageProps) {
  const { state } = useStore();
  const daily = state.stats.daily;
  const today = new Date();

  let sentences = 0, steps = 0, correct = 0, total = 0, ms = 0;
  for (const d of Object.values(daily)) {
    sentences += d.sentences || 0;
    steps += d.steps || 0;
    correct += d.correct || 0;
    total += d.total || 0;
    ms += d.ms || 0;
  }
  const acc = total ? Math.round((correct / total) * 100) : 0;

  const days = Array.from({ length: 14 }, (_, i) => {
    const key = dateKeyOffset(today, i - 13);
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i - 13);
    return { key, label: `${d.getMonth() + 1}/${d.getDate()}`, stat: daily[key] || { xp: 0, sentences: 0, steps: 0, correct: 0, total: 0, ms: 0 } };
  });
  const goal = state.settings.dailyGoal;
  const maxV = Math.max(goal, ...days.map((d) => d.stat.sentences), 1);

  const lvCounts = [0, 0, 0, 0, 0, 0, 0];
  for (const p of Object.values(state.progress)) {
    if (p.lv >= 1 && p.lv <= 6) lvCounts[p.lv] += 1;
  }
  const tracked = Object.values(state.progress).filter((p) => p.lv >= 1);
  const mastered = tracked.filter((p) => p.lv >= 4).length;
  const maxLv = Math.max(1, ...lvCounts);

  const units = [...BUILTIN_UNITS, ...state.imported];

  const wp = Object.values(state.wordProgress || {}) as WordProg[];
  const wLearned = wp.length;
  const wMastered = wp.filter((p) => (p.stage || 0) >= 5).length;
  const wCorrect = wp.reduce((n, p) => n + (p.correct || 0), 0);
  const wWrong = wp.reduce((n, p) => n + (p.wrong || 0), 0);
  const wAcc = wCorrect + wWrong ? Math.round((wCorrect / (wCorrect + wWrong)) * 100) : 0;
  const wTodayNew = newWordsLearnedToday(state);
  const wDue = totalDueCount(state);

  return (
    <div className="page">
      <PageHead title="学习统计" sub="所有数据只保存在这台电脑上。看到进步，才更容易坚持。" />

      <section className="stat-row">
        <div className="stat card"><div className="stat-ico t1"><Icon name="book" size={20} /></div><div className="stat-body"><b>{sentences}</b><span>累计练句</span></div></div>
        <div className="stat card"><div className="stat-ico t2"><Icon name="target" size={20} /></div><div className="stat-body"><b>{total ? `${acc}%` : '—'}</b><span>累计正确率</span></div></div>
        <div className="stat card"><div className="stat-ico t3"><Icon name="clock" size={20} /></div><div className="stat-body"><b>{fmtMin(Math.round(ms / 1000))}</b><span>投入时间</span></div></div>
        <div className="stat card"><div className="stat-ico t4"><Icon name="flame" size={20} /></div><div className="stat-body"><b>{state.stats.streak || 0} 天</b><span>连续打卡</span></div></div>
      </section>

      <section className="card stats-vocab">
        <div className="sv-head">
          <h3>背单词累计</h3>
          <button className="btn soft sm" onClick={() => nav({ page: 'vocab' })}>去背单词</button>
        </div>
        <div className="sv-grid">
          <div><b>{wLearned}</b><span>学过单词</span></div>
          <div><b>{wMastered}</b><span>已掌握</span></div>
          <div><b>{wTodayNew}</b><span>今日新学</span></div>
          <div><b>{wDue}</b><span>待复习</span></div>
          <div><b>{wCorrect + wWrong ? `${wAcc}%` : '—'}</b><span>单词正确率</span></div>
          <div><b>{wCorrect + wWrong}</b><span>累计作答</span></div>
        </div>
      </section>

      <section className="stats-grid">
        <div className="card chart-card">
          <h3>最近 14 天 · 每天练句数</h3>
          <div className="chart">
            <div className="chart-goal" style={{ bottom: `${(goal / maxV) * 100}%` }}><span>目标 {goal} 句</span></div>
            {days.map((d) => {
              const v = d.stat.sentences;
              return (
                <div className="bar-col" key={d.key} title={`${d.key}：${v} 句 · ${d.stat.steps} 步`}>
                  <div className="bar-track">
                    <div className={`bar-fill ${v >= goal && v > 0 ? 'hit' : ''}`} style={{ height: v > 0 ? `${Math.max(6, (v / maxV) * 100)}%` : '0%' }} />
                  </div>
                  <span className="bar-val">{v > 0 ? v : ''}</span>
                  <span className="bar-label">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card lv-card">
          <h3>记忆等级分布 <small>在学 {tracked.length} 句 · 已稳固 {mastered} 句</small></h3>
          <div className="lv-bars">
            {[1, 2, 3, 4, 5, 6].map((lv) => (
              <div className="lv-row" key={lv}>
                <span className="lv-name">{LEVEL_NAME[lv]}</span>
                <div className="lv-track"><div className="lv-fill" style={{ width: `${(lvCounts[lv] / maxLv) * 100}%` }} /></div>
                <span className="lv-num">{lvCounts[lv]}</span>
              </div>
            ))}
          </div>
          <p className="lv-note">答对一次升一级、复习间隔翻倍；答错降一级，当天重来。</p>
        </div>
      </section>

      <section className="unit-progress">
        <h2 className="sec-title">各讲进度</h2>
        <div className="card up-table">
          {units.map((u) => {
            const learned = u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
            const pct = Math.round((learned / u.sentences.length) * 100);
            const lp = state.lessons[u.id];
            return (
              <button className="up-line" key={u.id} onClick={() => nav({ page: 'unit', unitId: u.id })}>
                <span className="up-title">{u.title}</span>
                <div className="up-bar"><span style={{ width: `${pct}%` }} /></div>
                <span className="up-num">{learned}/{u.sentences.length}</span>
                {lp?.done ? <RankBadge rank={lp.best} size="sm" /> : <span className="up-none">—</span>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}