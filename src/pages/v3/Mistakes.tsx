import { useMemo, useState } from 'react';
import { PageProps } from '../../nav';
import { Icon, PageHead } from '../../components/ui';
import { exec, useDb, useDbOne } from '../../lib/db';
import { localNow } from '../../lib/stats';

interface MRow {
  id: number;
  at: string;
  kind: string | null;
  pattern_id: string | null;
  variant_id: string | null;
  slot_key: string | null;
  my_answer: string | null;
  expected: string | null;
  wrong_type: string | null;
  note: string | null;
  resolved: number;
  resolve_count: number;
  last_at: string | null;
  pat_en: string | null;
  pat_zh: string | null;
  v_pat: string | null;
  dlg_id: string | null;
  dlg_title: string | null;
}

const M_SQL = `
SELECT m.*, p.en AS pat_en, p.zh AS pat_zh, v.pattern_id AS v_pat,
       d.id AS dlg_id, d.title AS dlg_title
  FROM mistakes m
  LEFT JOIN patterns p ON p.id = m.pattern_id
  LEFT JOIN variants v ON v.id = m.variant_id
  LEFT JOIN dialogues d ON d.id = m.variant_id`;

const KIND_ZH: Record<string, string> = {
  dialogue: '对话选项', review: '复习答错', transfer: '迁移未过', reverse: '反向理解', slot: '槽位填词',
  dialog: '对话选项', spell: '拼写', dictation: '听写'
};

