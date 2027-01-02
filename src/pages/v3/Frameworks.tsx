import { useMemo, useState } from 'react';
import { PageProps } from '../../nav';
import { Icon, PageHead } from '../../components/ui';
import { PATTERN_SQL, PatternRow, STAGE_SQL, StageRow, useDb } from '../../lib/db';

const SRC_LABEL: Record<string, string> = { authored: '精编', auto: '聚类', nce: '新概念', user: '自建' };

/** 把 {slot} 画成小胶囊，读起来像骨架而不是代码 */
function Tpl({ en }: { en: string }) {
  const parts = en.split(/(\{[^}]+\})/g).filter((x) => x !== '');
  return (
    <>
      {parts.map((p, i) =>
        /^\{[^}]+\}$/.test(p) ? (
          <em className="sw" key={i}>{p.slice(1, -1)}</em>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

export default function Frameworks({ nav, route }: PageProps) {
  const stageFilter = route.unitId || 'all';
  const [kw, setKw] = useState('');
  const [onlyTodo, setOnlyTodo] = useState(false);
  const [limit, setLimit] = useState(40);

  const { data: stages } = useDb<StageRow>(STAGE_SQL);
  const { data: rows, loading } = useDb<PatternRow>(
    stageFilter === 'all' ? `${PATTERN_SQL} ORDER BY s.seq, p.seq` : `${PATTERN_SQL} WHERE p.stage_id = ? ORDER BY p.seq`,
    stageFilter === 'all' ? [] : [stageFilter],
    [stageFilter]
  );

  const list = useMemo(() => {
    const k = kw.trim().toLowerCase();
    return rows.filter((p) => {
      if (onlyTodo && p.mastered === 1) return false;
      if (!k) return true;
      return p.en.toLowerCase().includes(k) || p.zh.includes(k) || (p.scene || '').includes(k);
    });
  }, [rows, kw, onlyTodo]);

  const stageName = stageFilter === 'all' ? '全部阶段' : stages.find((s) => s.id === stageFilter)?.name || stageFilter;
  const shown = list.slice(0, limit);

  return (
    <div className="page">
      <PageHead
        title={`框架库 · ${stageName}`}
        sub={`${rows.length} 个框架，按阶段排列。每个框架是一个能换词活用的骨架，点开看槽位和全部变体。`}
        action={<button className="btn soft" onClick={() => nav({ page: 'path' })}><Icon name="chart" size={16} /> 十阶路径</button>}
      />

      <div className="card filter-bar">
        <div className="fb-tabs">
          <button className={`fb-tab ${stageFilter === 'all' ? 'on' : ''}`} onClick={() => nav({ page: 'frameworks' })}>全部</button>
          {stages.map((s) => (
            <button
              key={s.id}
              className={`fb-tab ${stageFilter === s.id ? 'on' : ''} ${s.patterns === 0 ? 'off' : ''}`}
              onClick={() => nav({ page: 'frameworks', unitId: s.id })}
              disabled={s.patterns === 0}
            >
              {s.code}
            </button>
          ))}
        </div>
        <div className="fb-right">
          <input
            className="fb-search"
            placeholder="搜框架：my name / 问时间 / 点餐"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
          />
          <label className="fb-check">
            <input type="checkbox" checked={onlyTodo} onChange={(e) => setOnlyTodo(e.target.checked)} />
            只看没掌握的
          </label>
        </div>
      </div>

      {loading && <div className="card empty-note">正在读取框架…</div>}
      {!loading && list.length === 0 && <div className="card empty-note">这个筛选条件下没有框架，换个阶段或清空搜索。</div>}

      <div className="fw-grid">
        {shown.map((p) => {
          const pct = Math.round(Number(p.mastery || 0) * 100);
          return (
            <button className="card fw-card" key={p.id} onClick={() => nav({ page: 'framework', unitId: p.id })}>
              <div className="fw-top">
                <span className="fw-stage">{p.stage_code}</span>
                <span className={`fw-src ${p.source}`}>{SRC_LABEL[p.source] || p.source}</span>
                {p.mastered === 1 && <span className="tag ok">已掌握</span>}
              </div>
              <div className="fw-en"><Tpl en={p.en} /></div>
              <div className="fw-zh"><Tpl en={p.zh} /></div>
              <div className="fw-meta">
                <span>{p.variant_count} 条变体</span>
                {p.scene && <span className="fw-scene">{p.scene}</span>}
              </div>
              <div className="fw-bar"><span className="pb"><span className="pb-fill" style={{ width: `${pct}%` }} /></span><em>{pct}%</em></div>
            </button>
          );
        })}
      </div>

      {list.length > shown.length && (
        <div className="load-more">
          <button className="btn soft" onClick={() => setLimit((n) => n + 40)}>再看 40 个（还有 {list.length - shown.length} 个）</button>
        </div>
      )}
    </div>
  );
}
