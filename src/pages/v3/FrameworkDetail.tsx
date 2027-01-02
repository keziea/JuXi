import { useMemo } from 'react';
import { PageProps } from '../../nav';
import { Icon, PageHead } from '../../components/ui';
import { useDb, useDbOne } from '../../lib/db';
import { useSay } from '../../lib/useSay';

interface SlotRow { key: string; type: string; zh: string; en_label: string; example: string; alternatives: string; note: string }
interface VarRow { id: string; seq: number; dimension: string; en: string; zh: string; tag: string; slot_values: string }
interface PatRow { id: string; en: string; zh: string; scene: string; tip: string; chunk_note: string; source: string; stage_code: string; stage_name: string; stage_seq: number; variant_count: number }

const DIM: Record<string, { name: string; note: string }> = {
  slot: { name: '换填词', note: '同一个空，换成别的词 —— 先把骨架用熟' },
  person: { name: '换人称', note: '主语换成他/她/他们 —— 动词跟着变形' },
  scene: { name: '换场景', note: '加礼貌语、加场合 —— 同一句话在不同场合说' }
};
const TYPE_ZH: Record<string, string> = {
  person_name: '人名', place: '地点', time: '时间', number: '数字', feeling: '状态形容词',
  thing: '名词', food: '吃的东西', verb_phrase: '动词短语', custom: '自定义'
};
const SRC: Record<string, string> = { authored: '精编框架', auto: '由旧课程聚类', nce: '新概念', user: '自建' };

function Skeleton({ en }: { en: string }) {
  const parts = en.split(/(\{[^}]+\})/g).filter((x) => x !== '');
  return (
    <span className="sk">
      {parts.map((p, i) =>
        /^\{[^}]+\}$/.test(p) ? <b className="sk-slot" key={i}>{p}</b> : <span key={i}>{p}</span>
      )}
    </span>
  );
}

export default function FrameworkDetail({ nav, route, back }: PageProps) {
  const id = route.unitId || '';
  const say = useSay();
  const { data: pat } = useDbOne<PatRow>(
    `SELECT p.id,p.en,p.zh,p.scene,p.tip,p.chunk_note,p.source,
            s.code AS stage_code, s.name AS stage_name, s.seq AS stage_seq,
            (SELECT COUNT(*) FROM variants v WHERE v.pattern_id=p.id) AS variant_count
       FROM patterns p JOIN stages s ON s.id=p.stage_id WHERE p.id=?`, [id]
  );
  const { data: slots } = useDb<SlotRow>(
    'SELECT key,type,zh,en_label,example,alternatives,note FROM pattern_slots WHERE pattern_id=? ORDER BY seq', [id]
  );
  const { data: vars } = useDb<VarRow>(
    'SELECT id,seq,dimension,en,zh,tag,slot_values FROM variants WHERE pattern_id=? ORDER BY dimension, seq', [id]
  );

  const groups = useMemo(() => {
    const m: Record<string, VarRow[]> = { slot: [], person: [], scene: [] };
    for (const v of vars) (m[v.dimension] || m.slot).push(v);
    return m;
  }, [vars]);

  if (!pat) return <div className="page"><div className="card empty-note">框架不存在或已被移除。</div></div>;

  const dims = (['slot', 'person', 'scene'] as const).filter((d) => groups[d].length > 0);

  return (
    <div className="page">
      <PageHead
        title={`${pat.stage_code} · ${pat.stage_name}`}
        sub={`${SRC[pat.source] || pat.source} · ${pat.variant_count} 条变体 · 三维度：${dims.map((d) => DIM[d].name).join(' / ') || '待补'}`}
        action={<button className="btn soft" onClick={() => back()}>返回框架库</button>}
      />

      <section className="card fw-hero">
        <div className="fh-en"><Skeleton en={pat.en} /></div>
        <div className="fh-zh">{pat.zh}</div>
        {pat.scene && <div className="fh-scene"><Icon name="word" size={15} /> {pat.scene}</div>}
        <div className="fh-actions">
          <button className="btn primary lg" onClick={() => nav({ page: 'learn-fw', unitId: pat.id, nonce: Date.now() })}>
            <Icon name="play" size={18} /> 开始练这个框架（五步）
          </button>
          <button className="btn soft lg" onClick={() => say(pat.en.replace(/\{[^}]+\}/g, slots[0]?.example || ''))}>
            <Icon name="sound" size={18} /> 听一遍
          </button>
          <span className="fh-tip">变体流 → 反向理解 → 迁移测试 一屏走完，结果直接写进掌握度和复习计划。</span>
        </div>
      </section>

      {pat.tip && (
        <section className="card fw-note">
          <h3>这个骨架怎么用</h3>
          <p>{pat.tip}</p>
          {pat.chunk_note && <p className="fw-chunk">{pat.chunk_note}</p>}
        </section>
      )}

      <section className="map-section">
        <PageHead title="槽位" sub="骨架里能换的位置。填错类型会被指出来 —— 比如该填人名的地方填了地点，会告诉你这个空要人名、并给一个正确示例。" />
        <div className="slot-table">
          {slots.map((s) => (
            <div className="card slot-row" key={s.key}>
              <span className="slot-key">{`{${s.key}}`}</span>
              <span className="slot-type">{TYPE_ZH[s.type] || s.type}</span>
              <span className="slot-ex">{s.example}</span>
              <span className="slot-alt">{s.alternatives || '—'}</span>
              {s.note && <span className="slot-note">{s.note}</span>}
            </div>
          ))}
          {slots.length === 0 && <div className="card empty-note">这个框架没有槽位（固定句），只练整句。</div>}
        </div>
      </section>

      <section className="map-section">
        <PageHead title={`变体 · ${vars.length} 条`} sub="同一个骨架，换词 / 换人 / 换场景各来一遍，练到不用想就能说出来。" />
        <div className="var-groups">
          {dims.map((d) => (
            <div className="card var-group" key={d}>
              <div className="vg-head">
                <b>{DIM[d].name}</b>
                <span>{DIM[d].note}</span>
                <em>{groups[d].length} 条</em>
              </div>
              <div className="vg-list">
                {groups[d].map((v) => (
                  <div className="vg-line" key={v.id}>
                    <button className="vg-say" onClick={() => say(v.en)} title="朗读"><Icon name="sound" size={15} /></button>
                    <span className="vg-en">{v.en}</span>
                    <span className="vg-zh">{v.zh}</span>
                    {v.tag && <span className="vg-tag">{v.tag}</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="map-section">
        <PageHead title="五步闭环" sub="这个框架从「看得懂」到「会用来办事」要走五步，任一步没过，掌握度就上不去。" />
        <div className="card step-five">
          {[
            ['1', '框架呈现', '看骨架、听一遍、认槽位', '已可用'],
            ['2', '变体流', '同骨架连念 10 条以上，念到不用想', '已可用'],
            ['3', '反向理解', '看中文，写出完整英文句', '已可用'],
            ['4', '迁移测试', '换一个没练过的新词，自己造一句', '已可用'],
            ['5', '混合巩固', '和旧框架混着来，按记忆曲线复习', '已可用']
          ].map(([n, t, d, st]) => (
            <div className="sf-row" key={n}>
              <i>{n}</i>
              <b>{t}</b>
              <span>{d}</span>
              <em className={st === '已可用' ? 'ok' : ''}>{st}</em>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
