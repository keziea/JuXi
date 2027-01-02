import { PageProps } from '../../nav';
import { Icon, PageHead } from '../../components/ui';
import { STAGE_SQL, StageRow, useDb } from '../../lib/db';

export default function PathMap({ nav }: PageProps) {
  const { data: stages, loading } = useDb<StageRow>(STAGE_SQL);
  const total = stages.reduce((n, s) => n + s.patterns, 0);
  const totalVar = stages.reduce((n, s) => n + s.variants, 0);
  const totalDone = stages.reduce((n, s) => n + s.mastered, 0);

  return (
    <div className="page">
      <PageHead
        title="十阶学习路径"
        sub={`${stages.length} 个阶段 · ${total} 个框架 · ${totalVar} 条变体 · 已掌握 ${totalDone} 个。每个阶段都以「能办成一类事」为验收，不是以背完多少句。`}
        action={<button className="btn soft" onClick={() => nav({ page: 'dashboard' })}><Icon name="home" size={16} /> 回今日学习</button>}
      />

      {loading && <div className="card empty-note">正在读取阶段…</div>}

      <div className="path-list">
        {stages.map((s, i) => {
          const pct = s.patterns ? Math.round((s.mastered / s.patterns) * 100) : 0;
          const empty = s.patterns === 0;
          return (
            <div className={`card path-card ${empty ? 'is-empty' : ''}`} key={s.id}>
              <div className="pc-left">
                <div className="pc-badge">{s.code}</div>
                <div className="pc-line" data-last={i === stages.length - 1 ? '1' : '0'} />
              </div>
              <div className="pc-body">
                <div className="pc-head">
                  <h3>
                    {s.name}
                    <em>{s.cefr}</em>
                    {empty && <span className="tag">内容待补</span>}
                    {pct >= 100 && <span className="tag ok">已达标</span>}
                  </h3>
                  <span className="pc-count">{s.patterns} 框架 · {s.variants} 变体</span>
                </div>
                <p className="pc-title">{s.title}</p>
                <p className="pc-goal"><b>验收：</b>{s.goal}</p>
                <div className="pc-foot">
                  <span className="pb"><span className="pb-fill" style={{ width: `${pct}%` }} /></span>
                  <span className="pc-pct">{s.mastered} / {s.patterns} 已掌握</span>
                  <button className="btn soft" onClick={() => nav({ page: 'frameworks', unitId: s.id })} disabled={empty}>
                    {empty ? '暂无框架' : '进入这一阶'} <Icon name="right" size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
