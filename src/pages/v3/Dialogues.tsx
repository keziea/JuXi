import { useMemo, useState } from 'react';
import { PageProps } from '../../nav';
import { Icon, PageHead } from '../../components/ui';
import { STAGE_SQL, StageRow, useDb } from '../../lib/db';

interface DlgRow {
  id: string;
  stage_id: string;
  title: string;
  scene: string;
  level: string;
  goal: string;
  lines: string;
  stage_code: string;
  stage_name: string;
  stage_seq: number;
  attempts: number;
  best: number | null;
  last_at: string | null;
}

const DLG_SQL = `
SELECT d.id, d.stage_id, d.title, d.scene, d.level, d.goal, d.lines,
       s.code AS stage_code, s.name AS stage_name, s.seq AS stage_seq,
       (SELECT COUNT(*) FROM dialogue_attempts a WHERE a.dialogue_id = d.id) AS attempts,
       (SELECT MAX(score) FROM dialogue_attempts a WHERE a.dialogue_id = d.id) AS best,
       (SELECT at FROM dialogue_attempts a WHERE a.dialogue_id = d.id ORDER BY id DESC LIMIT 1) AS last_at
  FROM dialogues d
  LEFT JOIN stages s ON s.id = d.stage_id`;

export default function Dialogues({ nav, route }: PageProps) {
  const stageFilter = route.unitId || 'all';
  const [kw, setKw] = useState('');

  const { data: stages } = useDb<StageRow>(STAGE_SQL);
  const { data: rows, loading } = useDb<DlgRow>(`${DLG_SQL} ORDER BY s.seq, d.id`);

  const perStage = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of rows) if (r.stage_id) m[r.stage_id] = (m[r.stage_id] || 0) + 1;
    return m;
  }, [rows]);

  const list = useMemo(() => {
    const k = kw.trim().toLowerCase();
    return rows.filter((d) => {
      if (stageFilter !== 'all' && d.stage_id !== stageFilter) return false;
      if (!k) return true;
      return (
        d.title.toLowerCase().includes(k) ||
        (d.scene || '').toLowerCase().includes(k) ||
        (d.goal || '').toLowerCase().includes(k)
      );
    });
  }, [rows, stageFilter, kw]);

  const doneCount = rows.filter((r) => r.attempts > 0).length;
  const stageName = stageFilter === 'all' ? '全部阶段' : stages.find((s) => s.id === stageFilter)?.name || stageFilter;

  return (
    <div className="page">
      <PageHead
        title={`情景对话 · ${stageName}`}
        sub={`${rows.length} 段对话，已经演过 ${doneCount} 段。对方说一句，你从三个说法里挑一句最合适的回应 —— 挑错会告诉你错在哪，挑对才往下走。`}
        action={<button className="btn soft" onClick={() => nav({ page: 'frameworks' })}><Icon name="book" size={16} /> 回框架库</button>}
      />

      <div className="card filter-bar">
        <div className="fb-tabs">
          <button className={`fb-tab ${stageFilter === 'all' ? 'on' : ''}`} onClick={() => nav({ page: 'dialogues' })}>
            全部
          </button>
          {stages.map((s) => (
            <button
              key={s.id}
              className={`fb-tab ${stageFilter === s.id ? 'on' : ''} ${perStage[s.id] ? '' : 'off'}`}
              onClick={() => nav({ page: 'dialogues', unitId: s.id })}
              disabled={!perStage[s.id]}
              title={perStage[s.id] ? `${s.code} ${s.name} · ${perStage[s.id]} 段` : `${s.code} ${s.name} · 内容待补`}
            >
              {s.code}
            </button>
          ))}
        </div>
        <div className="fb-right">
          <input
            className="fb-search"
            placeholder="搜场景：点餐 / 问路 / 打电话"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
          />
        </div>
      </div>

      {loading && <div className="card empty-note">正在读取对话…</div>}
      {!loading && list.length === 0 && (
        <div className="card empty-note">这个阶段还没有对话内容（内容待补）。先到有内容的阶段演一段。</div>
      )}

      <div className="dlg-grid">
        {list.map((d) => {
          let lines: any[] = [];
          try { lines = JSON.parse(d.lines || '[]'); } catch { lines = []; }
          const turns = lines.filter((x) => x.you).length;
          const bestPct = d.best == null ? null : Math.round(Number(d.best) * 100);
          return (
            <div className="card dlg-card" key={d.id}>
              <div className="dlg-top">
                <span className="dlg-stage">{d.stage_code || '—'}</span>
                {d.level && <span className="dlg-level">{d.level}</span>}
                {d.attempts > 0 && <span className="tag ok">已演过 {d.attempts} 次</span>}
              </div>
              <div className="dlg-title">{d.title}</div>
              {d.scene && <div className="dlg-scene"><Icon name="word" size={14} /> {d.scene}</div>}
              {d.goal && <div className="dlg-goal">{d.goal}</div>}
              <div className="dlg-meta">
                <span>共 {lines.length} 句</span>
                <span>轮到你 {turns} 次</span>
                {bestPct != null && <span>最高一次答对 {bestPct}%</span>}
              </div>
              <button className="btn primary lg dlg-go" onClick={() => nav({ page: 'dialogue', unitId: d.id, nonce: Date.now() })}>
                <Icon name="play" size={17} /> {d.attempts > 0 ? '再演一遍' : '开始演'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
