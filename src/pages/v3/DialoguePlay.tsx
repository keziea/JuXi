import { useEffect, useMemo, useRef, useState } from 'react';
import { PageProps } from '../../nav';
import { Icon } from '../../components/ui';
import { execTx, useDb, useDbOne } from '../../lib/db';
import { streakOps } from '../../lib/stats';
import { useSay } from '../../lib/useSay';

/* ── 类型 ─────────────────────────────────────────────── */
interface DlgRow {
  id: string; stage_id: string; title: string; scene: string; level: string; goal: string; lines: string; note: string;
  stage_code: string; stage_name: string;
}
interface Opt { en: string; zh: string; ok?: boolean; why?: string; patternId?: string }
interface Line { who?: string; en?: string; zh?: string; patternId?: string; you?: boolean; ask?: string; options?: Opt[] }
interface TurnResult { ask: string; right: string; rightZh: string; wrongs: string[]; why: string; pattern: string; ok: boolean }

const nowStr = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
const todayKey = () => nowStr().slice(0, 10);

/** 选项顺序：同 id + 同一句每次打开都一样，但正确答案不固定在第一个 */
function seedOf(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function shuffled<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtSec(n: number) {
  const m = Math.floor(n / 60);
  const s = n % 60;
  return m ? `${m} 分 ${s} 秒` : `${s} 秒`;
}

export default function DialoguePlay({ nav, route, back }: PageProps) {
  const id = route.unitId || '';
  const say = useSay();

  const { data: dlg, loading } = useDbOne<DlgRow>(
    `SELECT d.id, d.stage_id, d.title, d.scene, d.level, d.goal, d.lines, d.note,
            s.code AS stage_code, s.name AS stage_name
       FROM dialogues d LEFT JOIN stages s ON s.id = d.stage_id WHERE d.id = ?`, [id]
  );
  const { data: patRows } = useDb<{ id: string; en: string; zh: string }>('SELECT id, en, zh FROM patterns');
  const patMap = useMemo(() => {
    const m: Record<string, { en: string; zh: string }> = {};
    for (const p of patRows) m[p.id] = { en: p.en, zh: p.zh };
    return m;
  }, [patRows]);

  const lines: Line[] = useMemo(() => {
    try { return JSON.parse(dlg?.lines || '[]'); } catch { return []; }
  }, [dlg?.lines]);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Record<number, { en: string; zh: string; firstTry: boolean; patternId?: string }>>({});
  const [wrongs, setWrongs] = useState<Record<number, string[]>>({});
  const [fb, setFb] = useState<{ why: string; right: string; rightZh: string } | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<{ results: TurnResult[]; secs: number; answers: number; correct: number; firstTry: number; turns: number } | null>(null);

  const startTs = useRef(Date.now());
  const stat = useRef({ answers: 0, correct: 0, firstTry: 0, turns: 0, results: [] as TurnResult[] });
  const bottomRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLElement>(null);
  const savedRef = useRef(false);

  const cur = lines[idx];

  // 对方台词出现时自动读一遍
  useEffect(() => {
    if (!done && cur && !cur.you && cur.en) say(cur.en);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, done, cur]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [idx, fb]);

  // 演完了：把结算卡滚到眼前，别让人往下翻
  useEffect(() => {
    if (done) reportRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [done]);

  const opts = useMemo(() => {
    if (!cur || !cur.you || !cur.options) return [];
    return shuffled(cur.options, seedOf(id + '#' + idx));
  }, [cur, idx, id]);

  if (loading) return <div className="page"><div className="card empty-note">正在打开对话…</div></div>;
  if (!dlg || !lines.length) return <div className="page"><div className="card empty-note">这段对话不存在，或内容还没装进来。</div></div>;

  const totalTurns = lines.filter((l) => l.you).length;
  const doneTurns = Object.keys(picked).length;

  /* ── 选了一个选项 ─────────────────────────────────────── */
  const choose = async (opt: Opt) => {
    if (!cur || !cur.you || busy || done) return;
    const list = cur.options || [];
    const right = list.find((o) => o.ok);
    if (!right) return;
    if (wrongs[idx]?.includes(opt.en)) return;

    if (!opt.ok) {
      // 错选：立刻记进错题本 + 答题流水，并告诉他错在哪
      const prev = wrongs[idx] || [];
      setWrongs((w) => ({ ...w, [idx]: [...prev, opt.en] }));
      setFb({ why: opt.why || '这个说法在这个场合不合适。', right: right.en, rightZh: right.zh });
      stat.current.answers++;
      try {
        await execTx([
          {
            sql: `INSERT INTO answer_log(at,kind,pattern_id,variant_id,word_id,answer,expected,correct,ms,hint_used,wrong_type)
                  VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
            params: [nowStr(), 'dialog', null, dlg.id, null, opt.en, right.en, 0, 0, 0, '对话选项']
          },
          {
            sql: `INSERT INTO mistakes(at,kind,pattern_id,variant_id,slot_key,my_answer,expected,wrong_type,note,resolved,resolve_count,last_at)
                  VALUES(?,?,?,?,?,?,?,?,?,0,0,?)`,
            params: [nowStr(), 'dialogue', null, dlg.id, null, opt.en, right.en, '对话选项', `${dlg.title} · ${cur.ask || ''}`, nowStr()]
          }
        ]);
      } catch { /* 写库失败不拦学习流程 */ }
      return;
    }

    // 选对
    const isFirst = !(wrongs[idx]?.length);
    const entry = { en: opt.en, zh: opt.zh, firstTry: isFirst, patternId: opt.patternId };
    setPicked((p) => ({ ...p, [idx]: entry }));
    setFb(null);
    say(opt.en);

    stat.current.answers++;
    stat.current.correct++;
    stat.current.turns++;
    if (isFirst) stat.current.firstTry++;
    stat.current.results.push({
      ask: cur.ask || '',
      right: opt.en,
      rightZh: opt.zh,
      wrongs: wrongs[idx] || [],
      why: fb?.why || '',
      pattern: opt.patternId && patMap[opt.patternId] ? patMap[opt.patternId].en : '',
      ok: isFirst
    });

    try {
      await execTx([{
        sql: `INSERT INTO answer_log(at,kind,pattern_id,variant_id,word_id,answer,expected,correct,ms,hint_used,wrong_type)
              VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
        params: [nowStr(), 'dialog', null, dlg.id, null, opt.en, right.en, 1, 0, isFirst ? 0 : 1, null]
      }]);
    } catch { /* ignore */ }

    if (idx + 1 >= lines.length) {
      await finish();
    } else {
      setIdx(idx + 1);
    }
  };

  /* ── 结账 ─────────────────────────────────────────────── */
  const finish = async () => {
    if (savedRef.current) return;
    savedRef.current = true;
    const st = stat.current;
    const secs = Math.max(1, Math.round((Date.now() - startTs.current) / 1000));
    const turns = Math.max(1, st.turns);
    const score = Math.round((st.firstTry / turns) * 100) / 100;
    try {
      await execTx([
        {
          sql: 'INSERT INTO dialogue_attempts(dialogue_id, at, score, turns, detail) VALUES(?,?,?,?,?)',
          params: [dlg.id, nowStr(), score, st.turns, JSON.stringify({
            firstTry: st.firstTry, answers: st.answers, correct: st.correct, secs,
            lines: st.results.map((r) => ({ ok: r.ok, right: r.right, wrongs: r.wrongs }))
          })]
        },
        {
          sql: `INSERT INTO daily_stats(date,answers,correct,new_patterns,new_variants,reviews,minutes,kind_json)
                VALUES(?,?,?,0,0,0,?,?)
                ON CONFLICT(date) DO UPDATE SET
                  answers = answers + excluded.answers,
                  correct = correct + excluded.correct,
                  minutes = ROUND(minutes + excluded.minutes, 2)`,
          params: [todayKey(), st.answers, st.correct, Math.round((secs / 60) * 100) / 100, JSON.stringify({ dialog: 1 })]
        },
        ...streakOps()
      ]);
    } catch { /* ignore */ }
    setReport({ results: st.results, secs, answers: st.answers, correct: st.correct, firstTry: st.firstTry, turns: st.turns });
    setDone(true);
    setIdx(lines.length);
  };

  /* ── 重新演一遍 ───────────────────────────────────────── */
  const restart = () => {
    savedRef.current = false;
    stat.current = { answers: 0, correct: 0, firstTry: 0, turns: 0, results: [] };
    startTs.current = Date.now();
    setPicked({});
    setWrongs({});
    setFb(null);
    setReport(null);
    setDone(false);
    setIdx(0);
  };

  const rightOf = (l: Line) => (l.options || []).find((o) => o.ok);

  return (
    <div className="page dlg-page">
      <header className="dlg-head">
        <button className="btn soft" onClick={() => back()}>退出</button>
        <div className="dlg-head-mid">
          <div className="dlg-head-title">{dlg.stage_code} · {dlg.title}{dlg.scene ? ` · ${dlg.scene}` : ''}</div>
          <div className="dlg-head-sub">{dlg.goal || '对方说一句，你挑一句最合适的回应。'}</div>
        </div>
        <div className="dlg-head-prog">
          {done ? '已演完' : `第 ${Math.min(idx + 1, lines.length)} / ${lines.length} 句 · 轮到你 ${doneTurns} / ${totalTurns}`}
        </div>
      </header>

      <div className="card dlg-progress">
        <span className="pb"><span className="pb-fill" style={{ width: `${Math.round((Math.min(idx, lines.length) / lines.length) * 100)}%` }} /></span>
      </div>

      {/* 聊天记录 */}
      <section className="dlg-chat">
        {lines.slice(0, Math.min(idx, lines.length)).map((l, i) => {
          if (l.you) {
            const p = picked[i];
            if (!p) return null;
            return (
              <div className={`dlg-row you`} key={i}>
                <div className="dlg-bubble you">
                  <div className="dlg-who">你{p.firstTry ? '' : ' · 改对了'}</div>
                  <div className="dlg-en">{p.en}</div>
                  <div className="dlg-zh">{p.zh}</div>
                  {p.patternId && patMap[p.patternId] && (
                    <div className="dlg-pat">用到框架：{patMap[p.patternId].en}</div>
                  )}
                </div>
                <button className="dlg-say" onClick={() => say(p.en)} title="朗读"><Icon name="sound" size={15} /></button>
              </div>
            );
          }
          return (
            <div className="dlg-row other" key={i}>
              <button className="dlg-say" onClick={() => l.en && say(l.en)} title="朗读"><Icon name="sound" size={15} /></button>
              <div className="dlg-bubble other">
                <div className="dlg-who">{l.who || '对方'}</div>
                <div className="dlg-en">{l.en}</div>
                <div className="dlg-zh">{l.zh}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </section>

      {/* 当前一句 */}
      {!done && cur && !cur.you && (
        <section className="card dlg-act">
          <div className="dlg-act-who"><Icon name="sound" size={16} /> {cur.who || '对方'} 在跟你说话</div>
          <div className="dlg-act-en">{cur.en}</div>
          <div className="dlg-act-zh">{cur.zh}</div>
          <div className="dlg-act-btns">
            <button className="btn soft lg" onClick={() => cur.en && say(cur.en)}><Icon name="sound" size={17} /> 再听一遍</button>
            <button
              className="btn primary lg"
              onClick={() => { if (idx + 1 >= lines.length) finish(); else setIdx(idx + 1); }}
            >
              {idx + 1 >= lines.length ? '听懂了，结束这段' : '听懂了，轮到我'} <Icon name="right" size={16} />
            </button>
          </div>
        </section>
      )}

      {!done && cur && cur.you && (
        <section className="card dlg-act">
          <div className="dlg-act-who"><Icon name="pen" size={16} /> 轮到你 · 从下面挑一句最合适的</div>
          <div className="dlg-act-ask">{cur.ask}</div>
          <div className="dlg-opts">
            {opts.map((o) => {
              const bad = wrongs[idx]?.includes(o.en);
              return (
                <button
                  key={o.en}
                  className={`dlg-opt ${bad ? 'wrong' : ''}`}
                  disabled={bad}
                  onClick={() => choose(o)}
                >
                  <span className="dlg-opt-en">{o.en}</span>
                  <span className="dlg-opt-zh">{o.zh}</span>
                  {bad && <span className="dlg-opt-x">已排除</span>}
                </button>
              );
            })}
          </div>
          {fb && (
            <div className="dlg-fb">
              <b>这句不对：</b>{fb.why}
              <div className="dlg-fb-hint">再想想 —— 这一轮该说的是：{fb.rightZh}</div>
            </div>
          )}
        </section>
      )}

      {/* 结算 */}
      {done && report && (
        <section ref={reportRef} className="card dlg-report">
          <div className="dlg-done-title">这一段演完了</div>
          <div className="dlg-done-sub">{dlg.stage_code} · {dlg.title}{dlg.scene ? ` · ${dlg.scene}` : ''}</div>
          <div className="lc-done-grid">
            <div><span>一次就答对</span><b>{report.firstTry} / {report.turns} 轮</b></div>
            <div><span>总作答</span><b>{report.answers} 次（对 {report.correct} 次）</b></div>
            <div><span>用时</span><b>{fmtSec(report.secs)}</b></div>
            <div><span>一次答对率</span><b>{report.turns ? Math.round((report.firstTry / report.turns) * 100) : 0}%</b></div>
          </div>

          {report.results.every((r) => r.ok) ? (
            <p className="dlg-allok">每一轮都一次挑对 —— 这段对话你已经能直接用了。</p>
          ) : (
            <div className="dlg-rep-list">
              <div className="dlg-rep-head">需要再看一眼的 {report.results.filter((r) => !r.ok).length} 轮</div>
              {report.results.filter((r) => !r.ok).map((r, i) => (
                <div className="dlg-rep-row" key={i}>
                  <div className="dr-q">{r.ask}</div>
                  <div className="dr-a"><b>该说：</b>{r.right}<span>{r.rightZh}</span></div>
                  {r.wrongs.length > 0 && <div className="dr-w"><b>你选过：</b>{r.wrongs.join(' / ')}</div>}
                  {r.why && <div className="dr-n">{r.why}</div>}
                  {r.pattern && <div className="dr-p">对应框架：{r.pattern}</div>}
                </div>
              ))}
            </div>
          )}

          <div className="lc-actions">
            <button className="btn primary lg" onClick={() => nav({ page: 'dialogues' })}>
              换一段对话 <Icon name="right" size={17} />
            </button>
            <button className="btn soft lg" onClick={restart}>再演一遍</button>
          </div>
        </section>
      )}
    </div>
  );
}
