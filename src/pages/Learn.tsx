import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { Route, SessionMode, Step, Unit } from '../types';
import { BUILTIN_UNITS, findUnit } from '../data/curriculum';
import { buildReviewSteps, buildSession, indexSentences, PlayMode } from '../lib/exercises';
import { eligibleSentences, isDrillMode, modeName } from '../lib/modes';
import { diffWords, DiffTok, judge, normalize, rankOf, RANK_DESC } from '../lib/check';
import { clearSession, completeSentence, markLesson, notePos, noteSession, recordStep, useStore } from '../state/store';
import { useAudioPrefs, useSay, SOURCE_NAME } from '../lib/useSay';
import { setRateOverride, SpeakSource } from '../lib/tts';
import { sfxBad, sfxDone, sfxOk } from '../lib/sfx';
import { ChunkSentence, WordAnchor } from '../components/SentenceView';
import AnalysisCard from '../components/AnalysisCard';
import WordPopover from '../components/WordPopover';
import ListenExercise from '../components/ListenExercise';
import TypeArea from '../components/TypeArea';
import { Icon, RankBadge, Ring } from '../components/ui';
import {
  ChunkExercise,
  ClozeExercise,
  CopyExercise,
  DictationExercise,
  DoneInfo,
  GuessExercise,
  RecallExercise,
  TYPE_LABEL,
  TYPE_TIP
} from '../components/Exercises';
import TransExercise from '../components/TransExercise';

/** 书籍 / 导入的长单元：每次最多练 10 句，学完自动接下一段 */
const SLICE_SIZE = 10;

/** v2.0.0：答错重抄 + 隔几题重考（默写 / 看中文写英文 / 听音写英文 三类） */
const REWRITE_TYPES: Step['type'][] = ['recall', 'zh2en', 'dictation'];
/** 抄对以后隔 3 题再把同一句端上来重考一次 */
const GAP = 3;