export default function Mistakes({ nav }: PageProps) {
  const [tab, setTab] = useState<'open' | 'done' | 'all'>('open');
  const [kind, setKind] = useState('all');
  const [busy, setBusy] = useState(0);

  const { data: rows, reload, loading } = useDb<MRow>(`${M_SQL} ORDER BY m.resolved ASC, m.id DESC`);
  const { data: cnt } = useDbOne<{ open: number; done: number }>(
    'SELECT SUM(CASE WHEN resolved = 0 THEN 1 ELSE 0 END) AS open, SUM(CASE WHEN resolved = 1 THEN 1 ELSE 0 END) AS done FROM mistakes'
  );

  const kinds = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of rows) { const k = r.kind || 'other'; m[k] = (m[k] || 0) + 1; }
    return Object.keys(m).map((k) => ({ k, n: m[k] }));
  }, [rows]);

  const list = useMemo(() => {
    return rows.filter((r) => {
      if (tab === 'open' && r.resolved === 1) return false;
      if (tab === 'done' && r.resolved === 0) return false;
      if (kind !== 'all' && (r.kind || 'other') !== kind) return false;
      return true;
    });
  }, [rows, tab, kind]);

  const openN = Number(cnt?.open || 0);
  const doneN = Number(cnt?.done || 0);

  const resolve = async (r: MRow) => {
    setBusy(r.id);
    try {
      await exec('UPDATE mistakes SET resolved = 1, resolve_count = resolve_count + 1, last_at = ? WHERE id = ?', [localNow(), r.id]);
      reload();
    } finally { setBusy(0); }
  };
  const reopen = async (r: MRow) => {
    setBusy(r.id);
    try { await exec('UPDATE mistakes SET resolved = 0, last_at = ? WHERE id = ?', [localNow(), r.id]); reload(); }
    finally { setBusy(0); }
  };
  const remove = async (r: MRow) => {
    setBusy(r.id);
    try { await exec('DELETE FROM mistakes WHERE id = ?', [r.id]); reload(); }
    finally { setBusy(0); }
  };

  const redo = (r: MRow) => {
    if (r.dlg_id) { nav({ page: 'dialogue', unitId: r.dlg_id, nonce: Date.now() }); return; }
    const pid = r.pattern_id || r.v_pat;
    if (pid) { nav({ page: 'learn-fw', unitId: pid, nonce: Date.now() }); return; }
    nav({ page: 'review3' });
  };

  return (
    <div className="page">
      <PageHead
        title="错题本"
        sub={`做错的地方都收在这儿：对话里挑错的说法、复习时没写出来的句子。共 ${rows.length} 条，未订正 ${openN} 条、已订正 ${doneN} 条。订正不是点一下就算 —— 点「重练」把那一题重新做对，再回来标已订正。`}
        action={<button className="btn soft" onClick={() => nav({ page: 'review3' })}><Icon name="review" size={16} /> 去间隔复习</button>}
      />

      <div className="card filter-bar">
        <div className="fb-tabs">
          <button className={`fb-tab ${tab === 'open' ? 'on' : ''}`} onClick={() => setTab('open')}>未订正 {openN}</button>
          <button className={`fb-tab ${tab === 'done' ? 'on' : ''}`} onClick={() => setTab('done')}>已订正 {doneN}</button>
          <button className={`fb-tab ${tab === 'all' ? 'on' : ''}`} onClick={() => setTab('all')}>全部 {rows.length}</button>
        </div>
        <div className="fb-tabs ms-kinds">
          <button className={`fb-tab ${kind === 'all' ? 'on' : ''}`} onClick={() => setKind('all')}>所有来源</button>
          {kinds.map((x) => (
            <button key={x.k} className={`fb-tab ${kind === x.k ? 'on' : ''}`} onClick={() => setKind(x.k)}>
              {KIND_ZH[x.k] || x.k} {x.n}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="card empty-note">正在读取错题…</div>}
      {!loading && rows.length === 0 && (
        <div className="card empty-note">错题本还是空的。去练一个框架或演一段对话，做错的地方会自动收到这里。</div>
      )}
      {!loading && rows.length > 0 && list.length === 0 && (
        <div className="card empty-note">{tab === 'open' ? '没有未订正的错题了 —— 都清完了。' : '这个筛选条件下没有错题。'}</div>
      )}

      <div className="ms-list">
        {list.map((r) => (
          <div className={`card ms-card ${r.resolved ? 'done' : ''}`} key={r.id}>
            <div className="ms-top">
              <span className={`ms-kind k-${r.kind || 'other'}`}>{KIND_ZH[r.kind || ''] || r.kind || '错题'}</span>
              {r.wrong_type && r.wrong_type !== (KIND_ZH[r.kind || ''] || '') && <span className="ms-wt">{r.wrong_type}</span>}
              {r.resolved === 1 && <span className="tag ok">已订正{r.resolve_count > 1 ? ` ×${r.resolve_count}` : ''}</span>}
              <span className="ms-at">{r.at.slice(0, 16)}</span>
            </div>
            <div className="ms-line">
              <span className="ms-k">正确</span>
              <b className="ms-right">{r.expected || '—'}</b>
            </div>
            <div className="ms-line">
              <span className="ms-k">我写的</span>
              <b className="ms-wrong">{r.my_answer || '（没写出来）'}</b>
            </div>
            {r.note && <div className="ms-note">{r.note}</div>}
            {(r.pat_en || r.dlg_title) && (
              <div className="ms-ref">
                {r.pat_en && (
                  <button className="ms-link" onClick={() => nav({ page: 'framework', unitId: (r.pattern_id || r.v_pat) as string })}>
                    对应框架：{r.pat_en}
                  </button>
                )}
                {r.dlg_title && (
                  <button className="ms-link" onClick={() => nav({ page: 'dialogue', unitId: r.dlg_id as string, nonce: Date.now() })}>
                    对应对话：{r.dlg_title}
                  </button>
                )}
              </div>
            )}
            <div className="ms-btns">
              <button className="btn primary" onClick={() => redo(r)} disabled={busy === r.id}>
                <Icon name="refresh" size={16} /> 重练
              </button>
              {r.resolved === 0 ? (
                <button className="btn soft" onClick={() => resolve(r)} disabled={busy === r.id}>标为已订正</button>
              ) : (
                <button className="btn soft" onClick={() => reopen(r)} disabled={busy === r.id}>移回未订正</button>
              )}
              <button className="btn soft ms-del" onClick={() => remove(r)} disabled={busy === r.id}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
