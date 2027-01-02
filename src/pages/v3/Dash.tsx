import { useEffect, useMemo, useState } from 'react';
import { PageProps } from '../../nav';
import { Icon, PageHead, Ring } from '../../components/ui';
import {
  STAGE_SQL, SUMMARY_SQL, StageRow, SummaryRow, backupNow, dbInfo, todayStr, useDb, useDbOne
} from '../../lib/db';
import type { DbInfoResult } from '../../vite-env';

const GREET = (h: number) => (h < 6 ? '夜深了' : h < 11 ? '早上好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好');
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

export default function Dash({ nav }: PageProps) {
  const info = useDbOne<{ target: string }>("SELECT value AS target FROM settings WHERE key='dailyTarget'");
  const target = Math.max(20, Number(info.data?.target || 60));
  const today = todayStr();

  const { data: stages } = useDb<StageRow>(STAGE_SQL);
  const { data: sumRows, reload } = useDb<SummaryRow>(SUMMARY_SQL, [], [today]);
  const sum = sumRows[0];
  const { data: todayRow } = useDb<{ answers: number; correct: number }>(
    'SELECT answers, correct FROM daily_stats WHERE date = ?', [today], [today]
  );
  const { data: todayLog } = useDb<{ n: number; k: number }>(
    "SELECT COUNT(*) AS n, SUM(CASE WHEN correct=1 THEN 1 ELSE 0 END) AS k FROM answer_log WHERE substr(at,1,10) = ?", [today], [today]
  );
  const { data: diaRows } = useDb<{ n: number }>(
    'SELECT COUNT(*) AS n FROM dialogue_attempts WHERE substr(at,1,10) = ?', [today], [today]
  );
  const { data: diaAll } = useDb<{ n: number }>('SELECT COUNT(*) AS n FROM dialogues');
  const { data: msRows } = useDb<{ n: number }>('SELECT COUNT(*) AS n FROM mistakes WHERE resolved = 0');
  const diaToday = Number(diaRows[0]?.n || 0);
  const msOpen = Number(msRows[0]?.n || 0);

  const [db, setDb] = useState<DbInfoResult | null>(null);
  const [bk, setBk] = useState<string>('');
  const [checking, setChecking] = useState(false);
  const doCheck = async () => {
    setChecking(true);
    setDb(await dbInfo());
    setChecking(false);
  };
  const doBackup = async () => {
    try {
      const r = await backupNow('manual');
      setBk(r ? `已备份 ${r.path}（${(r.bytes / 1024).toFixed(0)} KB）` : '备份未完成');
      reload();
    } catch (e: any) { setBk('备份失败：' + (e?.message || e)); }
    doCheck();
  };
  useEffect(() => { doCheck(); }, []);

  const cur = useMemo(() => {
    if (!stages.length) return null;
    const touched = stages.filter((s) => s.touched > 0);
    const last = touched[touched.length - 1];
    return last || stages.find((s) => s.patterns > 0) || stages[0];
  }, [stages]);

  const doneToday = Number(todayLog[0]?.n || todayRow[0]?.answers || 0);
  const accToday = doneToday ? Math.round((Number(todayLog[0]?.k || todayRow[0]?.correct || 0) / doneToday) * 100) : 0;
  const patternsInStage = cur?.patterns || 0;
  const masteredInStage = cur?.mastered || 0;
  const stagePct = patternsInStage ? Math.round((masteredInStage / patternsInStage) * 100) : 0;

  // 今日四件事：新框架 2 / 变体 30 / 复习 due / 对话 1（M3）
  const needNew = Math.min(2, Math.max(0, patternsInStage - masteredInStage));
  const needVar = Math.max(0, Math.round(target * 0.5));
  const due = Number(sum?.due || 0);

  const tasks = [
    { key: 'new', icon: 'book' as const, name: '新框架', n: `${needNew} 个`, note: cur ? `${cur.code} ${cur.name} · 一次只学一个骨架` : '等待内容种子', to: { page: 'frameworks' as const }, ratio: needNew ? 0 : 1, cta: '挑框架' },
    { key: 'var', icon: 'check' as const, name: '变体流', n: `${needVar} 条`, note: '同一骨架换词、换人、换场景，连着说顺', to: { page: 'frameworks' as const }, ratio: 0, cta: '去练' },
    { key: 'rev', icon: 'review' as const, name: '旧内容复习', n: `${due} 条`, note: due ? `按记忆曲线到期，先把快忘的捞回来${msOpen ? ` · 错题本还有 ${msOpen} 条未订正` : ''}` : (msOpen ? `今天没有到期卡片 · 错题本还有 ${msOpen} 条未订正` : '今天没有到期内容'), to: { page: 'review3' as const }, ratio: due ? 0 : 1, cta: due ? '去复习' : '看看计划' },
    { key: 'dia', icon: 'headphone' as const, name: '情景对话', n: `${diaToday} / 1 段`, note: diaToday ? '今天演过了，还想练就再演一段' : `挑一段场景演一遍，把学过的框架用出去${diaAll[0] ? `（共 ${diaAll[0].n} 段）` : ''}`, to: { page: 'dialogues' as const }, ratio: diaToday ? 1 : 0, cta: diaToday ? '再演一段' : '去演' }
  ];

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-bg" aria-hidden="true"><span className="orb o1" /><span className="orb o2" /><span className="orb o3" /></div>
        <div className="hero-main">
          <div className="hero-kicker">
            {new Date().getMonth() + 1} 月 {new Date().getDate()} 日 · 星期{WEEK[new Date().getDay()]} · 框架化架构 v3
          </div>
          <h1>{GREET(new Date().getHours())}，今天只练一个骨架，把它练成嘴上的习惯。</h1>
          <p className="hero-sub">
            {cur
              ? `当前在 ${cur.code}「${cur.name}」：这一阶 ${patternsInStage} 个框架、${cur.variants} 条变体，已掌握 ${masteredInStage} 个。`
              : '内容种子还没建好，先到设置页检查数据库。'}
            {sum && sum.answers > 0 ? ` 累计答过 ${sum.answers} 题，正确 ${sum.correct} 题。` : ''}
          </p>
          <div className="hero-actions">
            <button className="btn light lg" onClick={() => nav({ page: 'frameworks' })}>
              <Icon name="play" size={18} /> 开始今天的框架
            </button>
            <button className="btn glass lg" onClick={() => nav({ page: 'path' })}>
              <Icon name="chart" size={18} /> 看十阶路径
            </button>
          </div>
        </div>
        <div className="hero-ring">
          <Ring value={target ? Math.min(1, doneToday / target) : 0} size={148} stroke={12} track="rgba(255,255,255,.18)" color="#F5C56B">
            <div className="hero-ring-num"><b>{doneToday}</b><span>/ {target} 题</span></div>
          </Ring>
          <div className="hero-ring-label">今日完成</div>
        </div>
      </section>

      <section className="stat-row">
        <div className="stat card">
          <div className="stat-ico t1"><Icon name="book" size={20} /></div>
          <div className="stat-body"><b>{sum?.patterns ?? '—'}</b><span>框架总数</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t2"><Icon name="target" size={20} /></div>
          <div className="stat-body"><b>{sum?.mastered ?? 0}</b><span>已掌握框架</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t3"><Icon name="flame" size={20} /></div>
          <div className="stat-body"><b>{sum?.streak ?? 0} 天</b><span>连续打卡</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t4"><Icon name="star" size={20} /></div>
          <div className="stat-body"><b>{doneToday ? `${accToday}%` : '—'}</b><span>今日正确率</span></div>
        </div>
      </section>

      <section className="map-section">
        <PageHead
          title="今日四件事"
          sub={`今日目标 ${target} 题（设置里可改）。先练新骨架，再用变体把它变活，最后复习快忘的、进对话演一遍。`}
          action={<button className="btn soft" onClick={() => nav({ page: 'path' })}>全部阶段 <Icon name="right" size={16} /></button>}
        />
        <div className="task-list">
          {tasks.map((t) => (
            <div className="task-line card" key={t.key}>
              <div className="task-ico"><Icon name={t.icon} size={20} /></div>
              <div className="task-main">
                <div className="task-title"><b>{t.name}</b><em>{t.n}</em></div>
                <div className="task-note">{t.note}</div>
              </div>
              <div className="task-bar"><span className="pb"><span className="pb-fill" style={{ width: `${Math.round(Math.min(1, t.ratio) * 100)}%` }} /></span></div>
              <button className={`btn ${t.ratio >= 1 ? 'soft' : 'primary'}`} onClick={() => nav(t.to)}>{t.cta} <Icon name="right" size={16} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="map-section">
        <PageHead
          title="十阶路径"
          sub="十个阶段一路推上去。每个阶段的验收标准是「能用这一阶的框架把事办成」，不是「背完多少句」。"
        />
        <div className="stage-strip">
          {stages.map((s) => {
            const pct = s.patterns ? Math.round((s.mastered / s.patterns) * 100) : 0;
            const isCur = cur && cur.id === s.id;
            return (
              <button
                key={s.id}
                className={`stage-line ${pct >= 100 ? 'done' : ''} ${isCur ? 'on' : ''}`}
                onClick={() => nav({ page: 'frameworks', unitId: s.id })}
              >
                <span className="sl-badge">{s.code}</span>
                <span className="sl-main">
                  <span className="sl-title">{s.name}<em>{s.cefr}</em>{isCur && <span className="tag ok">当前</span>}</span>
                  <span className="sl-sub">{s.title}</span>
                </span>
                <span className="sl-prog">
                  <span className="pb"><span className="pb-fill" style={{ width: `${pct}%` }} /></span>
                  <em>{s.mastered} / {s.patterns} 框架 · {s.variants} 变体</em>
                </span>
                <Icon name="right" size={16} />
              </button>
            );
          })}
        </div>
      </section>

      <section className="map-section">
        <PageHead
          title="数据体检"
          sub="数据全部落在本机 SQLite 文件里，断网可用；换机器用备份文件带走即可。"
          action={<button className="btn soft" onClick={doCheck}>{checking ? '检查中…' : '重新检查'}</button>}
        />
        <div className="card db-card">
          {db && !db.ok && <div className="db-bad">数据库没起来：{db.error}</div>}
          {db && db.ok && (
            <>
              <div className="db-grid">
                <div><span>存储引擎</span><b>SQLite (WASM)</b></div>
                <div><span>库文件</span><b className="db-path" title={db.path}>{db.path}</b></div>
                <div><span>文件大小</span><b>{((db.size || 0) / 1024 / 1024).toFixed(2)} MB</b></div>
                <div><span>结构版本</span><b>v{db.schema}</b></div>
                <div><span>内容种子</span><b>{db.seedVersion || '无'}{db.seedAt ? ` · ${db.seedAt}` : ''}</b></div>
                <div><span>旧数据迁移</span><b>{db.migratedAt || '未跑'}</b></div>
              </div>
              <div className="db-counts">
                {Object.entries(db.counts || {}).map(([k, v]) => (
                  <span className="db-chip" key={k}>{k} <b>{v}</b></span>
                ))}
              </div>
              <div className="db-foot">
                <button className="btn primary" onClick={doBackup}>立即备份一份</button>
                <span className="db-note">{bk || '备份落在「文档\\Luming\\backups」，文件名带时间戳，可随时回填。'}</span>
              </div>
            </>
          )}
          {!db && <div className="db-note">正在检查…</div>}
        </div>
      </section>
    </div>
  );
}