/** 答错后的「照着抄一遍」阶段：抄对一次才放行；之后这句话会插进队列隔 3 题重考 */
function RewriteStage({ sentence, sayIt, onPass }: { sentence: { en: string; zh: string }; sayIt: (t: string) => void; onPass: (hints: number) => void }) {
  const [val, setVal] = useState('');
  const [diff, setDiff] = useState<{ diffs: DiffTok[]; extra: string[] } | null>(null);
  const [tries, setTries] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);
  const submit = () => {
    // v2.5.0：空着按 Enter 也照样检测（显示整句红字对照，接着抄）
    if (judge(val, sentence.en)) {
      sfxOk();
      onPass(tries);
      return;
    }
    sfxBad();
    setDiff(diffWords(val, sentence.en));
    setTries((t) => t + 1);
  };
  return (
    <div className="stage-card card rewrite-card fade-up" data-testid="rewrite-stage">
      <div className="rewrite-head">
        <span className="fb bad"><Icon name="eye" size={18} /> 这句写错了：先照着正确句子抄对一遍</span>
        <button className="btn soft sm" onClick={() => sayIt(sentence.en)}>
          <Icon name="volume" size={16} /> 朗读整句
        </button>
      </div>
      <div className="rewrite-answer">
        <b className="rw-en">{sentence.en}</b>
        {sentence.zh && <span className="rw-zh">{sentence.zh}</span>}
      </div>
      <TypeArea
        ref={ref}
        rows={2}
        value={val}
        hint="照着上面的句子抄一遍（大小写、标点写错会提示，抄到全对为止）…"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        data-testid="rewrite-input"
        onChange={(e) => {
          setVal(e.target.value);
          if (diff) setDiff(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />
      {diff && (
        <div className="diff-line">
          <div className="diff-title">对照正确句子（绿色 = 写对，红色 = 写错 / 漏写）</div>
          <div className="diff-words">
            {diff.diffs.map((d, i) => (
              <span key={i} className={`dw ${d.s}`}>{d.t}</span>
            ))}
            {diff.extra.length > 0 && <span className="dw-extra">多写：{diff.extra.join(' ')}</span>}
          </div>
        </div>
      )}
      <div className="ex-tools">
        <button className="btn primary sm" onClick={submit} data-testid="rewrite-check">
          <Icon name="check" size={16} /> 检查（Enter）
        </button>
        <span className="ex-sub">
          抄对一次就通过{tries > 0 ? ` · 已抄 ${tries} 次` : ''}；通过后隔 3 题还会再考你一次这一句
        </span>
      </div>
    </div>
  );
}

interface SessionPlan {
  steps: Step[];
  /** 本次从原课第几句下标（0 起）开始 */
  startIdx: number;
  /** 这一模式在这一课里所有应完成的句子 id */
  eligibleIds: string[];
}

function playModeOf(m?: string): PlayMode {
  if (m === 'listen-en' || m === 'listen-zh' || m === 'recall' || m === 'zh2en' || m === 'en2zh' || m === 'dictation' || m === 'copy' || m === 'all') return m;
  return 'mix';
}

/** 从含 {1} 的模板句里提取这一变体填进去的词（用于「同句型换词试读」小片标签） */
function slotLabelOf(template: string, en: string): string {
  const esc = template.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('\\{1\\}', '(.+?)');
  const m = en.match(new RegExp('^' + esc + '$'));
  return m ? m[1] : en;
}

/** 按「模式 + 这一课已经完成的句子」算出本次从哪一句开始、练哪几句 */
function makePlan(
  units: Unit[],
  route: Route,
  state: ReturnType<typeof useStore>['state']
): SessionPlan {
  if (route.mode === 'review') {
    return { steps: buildReviewSteps(units, state.progress, 10, route.unitId), startIdx: 0, eligibleIds: [] };
  }
  const fu = findUnit(units, route.unitId);
  if (!fu) return { steps: [], startIdx: 0, eligibleIds: [] };
  const md = playModeOf(route.mode);
  const elig = eligibleSentences(fu, md);
  const eligibleIds = elig.map((s) => s.id);
  const eligSet = new Set(eligibleIds);
  const doneIds = new Set(state.modeProgress?.[md]?.[fu.id]?.done || []);
  let startIdx = 0;
  if (typeof route.offset === 'number' && route.offset >= 0) {
    // 明确传了 offset：再练一遍 / 下一段等
    startIdx = Math.min(route.offset, Math.max(0, fu.sentences.length - 1));
  } else {
    // v1.6.0：按这一种类型自己的进度续上——从该模式还没完成的第一句开始
    const first = fu.sentences.findIndex((s) => eligSet.has(s.id) && !doneIds.has(s.id));
    if (first >= 0) startIdx = first;
  }
  const remaining = fu.sentences.slice(startIdx).filter((s) => eligSet.has(s.id));
  const picked = fu.auto ? remaining.slice(0, SLICE_SIZE) : remaining;
  const sessionUnit: Unit = { ...fu, sentences: picked };
  // 听写选择题的干扰项：优先整本书其他单元，不够再从全部课程里补
  let pool = fu.bookId ? units.filter((u) => u.bookId === fu.bookId).flatMap((u) => u.sentences) : fu.sentences;
  if (pool.length < 6) pool = [...pool, ...units.flatMap((u) => u.sentences)];
  return { steps: buildSession(sessionUnit, md, pool), startIdx, eligibleIds };
}

export default function Learn({ route, nav, back }: PageProps) {
  const { state, update } = useStore();
  const say = useSay();
  const { accent, toggleAccent } = useAudioPrefs();
  const units = useMemo(() => [...BUILTIN_UNITS, ...state.imported], [state.imported]);
  const sessionMode = playModeOf(route.mode);
  const modeKey: SessionMode = route.mode || sessionMode;

  const [plan] = useState<SessionPlan>(() => makePlan(units, route, state));
  // v2.0.0：上次答错、抄对后还没来得及重考的句子，进这一轮时接在队尾再考一遍
  // v2.2.0 修：原来只在「本轮 plan 恰好含这句」时才接，换模式或这句已算过就会把重考清单悄悄丢掉
  const pendingIds0 = useMemo(() => {
    if (route.mode === 'review') return [] as string[];
    const fu = findUnit(units, route.unitId);
    const md = playModeOf(route.mode);
    const list = (fu && state.modeProgress?.[md]?.[fu.id]?.recheck) || [];
    if (!fu) return [] as string[];
    const has = new Set(fu.sentences.map((s) => s.id));
    return list.filter((id) => has.has(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [steps, setSteps] = useState<Step[]>(() => {
    const base = [...plan.steps];
    const placed = new Set<string>();
    pendingIds0.forEach((id) => {
      const st = base.find((s) => s.sentenceId === id && REWRITE_TYPES.includes(s.type));
      if (st) {
        base.push({ ...st, key: st.key + '-pend-' + id, data: { ...st.data, recheck: true, rn: 0 } });
        placed.add(id);
      }
    });
    // 本轮 plan 里没有这句（换了模式 / 这句已被算作完成）→ 单独造一步补到队尾，重考清单不能丢
    const orphan = pendingIds0.filter((id) => !placed.has(id));
    if (orphan.length) {
      const fu = findUnit(units, route.unitId);
      const md = playModeOf(route.mode);
      const sents = (fu?.sentences || []).filter((s) => orphan.includes(s.id));
      if (fu && sents.length) {
        const pool = units.flatMap((u) => u.sentences);
        let extra = buildSession({ ...fu, sentences: sents }, md, pool);
        if (!extra.length) extra = buildSession({ ...fu, sentences: sents }, 'mix', pool);
        extra.forEach((s) =>
          base.push({ ...s, key: s.key + '-orphan', data: { ...s.data, recheck: true, rn: 0 } })
        );
      }
    }
    return base;
  });
  const pendingRef = useRef<Set<string>>(new Set(pendingIds0));
  const sessionOffset = plan.startIdx;
  const eligibleIds = plan.eligibleIds;
  const map = useMemo(() => indexSentences(units), [units]);

  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'work' | 'rewrite' | 'done'>('work');
  const [lastInfo, setLastInfo] = useState<DoneInfo>({ success: true, hints: 0 });
  const [rankNow, setRankNow] = useState<string | undefined>(undefined);
  const [finished, setFinished] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const [pop, setPop] = useState<WordAnchor | null>(null);
  const [sumRank, setSumRank] = useState('A');
  /** 慢速跟读开关 + 当前这一句用的是哪层音源（内置离线包 / 本机缓存 / 在线 / 系统） */
  const [slow, setSlow] = useState(false);
  const [srcLabel, setSrcLabel] = useState<SpeakSource | null>(null);

  const sayIt = useCallback(
    (text: string) => {
      say(text, { onSource: (s) => setSrcLabel(s) });
    },
    [say]
  );

  const sessRef = useRef<Record<string, { wrong: number; hints: number; fail: boolean; start: number }>>({});
  const ranksRef = useRef<Record<string, string>>({});
  const stepStartRef = useRef(Date.now());
  const sessionStartRef = useRef(Date.now());
  const okRef = useRef(0);
  const totalRef = useRef(0);

  const step = steps[idx];
  const found = step ? map.get(step.sentenceId) : undefined;
  const sentence = found?.sentence;
  const unit = found?.unit;

  /* ---------------------- 待重考清单（抄对后隔 3 题再考的句子） ---------------------- */
  const persistRecheck = useCallback(() => {
    const fu = findUnit(units, route.unitId);
    if (!fu || route.mode === 'review') return;
    update((d) => {
      const all = (d.modeProgress ||= {});
      const byUnit = (all[modeKey] ||= {});
      const cur = byUnit[fu.id] || { done: [], lastIndex: 0, lastAt: 0 };
      cur.recheck = Array.from(pendingRef.current);
      byUnit[fu.id] = cur;
    });
  }, [units, route, modeKey, update]);

  /* ------------------------------- 完成一步 ------------------------------- */
  const handleDone = useCallback(
    (info: DoneInfo) => {
      if (phase !== 'work' || !sentence) return;
      const ms = Date.now() - stepStartRef.current;
      const rec = (sessRef.current[sentence.id] ||= { wrong: 0, hints: 0, fail: false, start: Date.now() });
      if (!info.success) {
        rec.wrong += 1;
        rec.fail = true;
      }
      rec.hints += info.hints || 0;
      totalRef.current += 1;
      if (info.success) okRef.current += 1;

      const xp = info.success ? Math.max(2, 10 - Math.min(6, (info.hints || 0) * 3)) : 2;
      update((d) => recordStep(d, info.success, ms, xp));
      setXpGained((g) => g + xp);

      // v2.0.0：默写 / 看中写英 / 听音写英文 答错 → 进入「照着抄一遍」阶段；
      // 抄对后这句话会插到 3 题后再考一次，重考通过才算学会，抄不对或重考又错就一直循环。
      if (!info.success && REWRITE_TYPES.includes(step.type)) {
        pendingRef.current.add(sentence.id);
        persistRecheck();
        setLastInfo({ success: false, hints: info.hints || 0 });
        sfxBad();
        setPhase('rewrite');
        return;
      }

      const isRecheck = !!step.data?.recheck;
      if (isRecheck && info.success) {
        pendingRef.current.delete(sentence.id);
        persistRecheck();
        rec.fail = false; // 重考通过：这一句算学会
      }

      const isLastOfSentence = idx === steps.length - 1 || steps[idx + 1].sentenceId !== step.sentenceId;
      if (isLastOfSentence) {
        const totalMs = Date.now() - rec.start;
        const score = Math.max(0, 100 - rec.wrong * 10 - rec.hints * 5 - Math.max(0, totalMs / 1000 - 50) * 0.4);
        const rk = rankOf(score);
        ranksRef.current[sentence.id] = rk;
        setRankNow(rk);
        const ok = !rec.fail;
        const sIdx = unit.sentences.findIndex((s) => s.id === sentence.id);
        update((d) =>
          completeSentence(d, sentence.id, ok, rk, {
            unitId: unit.id,
            unitTitle: unit.title,
            pack: unit.pack,
            bookId: unit.bookId,
            lessonOrd: unit.ord,
            sentenceIndex: sIdx >= 0 ? sIdx + 1 : 1,
            sentenceTotal: unit.sentences.length,
            en: sentence.en,
            zh: sentence.zh,
            mode: modeKey,
            offset: sessionOffset,
            idx,
            steps: steps.length,
            eligibleIds: isDrillMode(modeKey) ? eligibleIds : undefined
          })
        );
      } else {
        setRankNow(undefined);
      }
      setLastInfo({ success: info.success, hints: info.hints || 0 });
      if (info.success) sfxOk();
      else sfxBad();
      setPhase('done');
    },
    [phase, sentence, unit, idx, steps, step, update, route, modeKey, sessionOffset, eligibleIds, persistRecheck]
  );

  /** 重抄通过：把这一句的「重考副本」插到 3 题后；原题先揭晓答案，让用户看清再继续 */
  const passRewrite = (hintsN: number) => {
    const rn = (step?.data?.rn || 0) + 1;
    if (step) {
      const clone: Step = { ...step, key: `${step.key}-r${rn}-${Date.now()}`, data: { ...step.data, recheck: true, rn } };
      setSteps((prev) => {
        const arr = [...prev];
        const at = Math.min(arr.length, idx + 1 + GAP);
        arr.splice(at, 0, clone);
        return arr;
      });
    }
    setRankNow(undefined);
    setLastInfo({ success: false, hints: (lastInfo.hints || 0) + hintsN });
    setPhase('done');
  };

  /* ------------------------------- 下一步 ------------------------------- */
  const next = () => {
    if (idx + 1 >= steps.length) {
      const uid = step?.unitId;
      if (route.mode !== 'review' && uid) {
        const acc = totalRef.current ? okRef.current / totalRef.current : 1;
        const rk = rankOf(Math.round(acc * 100));
        setSumRank(rk);
        const full = findUnit(units, uid);
        const nextOff = sessionOffset + SLICE_SIZE;
        const hasMore = !!full?.auto && sessionOffset + SLICE_SIZE < (full?.sentences.length || 0);
        update((d) => {
          // 长单元分段练：只有整本单元每一句都学过，才算“已通关”
          const allDone = full ? full.sentences.every((s) => !!d.progress[s.id]) : true;
          markLesson(d, uid, rk, allDone);
          // 断点续学指向下一个待练段；本讲练完就清掉
          if (hasMore) noteSession(d, { unitId: uid, mode: modeKey, offset: nextOff, idx: 0, steps: 0 });
          else clearSession(d);
        });
      }
      setPhase('work');
      setFinished(true);
      sfxDone();
      requestAnimationFrame(() => document.querySelector('.content')?.scrollTo({ top: 0 }));
      return;
    }
    window.scrollTo({ top: 0 });
    document.querySelector('.content')?.scrollTo({ top: 0 });
    setIdx(idx + 1);
    setPhase('work');
    setRankNow(undefined);
    stepStartRef.current = Date.now();
  };

  /* --------------------------- 自动朗读 + 快捷键 --------------------------- */
  const variantPeers = sentence?.variant && unit
    ? unit.sentences.filter((x) => x.variant === sentence.variant && x.id !== sentence.id)
    : [];

  useEffect(() => {
    if (finished || !sentence) return;
    if (phase === 'done') {
      if (state.settings.autoSpeak) sayIt(sentence.en);
    } else if ((step.type === 'chunk' || step.type === 'en2zh' || step.type === 'copy') && state.settings.autoSpeak) {
      sayIt(sentence.en);
    }
  }, [idx, phase, finished]);

  /* 慢速跟读：打开后这一页所有朗读都放慢，退出练习自动复位 */
  useEffect(() => {
    setRateOverride(slow ? 0.68 : null);
  }, [slow]);
  useEffect(() => () => setRateOverride(null), []);

  /* 学习记录 v1.5.0：每走一步把“第几课、第几句、第几步、模式”写进 lastPos，
     首页/书库/学习记录页都能一眼看到上次学到哪本书哪一课哪一句 */
  useEffect(() => {
    if (finished || !unit || !sentence) return;
    const sIdx = unit.sentences.findIndex((s) => s.id === sentence.id);
    update((d) => {
      if (route.mode !== 'review') {
        noteSession(d, {
          unitId: unit.id,
          mode: modeKey,
          offset: sessionOffset,
          idx,
          steps: steps.length
        });
      }
      notePos(d, {
        unitId: unit.id,
        unitTitle: unit.title,
        pack: unit.pack,
        bookId: unit.bookId,
        sentenceId: sentence.id,
        sentenceIndex: sIdx >= 0 ? sIdx + 1 : 1,
        sentenceTotal: unit.sentences.length,
        offset: sessionOffset,
        idx,
        steps: steps.length,
        mode: modeKey,
        at: Date.now()
      });
    });
  }, [idx, finished, unit?.id, sentence?.id]);

  /* 键盘：数字键选选项、空格重播这一句 */
  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space' && phase === 'work' && sentence) {
        e.preventDefault();
        sayIt(sentence.en);
        return;
      }
      if (phase === 'work' && /^[1-9]$/.test(e.key)) {
        const btns = document.querySelectorAll<HTMLButtonElement>('.stage .opt-btn');
        const b = btns[Number(e.key) - 1];
        if (b && !b.disabled) {
          e.preventDefault();
          b.click();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, finished, idx, sentence?.id]);

  useEffect(() => {
    if (phase !== 'done' || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, finished, idx]);

  /* ------------------------------- 空状态 ------------------------------- */
  if (!steps.length || !sentence || !unit) {
    const target = findUnit(units, route.unitId);
    const noZh = !!target && route.mode !== 'review' && eligibleSentences(target, playModeOf(route.mode)).length === 0;
    const retPage = target?.bookId && route.mode !== 'review' ? 'book' : route.mode === 'review' ? 'dashboard' : 'courses';
    return (
      <div className="page">
        <div className="empty card">
          <div className="empty-ico"><Icon name={route.mode === 'review' || noZh ? 'check' : 'book'} size={30} /></div>
          <h3>
            {route.mode === 'review'
              ? '暂时没有到期的复习句子'
              : noZh
                ? '这一课没有中文，这个类型练不了'
                : '没有找到这讲课程'}
          </h3>
          <p>
            {route.mode === 'review'
              ? '学完新课之后，句子会按记忆曲线在合适的时间回来找你。'
              : noZh
                ? `「${modeName(modeKey)}」需要中文题面或中文选项，这一课只有英文。请回去换「听写 · 选英文」「听音写英文」或「综合闯关」。`
                : '可能课程已被删除，回到课程列表重新选择。'}
          </p>
          <div className="row gap">
            {retPage === 'book' && target?.bookId ? (
              <button className="btn primary" onClick={() => nav({ page: 'book', unitId: target.bookId, mode: isDrillMode(modeKey) ? modeKey : undefined } as any)}>
                返回本课目录 · 换一种类型
              </button>
            ) : (
              <button className="btn primary" onClick={() => nav({ page: retPage as any })}>
                {retPage === 'dashboard' ? '回首页' : '去课程列表'}
              </button>
            )}
            <button className="btn soft" onClick={back}>返回</button>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- 结算页 ------------------------------- */
  if (finished) {
    const acc = totalRef.current ? Math.round((okRef.current / totalRef.current) * 100) : 100;
    const elapsed = Math.round((Date.now() - sessionStartRef.current) / 1000);
    const sentList = Array.from(new Set(steps.map((s) => s.sentenceId)));
    const nextUnit = (() => {
      if (route.mode === 'review' || !unit) return undefined;
      const siblings = unit.bookId
        ? units.filter((u) => u.bookId === unit.bookId).sort((a, b) => (a.ord || 0) - (b.ord || 0))
        : units;
      const at = siblings.findIndex((u) => u.id === unit.id);
      return at >= 0 ? siblings[at + 1] : undefined;
    })();
    const curOffset = sessionOffset;
    const hasMore = route.mode !== 'review' && !!unit?.auto && curOffset + SLICE_SIZE < (unit?.sentences.length || 0);
    const nextOff = curOffset + SLICE_SIZE;
    const endOff = Math.min(unit?.sentences.length || 0, nextOff + SLICE_SIZE);
    const backToBook = unit.bookId && route.mode !== 'review';
    return (
      <div className="page learn-page">
        <div className="summary card">
          <div className="sum-hero">
            <Ring value={acc / 100} size={132} stroke={11} track="var(--line)" color="var(--brand)">
              <div className="sum-ring-num">
                <b>{acc}%</b>
                <span>正确率</span>
              </div>
            </Ring>
            <div className="sum-text">
              <div className="sum-kicker">{modeName(modeKey)} · 完成</div>
              <h1>{route.mode === 'review' ? '复习完成，记忆又牢了一点' : `《${unit.title}》${modeName(modeKey)}练完了`}</h1>
              <p>{route.mode === 'review' ? '到期句子已经重新排进复习计划。' : `本讲「${modeName(modeKey)}」评级 ${sumRank} —— ${RANK_DESC[sumRank] || ''}`}</p>
              <div className="sum-stats">
                <div><b>{sentList.length}</b><span>句子</span></div>
                <div><b>{totalRef.current}</b><span>步骤</span></div>
                <div><b>+{xpGained}</b><span>XP</span></div>
                <div><b>{elapsed < 60 ? `${elapsed}s` : `${Math.round(elapsed / 60)}min`}</b><span>用时</span></div>
              </div>
            </div>
            <div className="sum-rank">
              <RankBadge rank={sumRank} size="lg" />
            </div>
          </div>

          <div className="sum-list">
            <h3>本讲句子一览</h3>
            {sentList.map((id, i) => {
              const f = map.get(id);
              if (!f) return null;
              return (
                <div className="sum-row" key={id}>
                  <span className="sum-idx">{String(i + 1).padStart(2, '0')}</span>
                  <div className="sum-sent">
                    <div className="sum-en">{f.sentence.en}</div>
                    <div className="sum-zh">{f.sentence.zh}</div>
                  </div>
                  <button className="icon-btn" onClick={() => sayIt(f.sentence.en)} title="朗读"><Icon name="volume" size={18} /></button>
                  <RankBadge rank={ranksRef.current[id]} size="sm" />
                </div>
              );
            })}
          </div>

          <div className="sum-actions">
            {hasMore ? (
              <button className="btn primary lg" onClick={() => nav({ page: 'learn', unitId: route.unitId, mode: route.mode, offset: nextOff, nonce: Date.now() })}>
                继续下一段（第 {nextOff + 1}–{endOff} 句） <Icon name="right" size={18} />
              </button>
            ) : (
              <button className="btn primary lg" onClick={() => nav({ page: 'learn', unitId: route.unitId, mode: route.mode, nonce: Date.now() })}>
                <Icon name="refresh" size={18} /> {unit.auto ? '从这一类型开头再练一遍' : '再练一遍'}
              </button>
            )}
            {hasMore && (
              <button className="btn soft lg" onClick={() => nav({ page: 'learn', unitId: route.unitId, mode: route.mode, offset: curOffset, nonce: Date.now() })}>
                <Icon name="refresh" size={18} /> 再练这一段
              </button>
            )}
            {nextUnit && route.mode !== 'review' && !hasMore && (
              <button className="btn soft lg" onClick={() => nav({ page: 'learn', unitId: nextUnit.id, mode: modeKey, nonce: Date.now() })}>
                下一课（{modeName(modeKey)}）：{nextUnit.title} <Icon name="right" size={18} />
              </button>
            )}
            {backToBook ? (
              <button className="btn soft lg" onClick={() => nav({ page: 'book', unitId: unit.bookId, mode: modeKey })}>
                返回本课目录（{modeName(modeKey)}）
              </button>
            ) : (
              <button className="btn soft lg" onClick={() => nav({ page: route.mode === 'review' ? 'dashboard' : 'courses' })}>
                返回{route.mode === 'review' ? '首页' : '课程列表'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- 练习页 ------------------------------- */
  const pct = idx / steps.length;
  const isLastStep = idx === steps.length - 1;
  const nextIsNewSentence = idx + 1 < steps.length && steps[idx + 1].sentenceId !== step.sentenceId;

  return (
    <div className="page learn-page">
      <div className="learn-top">
        <button className="icon-btn big" onClick={back} title="退出练习">
          <Icon name="left" size={20} />
        </button>
        <div className="learn-head">
          <div className="learn-title">{unit.title}</div>
          <div className="learn-sub">
            {modeName(modeKey)} · 第 {idx + 1} / {steps.length} 步
            {srcLabel && <span className="say-source">音源：{SOURCE_NAME[srcLabel]}</span>}
          </div>
        </div>
        <div className="say-tools">
          <button className={`say-chip ${accent === 'UK' ? 'on' : ''}`} onClick={toggleAccent} title="切换美音 / 英音">
            {accent === 'US' ? '美音 US' : '英音 UK'}
          </button>
          <button className={`say-chip ${slow ? 'on' : ''}`} onClick={() => setSlow((v) => !v)} title="慢速跟读">
            {slow ? '慢速 0.68×' : '常速'}
          </button>
          <button className="say-btn" onClick={() => sayIt(sentence.en)} title="重播这一句（空格）">
            <Icon name="volume" size={18} />
          </button>
        </div>
        <div className="learn-xp">+{xpGained} XP</div>
      </div>
      <div className="learn-progress">
        <div className="lp-fill" style={{ width: `${Math.max(2, pct * 100)}%` }} />
      </div>

      <div className="stage" key={step.key}>
        {phase === 'work' && (
          <div className="stage-card card fade-up">
            <div className="stage-meta">
              <span className="type-chip">
                <Icon
                  name={
                    step.type === 'dictation' ? 'headphone'
                      : step.type === 'copy' ? 'pen'
                      : step.type === 'guess' ? 'target'
                      : step.type === 'chunk' ? 'magic'
                      : step.type === 'en2zh' ? 'translate'
                      : step.type === 'recall' || step.type === 'zh2en' ? 'pen'
                      : 'volume'
                  }
                  size={15}
                />
                {TYPE_LABEL[step.type]}
              </span>
              <span className="stage-tip">{TYPE_TIP[step.type]}</span>
            </div>

            {step.type !== 'listen' && (
            <div className="prompt-zone">
              {step.type === 'guess' && (
                <>
                  <ChunkSentence sentence={sentence} dimOthers focusIdx={step.data.chunkIdx} />
                  <p className="prompt-zh small">{sentence.zh}</p>
                </>
              )}
              {step.type === 'chunk' && (
                <>
                  {sentence.zh ? <p className="prompt-zh">{sentence.zh}</p> : <p className="prompt-zh small">听发音，把语块拼成完整的英文句子。</p>}
                </>
              )}
              {step.type === 'cloze' && <p className="prompt-zh">{sentence.zh || '把空格里的英文补全'}</p>}
              {(step.type === 'recall' || step.type === 'zh2en') && <p className="prompt-zh">{sentence.zh || '（本句没有中文）'}</p>}
              {step.type === 'copy' && (
                <>
                  <p className="prompt-en">{sentence.en}</p>
                  {sentence.zh && <p className="copy-sub-zh">{sentence.zh}</p>}
                </>
              )}
              {step.type === 'en2zh' && (
                <>
                  <p className="prompt-en">{sentence.en}</p>
                  <p className="prompt-zh small">把这句话的中文意思写在下面（意思对即可）。</p>
                </>
              )}
              {step.type === 'dictation' && <p className="prompt-zh small">仔细听发音，把你听到的完整英文句子敲在下面（核对后会显示中文）。</p>}
              {variantPeers.length > 0 && (
                <div className="variant-strip">
                  <span className="vs-label">同句型换词试读（点一下听整句，不用敲）：</span>
                  {variantPeers.map((p) => (
                    <button key={p.id} type="button" className="vs-chip" title={`${p.en} — ${p.zh}`} onClick={() => sayIt(p.en)}>
                      <Icon name="volume" size={12} /> {sentence.variant ? slotLabelOf(sentence.variant, p.en) : p.zh}
                    </button>
                  ))}
                </div>
              )}
            </div>
            )}

            {step.type === 'guess' && <GuessExercise sentence={sentence} step={step} onDone={handleDone} />}
            {step.type === 'chunk' && <ChunkExercise sentence={sentence} step={step} onDone={handleDone} />}
            {step.type === 'cloze' && <ClozeExercise sentence={sentence} step={step} onDone={handleDone} />}
            {(step.type === 'recall' || step.type === 'zh2en') && (
              <RecallExercise sentence={sentence} step={step} onDone={handleDone} failFast={REWRITE_TYPES.includes(step.type)} />
            )}
            {step.type === 'dictation' && (
              <DictationExercise sentence={sentence} step={step} onDone={handleDone} failFast={REWRITE_TYPES.includes(step.type)} />
            )}
            {step.type === 'copy' && <CopyExercise sentence={sentence} step={step} onDone={handleDone} />}
            {step.type === 'en2zh' && <TransExercise sentence={sentence} step={step} onDone={handleDone} />}
            {step.type === 'listen' && <ListenExercise sentence={sentence} step={step} onDone={handleDone} />}
          </div>
        )}
        {phase === 'work' && (
          <div className="kbd-row">
            <span className="kbd-tip">
              {(step.type === 'guess' || step.type === 'listen') ? '数字键 1–4 选择 · ' : ''}空格 重播这一句 · 右上角可切美音 / 英音 / 慢速
            </span>
          </div>
        )}

        {phase === 'rewrite' && (
          <>
            <RewriteStage sentence={sentence} sayIt={sayIt} onPass={passRewrite} />
            <div className="kbd-row">
              <span className="kbd-tip">照着正确句子抄一遍 · 按 Enter 检查 · 抄对后隔 3 题会再考你一次这一句</span>
            </div>
          </>
        )}

        {phase === 'done' && (
          <>
            <div className={`stage-card card reveal-card fade-up ${lastInfo.success ? 'ok' : 'bad'}`}>
              <div className="reveal-top">
                <span className={`fb ${lastInfo.success ? 'ok' : 'bad'}`}>
                  <Icon name={lastInfo.success ? 'check' : 'eye'} size={18} />
                  {lastInfo.success ? '正确！' : '没关系，看懂这一句就是收获'}
                </span>
                <button className="btn soft sm" onClick={() => sayIt(sentence.en)}>
                  <Icon name="volume" size={16} /> 朗读整句
                </button>
              </div>

              <ChunkSentence sentence={sentence} animate onWord={(a) => setPop(a)} />
              <p className="reveal-zh">{sentence.zh || '（导入课程没有提供中文）'}</p>
              <p className="reveal-hint">点击句中的任意单词，可查音标和英文释义。</p>
            </div>

            <AnalysisCard sentence={sentence} rank={rankNow} />

            <div className="next-row">
              <button className="btn primary xl" onClick={next}>
                {isLastStep ? (route.mode === 'review' ? '完成复习' : '完成本讲') : nextIsNewSentence ? '下一句' : '继续'}
                <Icon name="right" size={19} />
              </button>
              <span className="kbd-tip">按 Enter 继续</span>
            </div>
          </>
        )}
      </div>

      {pop && <WordPopover word={pop.word} x={pop.x} y={pop.y} onClose={() => setPop(null)} />}
    </div>
  );
}