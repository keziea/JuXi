import { useEffect, useMemo, useRef, useState } from 'react';
import { PageProps } from '../../nav';
import { Icon } from '../../components/ui';
import TypeArea from '../../components/TypeArea';
import { execTx, useDb, useDbOne } from '../../lib/db';
import { dailyOps, mistakeOp, streakOps } from '../../lib/stats';
import { useSay } from '../../lib/useSay';

/* ── 类型 ─────────────────────────────────────────────── */
interface PatRow { id: string; en: string; zh: string; scene: string; tip: string; stage_code: string; stage_name: string }
interface SlotRow { key: string; type: string; zh: string; example: string; alternatives: string; note: string }
interface VarRow { id: string; seq: number; dimension: string; en: string; zh: string; slot_values: string; tag: string }

const TYPE_ZH: Record<string, string> = {
  person_name: '人名', place: '地点', time: '时间', number: '数字', feeling: '状态',
  thing: '名词', food: '吃的东西', verb_phrase: '动作', custom: '词',
  clause: '一句话', person: '人物', opinion: '看法'
};

/* ── 判定工具：忽略大小写、标点、多余空格 ───────────────── */
const norm = (s: string) =>
  (s || '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[.,!?;:"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const nowStr = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
const todayKey = () => nowStr().slice(0, 10);
const afterDays = (n: number) => {
  const d = new Date(Date.now() + n * 86400000);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

/** 骨架去掉槽位后剩下的关键词（用于迁移测试的宽松判定） */
function skeletonTokens(en: string, dropValue: string) {
  return norm(en.replace(/\{[^}]+\}/g, ' '))
    .split(' ')
    .filter((w) => w && !norm(dropValue).split(' ').includes(w));
}

const STEP_NAMES = ['框架呈现', '变体流', '反向理解', '迁移测试', '结账'];

export default function FrameworkLearn({ nav, route, back }: PageProps) {
  const id = route.unitId || '';
  const say = useSay();

  const { data: pat } = useDbOne<PatRow>(
    `SELECT p.id,p.en,p.zh,p.scene,p.tip,s.code AS stage_code,s.name AS stage_name
       FROM patterns p JOIN stages s ON s.id=p.stage_id WHERE p.id=?`, [id]
  );
  const { data: slots } = useDb<SlotRow>(
    'SELECT key,type,zh,example,alternatives,note FROM pattern_slots WHERE pattern_id=? ORDER BY seq', [id]
  );
  const { data: vars } = useDb<VarRow>(
    'SELECT id,seq,dimension,en,zh,slot_values,tag FROM variants WHERE pattern_id=? ORDER BY dimension, seq', [id]
  );
  const { data: prog, reload: reloadProg } = useDb<{ variant_flow: number; reverse_understand: number; transfer: number; mastery: number; mastered: number }>(
    'SELECT variant_flow,reverse_understand,transfer,mastery,mastered FROM pattern_progress WHERE pattern_id=?', [id]
  );

  const [step, setStep] = useState(0);
  const [flowDone, setFlowDone] = useState(0);
  const [revIdx, setRevIdx] = useState(0);
  const [revWant, setRevWant] = useState('');
  const [revMsg, setRevMsg] = useState('');
  const [revOK, setRevOK] = useState(0);
  const [revAll, setRevAll] = useState(0);
  const [trNew, setTrNew] = useState('');
  const [trInput, setTrInput] = useState('');
  const [trMsg, setTrMsg] = useState('');
  const [trPass, setTrPass] = useState(false);
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const fw = pat;
  const mainSlot = slots[0];
  const slotKey = mainSlot?.key || '';

  // 变体池：优先各维度都取，最多 12 条
  const flowList = useMemo(() => vars.slice(0, 12), [vars]);
  const revList = useMemo(() => {
    const pick = [...vars];
    // 反向理解取 5 条，覆盖不同维度
    const out: VarRow[] = [];
    for (const dim of ['slot', 'person', 'scene']) {
      const one = pick.find((v) => v.dimension === dim && !out.includes(v));
      if (one) out.push(one);
    }
    for (const v of pick) {
      if (out.length >= 5) break;
      if (!out.includes(v)) out.push(v);
    }
    return out.slice(0, 5);
  }, [vars]);

  // 迁移测试：用槽位里「变体没出现过」的值
  const transferValue = useMemo(() => {
    if (!mainSlot) return '';
    const used = new Set(vars.map((v) => norm(slotValueOf(v, slotKey))));
    const cands = (mainSlot.alternatives || '').split(',').map((x) => x.trim()).filter(Boolean);
    const fresh = cands.find((c) => !used.has(norm(c)));
    return fresh || cands[0] || mainSlot.example || '';
  }, [vars, mainSlot, slotKey]);

  useEffect(() => { setTrNew(transferValue); }, [transferValue]);

  useEffect(() => {
    if (step === 1 && flowList[flowDone]) say(flowList[flowDone].en);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, flowDone]);

  useEffect(() => {
    if (step === 2) inputRef.current?.focus();
  }, [step, revIdx]);

  const cur = revList[revIdx];

  /* ── 结账：把这一轮结果写进库 ─────────────────────────── */
  const finish = async (opts?: { transfer?: boolean }) => {
    if (!fw || saved) return;
    // 注意：迁移测试那一关的 trPass 是同一个回调里刚 set 的，闭包里还是旧值，
    // 所以由调用方把这一关的真实结果显式传进来，别读 state。
    const transferOK = opts?.transfer ?? trPass;
    const flowScore = Math.min(1, flowDone / Math.max(1, Math.min(10, flowList.length)));
    const revScore = revAll ? revOK / revAll : 0;
    const transferScore = transferOK ? 1 : 0;
    const at = nowStr();
    const ops: { sql: string; params: (string | number | null)[] }[] = [
      {
        sql: `INSERT INTO pattern_progress(pattern_id,variant_flow,reverse_understand,transfer,attempts,correct,last_at,unlocked)
              VALUES(?,?,?,?,?,?,?,1)
              ON CONFLICT(pattern_id) DO UPDATE SET
                variant_flow=MAX(variant_flow,excluded.variant_flow),
                reverse_understand=MAX(reverse_understand,excluded.reverse_understand),
                transfer=MAX(transfer,excluded.transfer),
                attempts=attempts+excluded.attempts,
                correct=correct+excluded.correct,
                last_at=excluded.last_at,
                unlocked=1`,
        params: [fw.id, flowScore, revScore, transferScore, revAll + 1, revOK + transferScore, at]
      },
      {
        sql: `UPDATE pattern_progress
                 SET mastered = CASE WHEN mastery >= 0.8 AND transfer >= 0.6 THEN 1 ELSE mastered END
               WHERE pattern_id = ?`,
        params: [fw.id]
      },
      {
        sql: `INSERT INTO srs_cards(item_type,item_id,ease,interval_days,reps,lapses,due_at,last_at,state)
              VALUES('pattern',?,2.5,1,1,0,?,?, 'learning')
              ON CONFLICT(item_type,item_id) DO UPDATE SET
                reps=reps+1,
                interval_days=CASE WHEN reps=0 THEN 1 WHEN reps=1 THEN 3 ELSE MIN(interval_days*2.2,60) END,
                due_at=excluded.due_at, last_at=excluded.last_at, state='review'`,
        params: [fw.id, afterDays(1), at]
      },
      ...flowList.slice(0, flowDone).map((v) => ({
        sql: `INSERT INTO variant_progress(variant_id, pattern_id, flow_done, attempts, correct, last_at)
              VALUES(?,?,1,1,1,?)
              ON CONFLICT(variant_id) DO UPDATE SET flow_done = 1, attempts = attempts + 1, correct = correct + 1, last_at = excluded.last_at`,
        params: [v.id, fw.id, at] as (string | number | null)[]
      })),
      ...dailyOps({ answers: revAll + 1, correct: revOK + transferScore, newVariants: flowDone, kind: { pattern: 1 } }),
      ...streakOps()
    ];
    await execTx(ops);
    setSaved(true);
    setStep(4);
    reloadProg();
  };

  if (!fw) return <div className="page"><div className="card empty-note">框架不存在。</div></div>;

  const mastery = Number(prog[0]?.mastery || 0);

  return (
    <div className="page learn-page">
      <header className="learn-head">
        <button className="btn soft" onClick={() => back()}>退出</button>
        <div className="lh-mid">
          <div className="lh-title">{fw.stage_code} · {fw.stage_name}{fw.scene ? ` · ${fw.scene}` : ''}</div>
          <div className="lh-steps">
            {STEP_NAMES.map((n, i) => (
              <span key={n} className={`lh-step ${i === step ? 'on' : ''} ${i < step ? 'done' : ''}`}>
                <i>{i + 1}</i>{n}
              </span>
            ))}
          </div>
        </div>
        <div className="lh-mastery">
          掌握度 <b>{prog[0] ? `${Math.round(mastery * 100)}%` : '未练'}</b>
          {prog[0]?.mastered === 1 && <span className="tag ok">已掌握</span>}
        </div>
      </header>

      <div className="lc-body">
      {/* 1 框架呈现 */}
      {step === 0 && (
        <section className="card learn-card">
          <div className="lc-en">{fw.en.split(/(\{[^}]+\})/g).filter(Boolean).map((p, i) => /^\{/.test(p) ? <em className="sk-slot" key={i}>{p}</em> : <span key={i}>{p}</span>)}</div>
          <div className="lc-zh">{fw.zh}</div>
          {fw.tip && <p className="lc-tip">{fw.tip}</p>}
          {mainSlot && (
            <div className="lc-slot">
              <span className="lc-slot-k">{`{${mainSlot.key}}`}</span>
              <span className="lc-slot-t">{TYPE_ZH[mainSlot.type] || mainSlot.type}</span>
              <span className="lc-slot-e">例如 {mainSlot.example}</span>
              {mainSlot.note && <span className="lc-slot-n">{mainSlot.note}</span>}
            </div>
          )}
          <div className="lc-actions">
            <button className="btn soft lg" onClick={() => say(fw.en.replace(/\{[^}]+\}/g, mainSlot?.example || ''))}>
              <Icon name="sound" size={18} /> 听一遍
            </button>
            <button className="btn primary lg" onClick={() => setStep(1)}>
              看懂了，开始练变体 <Icon name="right" size={17} />
            </button>
          </div>
        </section>
      )}

      {/* 2 变体流 */}
      {step === 1 && flowList[flowDone] && (
        <section className="card learn-card">
          <div className="lc-progress">变体流 · 第 {flowDone + 1} / {flowList.length} 条</div>
          <div className="lc-en">{flowList[flowDone].en}</div>
          <div className="lc-zh">{flowList[flowDone].zh}</div>
          <div className="lc-tagline">{flowList[flowDone].tag || '同骨架'}</div>
          <p className="lc-tip">先听一遍，跟着念两遍，念顺了就往下走 —— 这一关只求顺口，不判错。</p>
          <div className="lc-actions">
            <button className="btn soft lg" onClick={() => say(flowList[flowDone].en)}>
              <Icon name="sound" size={18} /> 再听一遍
            </button>
            <button
              className="btn primary lg"
              onClick={() => {
                const n = flowDone + 1;
                setFlowDone(n);
                if (n >= flowList.length) setStep(2);
              }}
            >
              念顺了，下一条 <Icon name="right" size={17} />
            </button>
          </div>
        </section>
      )}

      {/* 3 反向理解 */}
      {step === 2 && cur && (
        <section className="card learn-card">
          <div className="lc-progress">反向理解 · 第 {revIdx + 1} / {revList.length} 条 · 看中文写英文</div>
          <div className="lc-zh big">{cur.zh}</div>
          <div className="lc-hint">骨架：{fw.en.replace(/\{[^}]+\}/g, '____')}</div>
          <TypeArea
            ref={inputRef}
            value={revWant}
            onChange={(e) => setRevWant(e.target.value)}
            hint="在这里写下完整英文句子，回车判定"
            rows={2}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey) return;
              e.preventDefault();
              const ok = norm(revWant) === norm(cur.en);
              setRevAll((n) => n + 1);
              if (ok) { setRevOK((n) => n + 1); setRevMsg('对了。'); }
              else {
                setRevMsg(`差一点。正确写法：${cur.en}`);
                execTx([mistakeOp({
                  kind: 'reverse', patternId: fw.id, variantId: cur.id,
                  myAnswer: revWant || '（没写出来）', expected: cur.en, wrongType: '反向理解', note: cur.zh
                })]).catch(() => {});
              }
              const nextIdx = revIdx + 1;
              setTimeout(() => {
                setRevWant('');
                setRevMsg('');
                if (nextIdx >= revList.length) setStep(3);
                else setRevIdx(nextIdx);
              }, ok ? 620 : 1500);
            }}
          />
          <div className={`lc-fb ${revMsg.startsWith('对了') ? 'ok' : revMsg ? 'bad' : ''}`}>{revMsg}</div>
          <div className="lc-actions">
            <button className="btn soft" onClick={() => say(cur.en)}><Icon name="sound" size={16} /> 听这句</button>
            <button className="btn soft" onClick={() => { setRevWant(cur.en); inputRef.current?.focus(); }}>看答案</button>
          </div>
        </section>
      )}

      {/* 4 迁移测试 */}
      {step === 3 && (
        <section className="card learn-card">
          <div className="lc-progress">迁移测试 · 换一个没练过的新词</div>
          <div className="lc-slot big">
            <span className="lc-slot-k">{`{${slotKey}}`}</span>
            <span className="lc-slot-t">{TYPE_ZH[mainSlot?.type || ''] || mainSlot?.type}</span>
            <span className="lc-slot-e">这次用：<b>{trNew}</b></span>
          </div>
          <p className="lc-tip">用上面这个新词，把骨架自己造一遍 —— 没在这一轮里出现过，能说出来才算真的会了。</p>
          <div className="lc-hint">骨架：{fw.en.replace(/\{[^}]+\}/g, '____')}</div>
          <TypeArea
            value={trInput}
            onChange={(e) => { setTrInput(e.target.value); setTrMsg(''); }}
            hint="在这里写出你自己的那一句，回车判定"
            rows={2}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey) return;
              e.preventDefault();
              const want = norm(trInput);
              const hasValue = want.includes(norm(trNew));
              const toks = skeletonTokens(fw.en, trNew);
              const hit = toks.filter((t) => want.includes(t)).length;
              const ok = hasValue && hit >= Math.max(2, Math.ceil(toks.length * 0.6));
              setTrPass(ok);
              setTrMsg(ok ? '通过了 —— 这个词你没练过，也造对了。' : `还差一点。应该包含「${trNew}」和骨架 ${fw.en.replace(/\{[^}]+\}/g, '____')}`);
              if (ok) setTimeout(() => finish({ transfer: true }), 700);
            }}
          />
          <div className={`lc-fb ${trPass ? 'ok' : trMsg ? 'bad' : ''}`}>{trMsg}</div>
          <div className="lc-actions">
            <button className="btn soft" onClick={() => say(fw.en.replace(/\{[^}]+\}/g, trNew))}>
              <Icon name="sound" size={16} /> 听标准答案
            </button>
            {!trPass && (
              <button className="btn soft" onClick={() => { setTrPass(false); setTrMsg('这次算看过答案，迁移没通过 —— 掌握度上不去，下次再来一轮。'); setTimeout(() => finish({ transfer: false }), 1200); }}>
                我实在想不起来
              </button>
            )}
          </div>
        </section>
      )}

      {/* 5 结账 */}
      {step === 4 && (
        <section className="card learn-card done">
          <div className="lc-done-title">这一轮练完了</div>
          <div className="lc-done-grid">
            <div><span>变体流</span><b>{flowDone} / {flowList.length} 条</b></div>
            <div><span>反向理解</span><b>{revOK} / {revList.length} 条</b></div>
            <div><span>迁移测试</span><b>{trPass ? '通过' : '没过'}</b></div>
            <div><span>框架掌握度</span><b>{Math.round(mastery * 100)}%（按公式 25/25/50 加权）</b></div>
          </div>
          <p className="lc-tip">
            掌握度 ≥ 80% 且迁移测试通过才算「已掌握」，之后这个框架会进间隔复习；没过的话下次再来一轮。
            混合巩固（和旧框架混着练）由间隔复习承担，M4 用新框架重做。
          </p>
          <div className="lc-actions">
            <button className="btn primary lg" onClick={() => nav({ page: 'frameworks', unitId: undefined })}>
              再挑一个框架 <Icon name="right" size={17} />
            </button>
            <button className="btn soft lg" onClick={() => { setStep(0); setFlowDone(0); setRevIdx(0); setRevOK(0); setRevAll(0); setTrPass(false); setTrMsg(''); setSaved(false); }}>
              这一轮再来一次
            </button>
          </div>
        </section>
      )}
      </div>
    </div>
  );
}

function slotValueOf(v: VarRow, key: string): string {
  try {
    const o = JSON.parse(v.slot_values || '{}');
    return o[key] ?? '';
  } catch {
    return '';
  }
}
