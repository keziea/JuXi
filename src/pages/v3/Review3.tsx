import { useEffect, useMemo, useRef, useState } from 'react';
import { PageProps } from '../../nav';
import { Icon, PageHead } from '../../components/ui';
import TypeArea from '../../components/TypeArea';
import { exec, execTx, q, q1, todayStr, useDb } from '../../lib/db';
import { useSay } from '../../lib/useSay';
import {
  Op, SrsCard, answerOp, dailyOps, localNow, localToday, mistakeOp, normEn, srsOps, streakOps
} from '../../lib/stats';

interface QItem {
  card: SrsCard;
  type: 'pattern' | 'sentence';
  label: string;
  zh: string;
  expected: string;
  skeleton?: string;
  patternId?: string | null;
  variantId?: string | null;
}

interface Summary {
  total: number;
  ok: number;
  forgot: number;
  stale: number;
}

const whenStr = (s: string | null) => (s ? s.slice(0, 16) : '—');

export default function Review3({ nav }: PageProps) {
  const say = useSay();
  const now = useMemo(() => localNow(), []);
  const today = todayStr();

  const { data: stats, reload } = useDb<{ type: string; n: number }>(
    "SELECT item_type AS type, COUNT(*) AS n FROM srs_cards WHERE due_at IS NOT NULL AND due_at <= ? GROUP BY item_type",
    [now]
  );
  const { data: doneTodayRows, reload: reloadDone } = useDb<{ n: number }>(
    'SELECT COUNT(*) AS n FROM review_log WHERE substr(at,1,10) = ?', [today]
  );
  const { data: dueList, reload: reloadList } = useDb<{ item_type: string; item_id: string; due_at: string; reps: number; state: string; en: string | null; zh: string | null }>(
    `SELECT c.item_type, c.item_id, c.due_at, c.reps, c.state,
            CASE WHEN c.item_type = 'pattern' THEN (SELECT p.en FROM patterns p WHERE p.id = c.item_id)
                 WHEN c.item_type = 'sentence' THEN (SELECT s.en FROM standalone_sentences s WHERE s.id = c.item_id)
                 ELSE NULL END AS en,
            CASE WHEN c.item_type = 'pattern' THEN (SELECT p.zh FROM patterns p WHERE p.id = c.item_id)
                 WHEN c.item_type = 'sentence' THEN (SELECT s.zh FROM standalone_sentences s WHERE s.id = c.item_id)
                 ELSE NULL END AS zh
       FROM srs_cards c
      WHERE c.due_at IS NOT NULL AND c.due_at <= ?
      ORDER BY c.due_at ASC LIMIT 30`, [now]
  );

  const patDue = Number(stats.find((r) => r.type === 'pattern')?.n || 0);
  const sentDue = Number(stats.find((r) => r.type === 'sentence')?.n || 0);
  const wordDue = Number(stats.find((r) => r.type === 'word')?.n || 0);
  const varDue = Number(stats.find((r) => r.type === 'variant')?.n || 0);
  const due = patDue + sentDue + wordDue + varDue;

  const [queue, setQueue] = useState<QItem[] | null>(null);
  const [stale, setStale] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [want, setWant] = useState('');
  const [stage, setStage] = useState<'ask' | 'grade'>('ask');
  const [isRight, setIsRight] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const res = useRef({ ok: 0, forgot: 0 });
  const startAt = useRef(Date.now());

  const cur = queue && idx < queue.length ? queue[idx] : null;

  useEffect(() => {
    if (queue && stage === 'ask') setTimeout(() => inputRef.current?.focus(), 60);
  }, [queue, idx, stage]);

  const refreshAll = () => { reload(); reloadDone(); reloadList(); };

  /* ── 建队列：到期的先排 ───────────────────────────────── */
  const start = async () => {
    const nowStr = localNow();
    const cards = await q<SrsCard>(
      'SELECT * FROM srs_cards WHERE due_at IS NOT NULL AND due_at <= ? ORDER BY due_at ASC, item_type',
      [nowStr]
    );
    const out: QItem[] = [];
    const bad: string[] = [];
    for (const c of cards) {
      if (c.item_type === 'pattern') {
        const p = await q1<{ id: string; en: string; zh: string; code: string; name: string }>(
          'SELECT p.id, p.en, p.zh, s.code, s.name FROM patterns p JOIN stages s ON s.id = p.stage_id WHERE p.id = ?', [c.item_id]
        );
        if (!p) { bad.push(c.item_id); continue; }
        const v = await q1<{ id: string; en: string; zh: string }>(
          'SELECT id, en, zh FROM variants WHERE pattern_id = ? ORDER BY RANDOM() LIMIT 1', [c.item_id]
        );
        if (!v) { bad.push(c.item_id); continue; }
        out.push({
          card: c, type: 'pattern', label: `${p.code} ${p.name} · 框架复习`,
          zh: v.zh, expected: v.en, skeleton: p.en.replace(/\{[^}]+\}/g, '____'),
          patternId: p.id, variantId: v.id
        });
      } else if (c.item_type === 'sentence') {
        const s = await q1<{ id: string; en: string; zh: string; unit_id: string }>(
          'SELECT id, en, zh, unit_id FROM standalone_sentences WHERE id = ?', [c.item_id]
        );
        if (!s || !s.en) { bad.push(c.item_id); continue; }
        out.push({ card: c, type: 'sentence', label: '旧句复习', zh: s.zh, expected: s.en });
      }
    }
    res.current = { ok: 0, forgot: 0 };
    startAt.current = Date.now();
    setStale(bad);
    setSummary(null);
    setIdx(0);
    setWant('');
    setStage('ask');
    setQueue(out);
  };

  /* ── 判定（回车或点「看答案」） ───────────────────────── */
  const check = () => {
    if (!cur || stage !== 'ask') return;
    const right = normEn(want) === normEn(cur.expected);
    setIsRight(right);
    setStage('grade');
  };

  /* ── 评分：写入 SM-2、流水、错题、日统计、打卡 ─────────── */
  const grade = async (g: 1 | 3 | 5) => {
    if (!cur || busy) return;
    setBusy(true);
    const passed = g >= 3;
    if (passed) res.current.ok++;
    else res.current.forgot++;
    const ops: Op[] = [
      ...srsOps(cur.card, g),
      answerOp({
        kind: cur.type === 'pattern' ? 'review' : 'review-sentence',
        patternId: cur.patternId ?? null, variantId: cur.variantId ?? null,
        answer: want || '（没写出来）', expected: cur.expected, correct: passed && isRight,
        wrongType: passed && isRight ? null : '复习答错'
      }),
      ...dailyOps({ answers: 1, correct: passed && isRight ? 1 : 0, reviews: 1, minutes: (Date.now() - startAt.current) / 60000, kind: { review: 1 } }),
      ...streakOps()
    ];
    if (!(passed && isRight)) {
      ops.push(mistakeOp({
        kind: 'review', patternId: cur.patternId ?? null, variantId: cur.variantId ?? null,
        myAnswer: want || '（没写出来）', expected: cur.expected, wrongType: '复习答错', note: cur.zh
      }));
    }
    try { await execTx(ops); } catch { /* 写库失败不拦流程 */ }
    setBusy(false);

    const next = idx + 1;
    if (queue && next >= queue.length) {
      setSummary({
        total: queue.length, ok: res.current.ok, forgot: res.current.forgot, stale: stale.length
      });
      setQueue(null);
      refreshAll();
    } else {
      setIdx(next);
      setWant('');
      setStage('ask');
      setIsRight(false);
    }
  };

  /* ── 清理失效旧卡片（旧版课程改版后对不上原句的） ───────── */
  const cleanStale = async () => {
    if (!stale.length) return;
    for (const id of stale) {
      await exec("DELETE FROM srs_cards WHERE item_type = 'sentence' AND item_id = ?", [id]);
    }
    setStale([]);
    refreshAll();
  };

  const abandon = () => {
    setQueue(null);
    setSummary(null);
    setWant('');
    refreshAll();
  };

  /* ══ 复习进行中 ════════════════════════════════════════ */
  if (queue && cur) {
    return (
      <div className="page review-page">
        <header className="rv-head">
          <button className="btn soft" onClick={abandon}>退出复习</button>
          <div className="rv-mid">
            <div className="rv-title">间隔复习 · 第 {idx + 1} / {queue.length} 张</div>
            <div className="rv-sub">{cur.label}</div>
          </div>
          <div className="rv-prog-pct">{Math.round((idx / queue.length) * 100)}%</div>
        </header>

        <div className="card rv-card">
          <div className="rv-zh">{cur.zh}</div>
          {cur.skeleton && <div className="rv-skel">骨架：{cur.skeleton}</div>}
          <TypeArea
            ref={inputRef}
            value={want}
            onChange={(e) => setWant(e.target.value)}
            hint="写出完整英文句子，回车对答案"
            rows={2}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey) return;
              e.preventDefault();
              check();
            }}
          />
          {stage === 'ask' && (
            <div className="rv-actions">
              <button className="btn primary lg" onClick={check}>对答案 <Icon name="right" size={16} /></button>
            </div>
          )}
          {stage === 'grade' && (
            <>
              <div className={`rv-fb ${isRight ? 'ok' : 'bad'}`}>
                {isRight ? '答对了。' : `没写对。正确写法：${cur.expected}`}
              </div>
              <div className="rv-ans">
                <span>正确句子</span>
                <b>{cur.expected}</b>
                <button className="dlg-say" onClick={() => say(cur.expected)} title="朗读"><Icon name="sound" size={15} /></button>
              </div>
              <div className="rv-grade-tip">这次记得牢不牢？选一个，决定它下次什么时候再出现。</div>
              <div className="rv-grades">
                <button className="btn soft lg rv-g1" onClick={() => grade(1)}>忘了<span>明天再来</span></button>
                <button className="btn soft lg rv-g2" onClick={() => grade(3)}>有点难<span>短一点间隔</span></button>
                <button className="btn primary lg rv-g3" onClick={() => grade(5)}>记住了<span>拉长间隔</span></button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const doneToday = Number(doneTodayRows[0]?.n || 0);

  return (
    <div className="page">
      <PageHead
        title="间隔复习"
        sub="按记忆曲线（SM-2）到期：框架到期就复习框架，旧句子到期就复习旧句子。答对拉长间隔，忘了明天再来 —— 第五步「混合巩固」就靠它。"
        action={<button className="btn soft" onClick={refreshAll}><Icon name="refresh" size={16} /> 重新查到期</button>}
      />

      <section className="stat-row">
        <div className="stat card">
          <div className="stat-ico t1"><Icon name="review" size={20} /></div>
          <div className="stat-body"><b>{due}</b><span>今天到期</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t2"><Icon name="book" size={20} /></div>
          <div className="stat-body"><b>{patDue}</b><span>框架卡片</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t3"><Icon name="list" size={20} /></div>
          <div className="stat-body"><b>{sentDue}</b><span>旧句卡片</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t4"><Icon name="check" size={20} /></div>
          <div className="stat-body"><b>{doneToday}</b><span>今日已复习</span></div>
        </div>
      </section>

      {summary && (
        <section className="card rv-sum">
          <div className="rv-sum-title">这一轮复习完了</div>
          <div className="lc-done-grid">
            <div><span>复习卡片</span><b>{summary.total} 张</b></div>
            <div><span>答对并记住了</span><b>{summary.ok} 张</b></div>
            <div><span>忘了 / 没写对</span><b>{summary.forgot} 张</b></div>
            <div><span>失效旧卡片</span><b>{summary.stale} 张</b></div>
          </div>
          {summary.stale > 0 && (
            <div className="rv-stale">
              有 {summary.stale} 张旧版课程卡片找不到原句（旧课程改版后编号变了），不再出现在复习里。
              <button className="btn soft" onClick={cleanStale}>清理这 {stale.length || summary.stale} 张失效卡片</button>
            </div>
          )}
          <div className="rv-actions">
            <button className="btn primary lg" onClick={() => { setSummary(null); start(); }}>再查一次到期</button>
            <button className="btn soft lg" onClick={() => nav({ page: 'dashboard' })}>回今日学习</button>
          </div>
        </section>
      )}

      {stale.length > 0 && !summary && (
        <section className="card rv-stale">
          有 {stale.length} 张旧版课程卡片对不上原句，本次已跳过。
          <button className="btn soft" onClick={cleanStale}>清理这 {stale.length} 张失效卡片</button>
        </section>
      )}

      {!summary && (
      <section className="card rv-start">
        {due === 0 ? (
          <>
            <div className="rv-empty-t">今天没有到期的内容。</div>
            <p>刚练完的框架会在 1 天后回来，记住了会隔 3 天、6 天再回来。想多练可以去框架库挑新的，或者演一段情景对话。</p>
            <div className="rv-actions">
              <button className="btn primary lg" onClick={() => nav({ page: 'frameworks' })}><Icon name="book" size={17} /> 去框架库</button>
              <button className="btn soft lg" onClick={() => nav({ page: 'dialogues' })}><Icon name="headphone" size={17} /> 情景对话</button>
            </div>
          </>
        ) : (
          <>
            <div className="rv-empty-t">今天有 {due} 张卡片到期（框架 {patDue} · 旧句 {sentDue}{wordDue ? ` · 单词 ${wordDue}` : ''}{varDue ? ` · 变体 ${varDue}` : ''}）。</div>
            <p>看中文，把英文写出来；写完对答案，再给这次的表现打个分 —— 打分决定这张卡下次什么时候回来。</p>
            <div className="rv-actions">
              <button className="btn primary lg" onClick={start}><Icon name="play" size={17} /> 开始复习（{patDue + sentDue} 张）</button>
            </div>
          </>
        )}
      </section>
      )}

      {!summary && dueList.length > 0 && (
        <section className="map-section">
          <PageHead title="到期清单" sub="按到期时间从早到晚排。点一条可以回到它的框架去看变体和讲解。" />
          <div className="card rv-list">
            {dueList.map((c) => (
              <div className="rv-line" key={c.item_type + c.item_id}>
                <span className={`rv-kind ${c.item_type}`}>{c.item_type === 'pattern' ? '框架' : c.item_type === 'sentence' ? '旧句' : c.item_type === 'word' ? '单词' : '变体'}</span>
                <span className="rv-line-en">{c.en || '（原句已不存在）'}</span>
                <span className="rv-line-zh">{c.zh || ''}</span>
                <span className="rv-line-due">到期 {whenStr(c.due_at)}</span>
                {c.item_type === 'pattern' && c.en && (
                  <button className="btn soft sm" onClick={() => nav({ page: 'framework', unitId: c.item_id })}>看框架</button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
