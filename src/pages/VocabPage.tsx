import { useEffect, useMemo, useRef, useState } from 'react';
import { PageProps } from '../nav';
import { recordWordAnswer, useStore } from '../state/store';
import { useSay } from '../lib/useSay';
import { stopSpeak } from '../lib/tts';
import { Icon, IconName, PageHead } from '../components/ui';
import {
  allStudyWords,
  buildChoices,
  buildDailyPlan,
  buildFreePlan,
  builtinWordsOf,
  deckList,
  deckName,
  deckStats,
  deckWords,
  exampleOf,
  formatWordDue,
  hasMeaning,
  newWordsLearnedToday,
  reviewQuestionType,
  SAVED_DECK,
  spellDiff,
  StudyPlanItem,
  StudyWord,
  WORD_STAGE_NAMES,
  WORD_STATUS_NAME,
  WRONG_DECK,
  wordStatus,
  wrongWordsOf
} from '../lib/vocab';

type View = 'home' | 'study' | 'browse';

interface SessionState {
  key: number;
  deckId: string;
  label: string;
  items: StudyPlanItem[];
  idx: number;
  revealed: boolean;
  answered: boolean;
  selected: string;
  typed: string;
  correct: boolean;
  /** 每个词在本次会话里已经回炉过几次（最多一次） */
  retries: Record<string, number>;
  results: { word: string; ok: boolean; isNew: boolean; retry?: boolean }[];
  /** 拼写答错后必须照着重抄一遍正确拼写，抄对之前不许进下一词 */
  needRewrite?: boolean;
  rewrite?: string;
  rewriteOk?: boolean;
}

type Filter = 'all' | 'new' | 'learning' | 'reviewing' | 'mastered' | 'wrong';

const DECK_STORAGE_KEY = 'juxi.vocab.deck';
const SESSION_STORAGE_KEY = 'juxi.vocab.session';

interface SessionSnapshot {
  deckId: string;
  label: string;
  items: StudyPlanItem[];
  idx: number;
  retries: Record<string, number>;
  results: { word: string; ok: boolean; isNew: boolean; retry?: boolean }[];
  ts: number;
}

/** 中途离开（关窗口、切换页面）后还能接着背：把当前这一组的进度存在本地 */
function readSnapshot(): SessionSnapshot | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as SessionSnapshot;
    if (!s || !Array.isArray(s.items) || !s.items.length) return null;
    // 超过 7 天的旧进度就不再提示，免得一直挂着
    if (Date.now() - (s.ts || 0) > 7 * 86400000) return null;
    if ((s.idx || 0) >= s.items.length) return null;
    return s;
  } catch {
    return null;
  }
}

function writeSnapshot(s: SessionSnapshot | null) {
  try {
    if (!s) localStorage.removeItem(SESSION_STORAGE_KEY);
    else localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(s));
  } catch {}
}

function storedDeck(): string {
  try {
    return localStorage.getItem(DECK_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export default function VocabPage({ nav }: PageProps) {
  const { state, update } = useStore();
  const say = useSay();
  const [view, setView] = useState<View>('home');
  const [deckId, setDeckId] = useState<string>(() => {
    const v = storedDeck();
    return v && deckList(state).some((d) => d.id === v) ? v : 'core-a1';
  });
  const [session, setSession] = useState<SessionState | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [browseDeck, setBrowseDeck] = useState<string>('all');
  const [resume, setResume] = useState<SessionSnapshot | null>(() => readSnapshot());
  const [helpOpen, setHelpOpen] = useState(false);
  const cardStartRef = useRef<number>(Date.now());

  useEffect(() => () => stopSpeak(), []);
  useEffect(() => {
    try {
      localStorage.setItem(DECK_STORAGE_KEY, deckId);
    } catch {}
  }, [deckId]);

  const decks = deckList(state);
  const dailyNew = Math.max(1, Number(state.settings.wordDailyNew || 10));
  const learnedToday = newWordsLearnedToday(state);
  const plan = useMemo(() => buildDailyPlan(state, deckId), [state.wordProgress, state.words, state.settings.wordDailyNew, deckId]);
  const freePlan = useMemo(() => buildFreePlan(state, deckId, 20), [state.wordProgress, state.words, deckId]);
  const curDeckStats = deckStats(state, deckId);
  const curDeckName = deckName(state, deckId);
  const limitReached = plan.items.length === 0 && curDeckStats.unseen > 0 && plan.newRemaining === 0;
  const deckWordsList = useMemo(() => deckWords(state, deckId), [state.words, deckId]);
  const allWordsList = useMemo(() => allStudyWords(state), [state.words]);
  const browseDeckWords = useMemo(
    () => (browseDeck === 'all' ? allWordsList : deckWords(state, browseDeck)),
    [browseDeck, allWordsList, state.words]
  );
  const openAllBrowse = () => { setBrowseDeck('all'); setFilter('all'); setView('browse'); };
  const openDeckBrowse = (dId: string) => { setBrowseDeck(dId); setFilter('all'); setView('browse'); };
  const allBuiltin = useMemo(() => [1, 2, 3].flatMap((lv) => builtinWordsOf(lv)), []);
  const totalLearned = Object.values(state.wordProgress || {}).filter((p) => ((p as { stage?: number }).stage || 0) >= 5).length;

  /* ------------------------------ 会话 ------------------------------ */
  const startWithItems = (items: StudyPlanItem[], label: string, sid = deckId) => {
    if (!items.length) return;
    cardStartRef.current = Date.now();
    if (sid !== WRONG_DECK) setDeckId(sid);
    const frozen: StudyPlanItem[] = items.map((it) =>
      it.isNew
        ? { ...it }
        : { ...it, q: it.q || reviewQuestionType(state.wordProgress?.[it.word.word], it.word.word, hasMeaning(it.word)) }
    );
    setSession({
      key: Date.now(),
      deckId: sid,
      label,
      items: frozen,
      idx: 0,
      revealed: false,
      answered: false,
      selected: '',
      typed: '',
      correct: false,
      retries: {},
      results: [],
      needRewrite: false,
      rewrite: '',
      rewriteOk: false
    });
    setView('study');
  };

  const startDaily = (onlyDue = false) => {
    const p = buildDailyPlan(state, deckId);
    const items = onlyDue ? p.items.filter((x) => !x.isNew) : p.items;
    startWithItems(items, onlyDue ? '只复习到期' : '今日背词');
  };

  const startFree = (id = deckId) => {
    const items = buildFreePlan(state, id, 20);
    startWithItems(items, '自由复习', id);
  };

  /** 错题重练：把答错过又还没背熟的词单独拎出来再背一遍 */
  const wrongList = useMemo(() => wrongWordsOf(state), [state.wordProgress, state.words]);
  const startWrong = () => {
    const list = wrongList.slice(0, 20);
    if (!list.length) return;
    startWithItems(list.map((w) => ({ word: w, isNew: false })), '错题重练', WRONG_DECK);
  };

  /** 接着上次没背完的那一组继续 */
  const continueSession = () => {
    const s = resume;
    if (!s) return;
    cardStartRef.current = Date.now();
    setSession({
      key: Date.now(),
      deckId: s.deckId,
      label: s.label,
      items: s.items,
      idx: s.idx,
      revealed: false,
      answered: false,
      selected: '',
      typed: '',
      correct: false,
      retries: s.retries || {},
      results: s.results || [],
      needRewrite: false,
      rewrite: '',
      rewriteOk: false
    });
    setView('study');
  };

  // 每走一张卡就把进度写进本地，关掉窗口也不会丢这一组的进度
  useEffect(() => {
    if (!session) return;
    if (session.idx >= session.items.length) {
      writeSnapshot(null);
      if (resume) setResume(null);
      return;
    }
    const snap: SessionSnapshot = {
      deckId: session.deckId,
      label: session.label,
      items: session.items,
      idx: session.idx,
      retries: session.retries || {},
      results: session.results || [],
      ts: Date.now()
    };
    writeSnapshot(snap);
    setResume(snap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.key, session?.idx]);

  const exitStudy = () => {
    if (session && session.idx > 0 && session.idx < session.items.length) {
      if (!window.confirm(`这一组还剩 ${session.items.length - session.idx} 个词没背，已背下的进度会保留。确定退出吗？`)) return;
    }
    stopSpeak();
    setSession(null);
    setView('home');
  };

  const cur = session && session.idx < session.items.length ? session.items[session.idx] : null;
  const curProg = cur ? state.wordProgress?.[cur.word.word] : undefined;
  // 题型在出卡时冻结在 item.q 上：答题改了记忆阶段也不会把当前这张卡换成别的题型
  const curQType = cur && !cur.isNew ? cur.q || reviewQuestionType(curProg, cur.word.word, hasMeaning(cur.word)) : null;
  const sessionPool = useMemo(() => {
    const sid = session?.deckId || deckId;
    return [...deckWords(state, sid), ...allBuiltin];
  }, [session?.deckId, deckId, state.words, allBuiltin]);
  const choices = useMemo(() => {
    if (!cur || !curQType || curQType === 'spell') return [];
    return buildChoices(cur.word, sessionPool, curQType === 'see-zh' ? 'zh' : 'word');
  }, [cur?.word.word, curQType, sessionPool]);

  // 进入每一张卡：自动发音 + 重新计时
  useEffect(() => {
    if (!session) return;
    const item = session.items[session.idx];
    if (!item) return;
    cardStartRef.current = Date.now();
    if (item.isNew) {
      if (state.settings.autoSpeak) say(item.word.display);
    } else {
      const qt = item.q || reviewQuestionType(state.wordProgress?.[item.word.word], item.word.word, hasMeaning(item.word));
      if (qt === 'listen-word') say(item.word.display);
      else if (qt === 'see-zh' && state.settings.autoSpeak) say(item.word.display);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.key, session?.idx]);

  const finishCard = (result: { word: string; ok: boolean; isNew: boolean }) => {
    setSession((s) => {
      if (!s) return s;
      return {
        ...s,
        results: [...s.results, result],
        idx: s.idx + 1,
        revealed: false,
        answered: false,
        selected: '',
        typed: '',
        correct: false,
        needRewrite: false,
        rewrite: '',
        rewriteOk: false
      };
    });
  };

  /** 新词自评：不认识 / 模糊 / 认识 / 很熟 */
  const rateNew = (rating: 0 | 1 | 2 | 3) => {
    if (!session || !cur) return;
    const ms = Date.now() - cardStartRef.current;
    const item = cur;
    update((d) => {
      recordWordAnswer(d, item.word.word, rating, {
        isNew: true,
        ok: rating > 0,
        ms,
        xp: rating === 0 ? 1 : rating === 1 ? 2 : rating === 2 ? 4 : 5
      });
    });
    finishCard({ word: item.word.word, ok: rating > 0, isNew: true });
  };

  /** 复习题作答：四选一 / 听音选词 / 拼写 */
  const answerReview = (value: string) => {
    if (!session || !cur || !curQType || session.answered) return;
    const ms = Date.now() - cardStartRef.current;
    const item = cur;
    const norm = (v: string) => v.trim().toLowerCase().replace(/[.!?,;:'"]+$/g, '');
    let correct = false;
    if (curQType === 'spell') correct = norm(value) === norm(item.word.word);
    else if (curQType === 'see-zh') correct = value === item.word.zh;
    else correct = value === item.word.display;
    update((d) => {
      recordWordAnswer(d, item.word.word, correct ? 2 : 0, {
        isNew: false,
        ok: correct,
        ms,
        xp: correct ? 4 : 1
      });
    });
    if (correct) say(item.word.display);
    // 拼写题答错：要求照着重抄一遍正确拼写（设置里可关）
    const needRewrite = curQType === 'spell' && !correct && state.settings.wordSpellRewrite !== false;
    setSession((s) =>
      s
        ? {
            ...s,
            answered: true,
            correct,
            selected: value,
            typed: curQType === 'spell' ? value : s.typed,
            needRewrite,
            rewrite: '',
            rewriteOk: false,
            results: [...s.results, { word: item.word.word, ok: correct, isNew: false, retry: !!item.retry }]
          }
        : s
    );
  };

  const nextReview = () => {
    if (!session || !cur) return;
    if (!session.answered) return;
    // 拼写答错还没照着重抄对，不许进下一词
    if (session.needRewrite && !session.rewriteOk) return;
    const item = cur;
    const wrong = !session.correct;
    const done = session.retries?.[item.word.word] || 0;
    setSession((s) => {
      if (!s) return s;
      const retries = { ...(s.retries || {}) };
      const items = [...s.items];
      // 答错的词排到本组末尾再考一遍，回炉这一遍用最简单的「看英文选中文」确认记住
      if (wrong && done < 1) {
        retries[item.word.word] = done + 1;
        items.push({ word: item.word, isNew: false, q: 'see-zh', retry: true });
      }
      return {
        ...s,
        items,
        retries,
        idx: s.idx + 1,
        revealed: false,
        answered: false,
        selected: '',
        typed: '',
        correct: false,
        needRewrite: false,
        rewrite: '',
        rewriteOk: false
      };
    });
  };

  /** 拼写答错后的重抄：抄到完全正确才算过 */
  const onRewrite = (v: string) => {
    if (!cur) return;
    const ok = v.trim().toLowerCase() === cur.word.word.toLowerCase();
    setSession((s) => (s ? { ...s, rewrite: v, rewriteOk: ok } : s));
  };

  const revealNew = () => {
    if (!session) return;
    setSession((s) => (s ? { ...s, revealed: true } : s));
  };

  // 快捷键说明：任意时候按 ? 打开，Esc 关闭
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === '?' && !inInput) {
        e.preventDefault();
        setHelpOpen((v) => !v);
      } else if (e.key === 'Escape' && helpOpen) {
        e.preventDefault();
        setHelpOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [helpOpen]);

  // 键盘快捷键：空格/回车翻释义，1–4 自评或选项，回车下一题
  useEffect(() => {
    if (view !== 'study' || !session) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'Escape') {
        e.preventDefault();
        exitStudy();
        return;
      }
      if (!cur) return;
      if (cur.isNew) {
        if (!session.revealed) {
          if ((e.key === ' ' || e.key === 'Enter') && !inInput) {
            e.preventDefault();
            revealNew();
          }
          return;
        }
        if (['1', '2', '3', '4'].includes(e.key) && !inInput) {
          e.preventDefault();
          rateNew(Number(e.key) - 1 as 0 | 1 | 2 | 3);
        }
        return;
      }
      if (session.answered) {
        if ((e.key === 'Enter' || e.key === ' ') && !inInput) {
          e.preventDefault();
          nextReview();
        }
        return;
      }
      if (curQType !== 'spell' && ['1', '2', '3', '4'].includes(e.key) && !inInput) {
        const c = choices[Number(e.key) - 1];
        if (c) {
          e.preventDefault();
          answerReview(c);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, session, cur?.word.word, curQType, session?.revealed, session?.answered, choices.join('|')]);

  /* ------------------------------ 浏览词表用 ------------------------------ */
  const browseWords = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return browseDeckWords
      .map((w) => ({ w, p: state.wordProgress?.[w.word], st: wordStatus(state.wordProgress?.[w.word]) }))
      .filter(({ w, p, st }) => {
        const hit = filter === 'all'
          ? true
          : filter === 'wrong'
            ? !!p && (p.wrong || 0) > 0 && (p.stage || 0) < 5
            : st === filter;
        return hit && (!kw || w.display.toLowerCase().includes(kw) || w.zh.toLowerCase().includes(kw) || w.pos.toLowerCase().includes(kw));
      });
  }, [browseDeckWords, filter, q, state.wordProgress]);

  /* =============================== 渲染 =============================== */

  const helpNode = helpOpen ? <ShortcutSheet onClose={() => setHelpOpen(false)} /> : null;

  if (view === 'study' && session) {
    return (
      <div className="page vocab-page vocab-study-page">
        <StudyHeader
          label={session.label}
          deckName={deckName(state, session.deckId)}
          idx={session.idx}
          total={session.items.length}
          onExit={exitStudy}
        />
        {!cur ? (
          <DoneCard
            session={session}
            deckLabel={deckName(state, session.deckId)}
            planCount={buildDailyPlan(state, session.deckId).items.length}
            hasFree={buildFreePlan(state, session.deckId, 20).length > 0}
            onAgainDaily={() => startDaily(false)}
            onFree={() => startFree(session.deckId)}
            onHome={exitStudy}
          />
        ) : cur.isNew ? (
          <NewWordCard
            key={`${session.key}-${session.idx}`}
            word={cur.word}
            revealed={session.revealed}
            onReveal={revealNew}
            onSpeak={() => say(cur.word.display)}
            onSpeakSlow={() => say(cur.word.display, { rate: 0.58 })}
            onRate={rateNew}
            onOpenWords={() => { exitStudy(); nav({ page: 'words' }); }}
          />
        ) : (
          <QuizCard
            key={`${session.key}-${session.idx}`}
            word={cur.word}
            qtype={curQType!}
            choices={choices}
            answered={session.answered}
            correct={session.correct}
            selected={session.selected}
            typed={session.typed}
            stage={curProg?.stage ?? 0}
            retry={!!cur.retry}
            onSpeak={() => say(cur.word.display)}
            onSpeakSlow={() => say(cur.word.display, { rate: 0.55 })}
            onAnswer={answerReview}
            onNext={nextReview}
            onTyped={(v) => setSession((s) => (s ? { ...s, typed: v } : s))}
            needRewrite={!!session.needRewrite}
            rewrite={session.rewrite || ''}
            rewriteOk={!!session.rewriteOk}
            onRewrite={onRewrite}
          />
        )}
        {helpNode}
      </div>
    );
  }

  if (view === 'browse') {
    const counts: Record<Filter, number> = { all: browseDeckWords.length, new: 0, learning: 0, reviewing: 0, mastered: 0, wrong: 0 };
    for (const w of browseDeckWords) {
      counts[wordStatus(state.wordProgress?.[w.word])] += 1;
      const p = state.wordProgress?.[w.word];
      if (p && (p.wrong || 0) > 0 && (p.stage || 0) < 5) counts.wrong += 1;
    }
    const browseTitle = browseDeck === 'all' ? '全部单词 · 总表' : `${deckName(state, browseDeck)} · 词表`;
    return (
      <div className="page vocab-page">
        <PageHead
          title={browseTitle}
          sub={`当前共 ${counts.all} 个单词：可以直接搜索、看释义、点「朗读」听发音，也可以切换词库或按熟悉程度筛选。`}
          action={
            <div className="vocab-head-actions">
              <button className="btn soft" onClick={() => setView('home')}><Icon name="left" size={16} /> 返回背单词</button>
              <button className="btn primary" onClick={() => startDaily(false)} disabled={!plan.items.length}><Icon name="play" size={15} /> 开始今日背词</button>
            </div>
          }
        />
        <div className="vocab-browse-decks">
          <span className="vbd-label">切换词库：</span>
          <button type="button" className={`chip ${browseDeck === 'all' ? 'on' : ''}`} onClick={() => { setBrowseDeck('all'); setFilter('all'); }} data-testid="vocab-browse-all">
            全部词库（{allWordsList.length}）
          </button>
          {decks.map((d) => (
            <button
              type="button"
              key={d.id}
              className={`chip ${browseDeck === d.id ? 'on' : ''}`}
              onClick={() => { setBrowseDeck(d.id); setFilter('all'); }}
              data-testid={`vocab-browse-deck-${d.id}`}
            >
              {d.name}（{deckWords(state, d.id).length}）
            </button>
          ))}
        </div>
        <div className="vocab-tools">
          <div className="word-search vocab-search">
            <Icon name="search" size={17} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="输入英文、中文意思或词性搜索…" data-testid="vocab-search" />
            {q && <button className="icon-btn" onClick={() => setQ('')} title="清空"><Icon name="x" size={14} /></button>}
          </div>
          <div className="vocab-filters">
            {([
              ['all', `全部 ${counts.all}`],
              ['new', `未学 ${counts.new}`],
              ['learning', `初学 ${counts.learning}`],
              ['reviewing', `复习中 ${counts.reviewing}`],
              ['mastered', `已掌握 ${counts.mastered}`],
              ['wrong', `错题 ${counts.wrong}`]
            ] as [Filter, string][]).map(([k, label]) => (
              <button key={k} className={`chip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)} data-testid={`vocab-filter-${k}`}>{label}</button>
            ))}
          </div>
        </div>
        {browseDeckWords.length === 0 ? (
          <div className="empty card">
            <div className="empty-ico"><Icon name="star" size={28} /></div>
            <h3>{browseDeck === SAVED_DECK ? '生词本还是空的' : '这个词库暂时没有词'}</h3>
            <p>在句子练习或阅读时点击任意单词，再点星标收藏，它就会出现在这里，并自动进入可背可复习的词库。</p>
            <div className="vocab-empty-actions">
              <button className="btn primary" onClick={() => nav({ page: 'courses' })}>去练一句</button>
              <button className="btn soft" onClick={() => { setDeckId('core-a1'); setBrowseDeck('core-a1'); }}>看内置核心词</button>
            </div>
          </div>
        ) : browseWords.length === 0 ? (
          <p className="lib-note">没有符合条件的词。</p>
        ) : (
          <div className="vocab-word-list">
            {browseWords.map(({ w, p, st }) => {
              const ex = exampleOf(w.word);
              return (
                <div className="vword-row card" key={w.word}>
                  <div className="vword-main">
                    <div className="vword-top">
                      <b className="vword-word">{w.display}</b>
                      {w.phonetic && <span className="vword-phon">{w.phonetic}</span>}
                      {w.pos && <span className="vword-pos">{w.pos}</span>}
                      {browseDeck === 'all' && <span className="tag">{w.source === 'saved' ? '生词本' : w.level === 1 ? 'A1' : w.level === 2 ? 'A2' : w.level === 3 ? 'B1' : '拓展'}</span>}
                      <span className={`vstat vstat-${st}`}>{WORD_STATUS_NAME[st]}</span>
                      {p && <span className="vword-stage">{WORD_STAGE_NAMES[p.stage] || WORD_STAGE_NAMES[0]} · {formatWordDue(p.due)}</span>}
                    </div>
                    <div className="vword-zh">{w.zh}</div>
                    {ex && (
                      <div className="vword-ex">
                        <span className="vword-ex-en">{ex.en}</span>
                        <span className="vword-ex-zh">{ex.zh}</span>
                      </div>
                    )}
                  </div>
                  <div className="vword-side">
                    <button className="vword-say" onClick={() => say(w.display)} title="朗读这个单词"><Icon name="volume" size={16} /> 朗读</button>
                    {p && p.stage >= 3 && (
                      <button
                        className="btn ghost sm"
                        title="把这个词退回「不认识」，10 分钟后重新复习"
                        data-testid={`vocab-refresh-${w.word}`}
                        onClick={() =>
                          update((d) => {
                            const prog = d.wordProgress?.[w.word];
                            if (!prog) return;
                            prog.stage = 0;
                            prog.due = Date.now() + 10 * 60 * 1000;
                            prog.lastAt = Date.now();
                          })
                        }
                      >
                        <Icon name="refresh" size={15} /> 重新熟悉
                      </button>
                    )}
                    {w.source === 'saved' && (
                      <button
                        className="icon-btn danger"
                        title="从生词本移除"
                        onClick={() => update((d) => { delete d.words[w.word]; })}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {helpNode}
      </div>
    );
  }

  /* ------------------------------ 背单词首页 ------------------------------ */
  return (
    <div className="page vocab-page">
      <PageHead
        title="背单词"
        sub="看词自评、看词选义、听音选词、看义拼写，按你的熟悉度自动安排下次复习；背过的词会出现在句子里，学语法也更顺。"
        action={
          <div className="vocab-head-actions">
            <button className="btn primary" onClick={openAllBrowse} data-testid="vocab-open-all">
              <Icon name="list" size={17} /> 查看全部单词（{allWordsList.length}）
            </button>
            <button className="btn soft" onClick={() => openDeckBrowse(deckId)} disabled={!deckWordsList.length}><Icon name="book" size={16} /> 看词表</button>
            <button className="btn ghost" onClick={() => setHelpOpen(true)} title="快捷键说明（按 ? 也能打开）" data-testid="vocab-help"><Icon name="info" size={15} /> 快捷键</button>
          </div>
        }
      />

      {resume && (
        <div className="vocab-resume card" data-testid="vocab-resume">
          <div className="vocab-resume-main">
            <b>上次这一组还剩 {resume.items.length - resume.idx} 个词没背完</b>
            <span>{resume.label} · {deckName(state, resume.deckId)} · 已到 {resume.idx}/{resume.items.length}</span>
          </div>
          <div className="vocab-resume-actions">
            <button className="btn primary sm" onClick={continueSession} data-testid="vocab-resume-go">
              <Icon name="play" size={15} /> 接着背 · 剩 {resume.items.length - resume.idx} 词
            </button>
            <button className="btn ghost sm" onClick={() => { writeSnapshot(null); setResume(null); }}>重新开始</button>
          </div>
        </div>
      )}

      <section className="vocab-hero card">
        <div className="vocab-hero-main">
          <div className="vocab-hero-kicker"><Icon name="spark" size={15} /> 今日词库 · {curDeckName}</div>
          <h2>
            {limitReached
              ? '今日新词额度已用完'
              : plan.items.length > 0
                ? `今天还有 ${plan.items.length} 个词要背`
                : curDeckStats.total === 0
                  ? '这本词库还没有词'
                  : '今日任务已完成'}
          </h2>
          <p className="vocab-hero-sub">
            {limitReached
              ? `今天已学 ${learnedToday} 个新词，达到每日上限 ${dailyNew} 个。可以自由复习，或再增加 5 个新词。`
              : plan.items.length > 0
                ? `${plan.reviewCount} 个到期复习 + ${plan.newCount} 个新词，约 ${Math.max(1, Math.round(plan.items.length * 0.35))} 分钟。`
                : curDeckStats.total === 0
                  ? (deckId === SAVED_DECK ? '去句子练习里点单词收藏，生词本就能直接背。' : '换一个词库试试。')
                  : '可以自由复习一轮，或者换一本词库继续学。'}
          </p>
          <div className="vocab-hero-actions">
            {curDeckStats.total === 0 && deckId === SAVED_DECK ? (
              <button className="btn primary lg" onClick={() => nav({ page: 'courses' })}><Icon name="book" size={17} /> 去练一句收词</button>
            ) : limitReached ? (
              <button
                className="btn primary lg"
                onClick={() => update((d) => { d.settings.wordDailyNew = Math.min(100, dailyNew + 5); })}
                data-testid="vocab-more-new"
              >
                <Icon name="plus" size={17} /> 再加 5 个新词
              </button>
            ) : plan.items.length > 0 ? (
              <button className="btn primary lg" onClick={() => startDaily(false)} data-testid="vocab-start"><Icon name="play" size={17} /> 开始今日背词 · {plan.items.length} 词</button>
            ) : (
              <button className="btn primary lg" onClick={() => startFree()} disabled={!freePlan.length} data-testid="vocab-start"><Icon name="play" size={17} /> 自由复习 · {freePlan.length} 词</button>
            )}
            {/* v2.3.1：次要玩法收成一行灰字，不再和主按钮抢眼 */}
            <div className="vocab-alt-row">
              {!limitReached && plan.items.length > 0 && plan.reviewCount > 0 && plan.newCount > 0 && (
                <button className="va-link" onClick={() => startDaily(true)}>只复习到期 · {plan.reviewCount} 词</button>
              )}
              {/* v2.3.1：额度用完后也要能「自由复习」，否则只能用「再加 5 个新词」逼着人加词 */}
              {freePlan.length > 0 && (limitReached || plan.items.length > 0) && (
                <button className="va-link" onClick={() => startFree()}><Icon name="refresh" size={13} /> 自由复习 · {freePlan.length} 词</button>
              )}
              {wrongList.length > 0 && (
                <button className="va-link" onClick={startWrong} data-testid="vocab-wrong-start" title="把所有答错过、还没背熟的词挑出来再背一轮">
                  <Icon name="flame" size={13} /> 错题重练 · {Math.min(20, wrongList.length)} 词
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="vocab-hero-side">
          <div className="vocab-goal">
            <div className="vocab-goal-top">
              <span>今日新词</span>
              <label className="vocab-goal-select">
                每天
                <select
                  value={dailyNew}
                  onChange={(e) => update((d) => { d.settings.wordDailyNew = Number(e.target.value); })}
                  data-testid="vocab-daily-new"
                >
                  {[5, 10, 15, 20, 30].map((n) => <option key={n} value={n}>{n} 个</option>)}
                </select>
              </label>
            </div>
            <div className="vocab-goal-num"><b>{Math.min(learnedToday, dailyNew)}</b> / {dailyNew}</div>
            <div className="vocab-bar"><i style={{ width: `${Math.min(100, (learnedToday / dailyNew) * 100)}%` }} /></div>
            <div className="vocab-goal-foot">已掌握 {totalLearned} 个词 · 到期复习 {curDeckStats.due} 个{state.stats.streak > 1 ? ` · 连续 ${state.stats.streak} 天` : ''}</div>
          </div>
        </div>
      </section>

      <section className="vocab-all-banner">
        <div className="vab-left">
          <span className="vab-ico"><Icon name="list" size={26} /></span>
          <div className="vab-text">
            <b>想直接翻看所有单词？这里一次全摊开</b>
            <p>内置 A1 / A2 / B1 三本词库共 {allWordsList.filter((w) => w.source === 'builtin').length} 个词{allWordsList.some((w) => w.source === 'saved') ? '，另加你的生词本' : ''}，不用先背词就能直接看、直接搜、点词听读音。</p>
          </div>
        </div>
        <button type="button" className="btn primary lg" onClick={openAllBrowse} data-testid="vocab-open-all-banner">
          打开全部单词总表 <Icon name="right" size={17} />
        </button>
      </section>

      <section className="vocab-section">
        <div className="vocab-sec-head">
          <h3>选择词库</h3>
          <span>点一张卡片切换词库，再点上面的「开始今日背词」</span>
        </div>
        <div className="vocab-decks">
          {decks.map((d) => {
            const st = deckStats(state, d.id);
            const pct = st.total ? Math.round((st.learned / st.total) * 100) : 0;
            const active = d.id === deckId;
            const iconName: IconName = (d.icon as IconName) || 'word';
            return (
              <button
                key={d.id}
                className={`vdeck card ${active ? 'active' : ''}`}
                onClick={() => setDeckId(d.id)}
                data-testid={`vocab-deck-${d.id}`}
              >
                <div className="vdeck-top">
                  <span className="vdeck-ico"><Icon name={iconName} size={19} /></span>
                  <div className="vdeck-title-wrap">
                    <b>{d.name}</b>
                    <span>{st.total} 词{st.due > 0 ? ` · ${st.due} 待复习` : ''}</span>
                  </div>
                  {active && <span className="vdeck-check"><Icon name="check" size={14} /></span>}
                </div>
                <p className="vdeck-desc">{d.desc}</p>
                <div className="vdeck-progress">
                  <div className="vocab-bar"><i style={{ width: `${pct}%` }} /></div>
                  <span>{st.learned}/{st.total} 已学 · {st.mastered} 掌握</span>
                </div>
                <div className="vdeck-foot">
                  {d.id === SAVED_DECK && st.total === 0 ? '去练一句时点词收藏' : st.unseen > 0 ? `还有 ${st.unseen} 个新词` : '新词已学完'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="vocab-two">
        <div className="card vocab-plan-card">
          <h3><Icon name="target" size={18} /> 这一组怎么背</h3>
          <ul className="vocab-rules">
            <li><b>新词</b><span>先看词听音，想一下再点「显示释义」，然后按 1–4 自评熟悉度。</span></li>
            <li><b>复习</b><span>看词选义 → 看义选词 → 听音选词 → 看义拼写，按记忆阶段自动换题型。</span></li>
            <li><b>间隔</b><span>10 分钟 → 8 小时 → 1 天 → 2 天 → 4 天 → 7 天 → 15/30/60 天，越熟越少打扰。</span></li>
            <li><b>键盘</b><span>空格/回车翻开释义，1–4 自评或选项，答完按回车下一题，Esc 退出，按 ? 看全部快捷键。</span></li>
            <li><b>错题</b><span>拼写答错要照着重抄一遍才能进下一词；答错的词会回炉重考，也会进错题本随时重练。</span></li>
          </ul>
        </div>
        <div className="card vocab-plan-card">
          <h3><Icon name="flame" size={18} /> 今日词库进度</h3>
          <div className="vocab-mini-stats">
            <div><b>{curDeckStats.learned}</b><span>已学</span></div>
            <div><b>{curDeckStats.due}</b><span>待复习</span></div>
            <div><b>{curDeckStats.mastered}</b><span>已掌握</span></div>
            <div><b>{curDeckStats.unseen}</b><span>未学</span></div>
          </div>
          <button className="btn soft" onClick={() => openDeckBrowse(deckId)} disabled={!deckWordsList.length}>
            <Icon name="list" size={15} /> 查看当前词库词表（{curDeckStats.total} 词）
          </button>
        </div>
      </section>
      {helpNode}
    </div>
  );
}

/* ============================== 学习卡片 ============================== */

function StudyHeader({ label, deckName: dn, idx, total, onExit }: { label: string; deckName: string; idx: number; total: number; onExit: () => void }) {
  const pct = total ? Math.min(100, Math.round((idx / total) * 100)) : 0;
  return (
    <div className="vstudy-head">
      <button className="btn ghost sm" onClick={onExit} title="退出本组（Esc）"><Icon name="left" size={16} /> 返回</button>
      <div className="vstudy-head-mid">
        <span className="vstudy-label">{label} · {dn}</span>
        <div className="vocab-bar"><i style={{ width: `${pct}%` }} /></div>
      </div>
      <span className="vstudy-count">{Math.min(idx + 1, total)} / {total}</span>
    </div>
  );
}

function WordHead({ word, onSpeak, onSpeakSlow, hideWord }: { word: StudyWord; onSpeak: () => void; onSpeakSlow: () => void; hideWord?: boolean }) {
  return (
    <div className="vcard-head">
      <div className="vcard-wordline">
        {!hideWord ? (
          <>
            <h2 className="vcard-word">{word.display}</h2>
            {word.phonetic && <span className="vcard-phon">{word.phonetic}</span>}
          </>
        ) : (
          <h2 className="vcard-word vcard-word-hidden">看意思，想单词</h2>
        )}
        <div className="vcard-audio">
          <button className="btn soft sm" onClick={onSpeak} title="朗读单词"><Icon name="volume" size={17} /> 听发音</button>
          <button className="btn ghost sm" onClick={onSpeakSlow} title="慢速朗读">慢速</button>
        </div>
      </div>
    </div>
  );
}

function NewWordCard({ word, revealed, onReveal, onSpeak, onSpeakSlow, onRate, onOpenWords }: {
  word: StudyWord;
  revealed: boolean;
  onReveal: () => void;
  onSpeak: () => void;
  onSpeakSlow: () => void;
  onRate: (r: 0 | 1 | 2 | 3) => void;
  onOpenWords: () => void;
}) {
  const ex = useMemo(() => exampleOf(word.word), [word.word]);
  const say = useSay();
  const withMeaning = hasMeaning(word);
  return (
    <div className="vcard-wrap">
      <div className="vcard card" data-testid="vocab-new-card">
        <div className="vcard-tags">
          <span className="vtag new">新词</span>
          <span className="vtag">{word.pos || '生词'}</span>
        </div>
        <WordHead word={word} onSpeak={onSpeak} onSpeakSlow={onSpeakSlow} />
        {!revealed ? (
          <div className="vcard-reveal">
            <p className="vcard-tip">先看单词、听发音，在脑子里想一下它的意思；想不起来就直接翻。</p>
            <button className="btn primary lg" onClick={onReveal} data-testid="vocab-reveal"><Icon name="eye" size={18} /> 显示释义 <kbd>空格</kbd></button>
          </div>
        ) : (
          <>
            <div className="vcard-answer">
              {withMeaning ? (
                <div className="vcard-zh">{word.pos && <span className="vpos">{word.pos}</span>}{word.zh}</div>
              ) : (
                <div className="vcard-nozh">
                  <p>这个词是你在句子里收藏的生词，还没补查释义。先靠发音和拼写记形，也可以去生词本点它在线补查。</p>
                  <button className="btn soft sm" onClick={onOpenWords}><Icon name="star" size={15} /> 去生词本补查释义</button>
                </div>
              )}
              {ex && (
                <div className="vcard-ex">
                  <div className="vcard-ex-line">
                    <button className="icon-btn" onClick={() => say(ex.en)} title="朗读例句"><Icon name="volume" size={15} /></button>
                    <p>{ex.en}</p>
                  </div>
                  <p className="vcard-ex-zh">{ex.zh}</p>
                  <span className="vcard-ex-from">— {ex.unitTitle}</span>
                </div>
              )}
            </div>
            <div className="vcard-rate">
              <div className="vcard-rate-title">你刚才想起来了吗？<span>按 1–4 选择</span></div>
              <div className="vcard-rate-btns">
                <button className="rate-btn rate-again" onClick={() => onRate(0)} data-testid="vocab-rate-0"><kbd>1</kbd><b>不认识</b><span>10 分钟后再来</span></button>
                <button className="rate-btn rate-hard" onClick={() => onRate(1)} data-testid="vocab-rate-1"><kbd>2</kbd><b>模糊</b><span>稍后再巩固</span></button>
                <button className="rate-btn rate-good" onClick={() => onRate(2)} data-testid="vocab-rate-2"><kbd>3</kbd><b>认识</b><span>按记忆节奏复习</span></button>
                <button className="rate-btn rate-easy" onClick={() => onRate(3)} data-testid="vocab-rate-3"><kbd>4</kbd><b>很熟</b><span>拉长复习间隔</span></button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function QuizCard({ word, qtype, choices, answered, correct, selected, typed, stage, retry, needRewrite, rewrite, rewriteOk, onSpeak, onSpeakSlow, onAnswer, onNext, onTyped, onRewrite }: {
  word: StudyWord;
  qtype: 'see-zh' | 'zh-see' | 'listen-word' | 'spell';
  choices: string[];
  answered: boolean;
  correct: boolean;
  selected: string;
  typed: string;
  stage: number;
  retry?: boolean;
  needRewrite: boolean;
  rewrite: string;
  rewriteOk: boolean;
  onSpeak: () => void;
  onSpeakSlow: () => void;
  onAnswer: (v: string) => void;
  onNext: () => void;
  onTyped: (v: string) => void;
  onRewrite: (v: string) => void;
}) {
  const ex = useMemo(() => exampleOf(word.word), [word.word]);
  const say = useSay();
  const inputRef = useRef<HTMLInputElement>(null);
  const rewriteRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (qtype === 'spell' && !answered) inputRef.current?.focus();
  }, [qtype, answered]);
  // 答错后把光标直接送到重抄框，省得再点一下
  useEffect(() => {
    if (needRewrite) rewriteRef.current?.focus();
  }, [needRewrite]);
  const blocked = needRewrite && !rewriteOk;
  const correctValue = qtype === 'see-zh' ? word.zh : word.display;
  const diff = useMemo(() => (qtype === 'spell' && answered && !correct ? spellDiff(typed, word.display) : null), [qtype, answered, correct, typed, word.display]);
  const title =
    qtype === 'see-zh' ? '看英文，选中文意思'
      : qtype === 'zh-see' ? '看中文，选英文单词'
        : qtype === 'listen-word' ? '听发音，选你听到的单词'
          : '看意思，拼写英文单词';

  return (
    <div className="vcard-wrap">
      <div className="vcard card" data-testid="vocab-quiz-card">
        <div className="vcard-tags">
          <span className="vtag review">复习 · {WORD_STAGE_NAMES[Math.min(8, Math.max(0, stage))]}</span>
          {retry && <span className="vtag retry">回炉第 2 遍</span>}
          <span className="vtag">{title}</span>
        </div>

        {qtype === 'see-zh' && <WordHead word={word} onSpeak={onSpeak} onSpeakSlow={onSpeakSlow} />}
        {qtype === 'zh-see' && (
          <div className="vcard-prompt vcard-prompt-zh">
            {word.pos && <span className="vpos">{word.pos}</span>}
            <span>{word.zh}</span>
          </div>
        )}
        {qtype === 'listen-word' && (
          <div className="vcard-listen">
            <button className="vlisten-btn" onClick={onSpeak} title="再听一遍"><Icon name="volume" size={40} /></button>
            <div className="vlisten-side">
              <button className="btn ghost sm" onClick={onSpeakSlow}><Icon name="volume" size={15} /> 慢速再听</button>
            </div>
            <p>点喇叭再听一遍，然后选出你听到的单词</p>
          </div>
        )}
        {qtype === 'spell' && (
          <div className="vcard-prompt vcard-prompt-zh">
            {word.pos && <span className="vpos">{word.pos}</span>}
            <span>{word.zh}</span>
            {word.phonetic && <span className="vcard-phon">{word.phonetic}</span>}
          </div>
        )}

        {qtype === 'spell' ? (
          <form
            className="vspell"
            onSubmit={(e) => {
              e.preventDefault();
              if (!answered) onAnswer(typed);
              else if (!blocked) onNext();
            }}
          >
            <div className="vspell-row">
              <input
                ref={inputRef}
                value={typed}
                onChange={(e) => onTyped(e.target.value)}
                disabled={answered}
                placeholder="在这里输入英文单词，按回车检查"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className={answered ? (correct ? 'ok' : 'bad') : ''}
                data-testid="vocab-spell-input"
              />
              {!answered ? (
                <button type="submit" className="btn primary" disabled={!typed.trim()} data-testid="vocab-spell-check">检查</button>
              ) : (
                <button type="button" className="btn primary" onClick={onNext} disabled={blocked} data-testid="vocab-next" title={blocked ? '先照着正确拼写抄一遍' : '下一词'}>下一词 <kbd>回车</kbd></button>
              )}
            </div>
          </form>
        ) : (
          <div className="voptions" data-testid="vocab-options">
            {choices.map((c, i) => {
              const isCorrect = c === correctValue;
              const isSelected = c === selected;
              const cls = answered ? (isCorrect ? 'correct' : isSelected ? 'wrong' : 'dim') : '';
              return (
                <button
                  key={c + i}
                  className={`voption ${cls}`}
                  disabled={answered}
                  onClick={() => onAnswer(c)}
                  data-testid={`vocab-option-${i}`}
                >
                  <kbd>{i + 1}</kbd>
                  <span>{c}</span>
                  {answered && isCorrect && <Icon name="check" size={18} />}
                  {answered && isSelected && !isCorrect && <Icon name="x" size={18} />}
                </button>
              );
            })}
          </div>
        )}

        {answered && (
          <div className={`vfeedback ${correct ? 'ok' : 'bad'}`} data-testid="vocab-feedback">
            <div className="vfeedback-top">
              <b>{correct ? '答对了！' : '这次没答对'}</b>
              <span>{word.display} {word.phonetic} · {word.pos} {word.zh}</span>
            </div>
            {!correct && diff && (
              <div className="vspell-diff" data-testid="vocab-spell-diff">
                <div className="vspell-diff-row">
                  <span className="vspell-diff-label">你写的</span>
                  <span className="vspell-diff-typed">{typed.trim() || '（空）'}</span>
                </div>
                <div className="vspell-diff-row">
                  <span className="vspell-diff-label">正确拼写</span>
                  <span className="vspell-diff-word">
                    {diff.letters.map((l, i) => (
                      <i key={i} className={l.ok ? 'ok' : 'bad'}>{l.ch}</i>
                    ))}
                    {diff.extra && <i className="bad">＋</i>}
                  </span>
                </div>
                {diff.extra && <p className="vspell-diff-tip">多打了字母，注意词尾。</p>}
              </div>
            )}
            {!correct && needRewrite && (
              <div className={`vrewrite${rewriteOk ? ' ok' : ''}`} data-testid="vocab-rewrite">
                <div className="vrewrite-head">
                  <b>照着正确拼写抄一遍</b>
                  <span>{word.display}</span>
                </div>
                <div className="vrewrite-row">
                  <input
                    ref={rewriteRef}
                    value={rewrite}
                    onChange={(e) => onRewrite(e.target.value)}
                    placeholder="一个字母一个字母抄对，才能进下一词"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    data-testid="vocab-rewrite-input"
                  />
                  {rewriteOk && <span className="vrewrite-ok"><Icon name="check" size={16} /> 抄对了</span>}
                </div>
              </div>
            )}
            {!correct && <p className="vfeedback-tip">{needRewrite ? '已记为「不认识」，10 分钟后会再出现；先照着抄一遍，手里过一遍才记得住。' : '已记为「不认识」，10 分钟后会再出现；先读一遍、拼一遍，记牢它。'}</p>}
            {ex && (
              <div className="vcard-ex">
                <div className="vcard-ex-line">
                  <button className="icon-btn" onClick={() => say(ex.en)} title="朗读例句"><Icon name="volume" size={15} /></button>
                  <p>{ex.en}</p>
                </div>
                <p className="vcard-ex-zh">{ex.zh}</p>
              </div>
            )}
            {qtype !== 'spell' && (
              <button className="btn primary" onClick={onNext} data-testid="vocab-next">下一词 <kbd>回车</kbd></button>
            )}          </div>
        )}
      </div>
    </div>
  );
}

function DoneCard({ session, deckLabel, planCount, hasFree, onAgainDaily, onFree, onHome }: {
  session: SessionState;
  deckLabel: string;
  planCount: number;
  hasFree: boolean;
  onAgainDaily: () => void;
  onFree: () => void;
  onHome: () => void;
}) {
  // 同一个词可能因为答错回炉考了两遍，统计按「最后一遍」算，避免重复计数
  const byWord = new Map<string, { ok: boolean; isNew: boolean }>();
  for (const r of session.results) byWord.set(r.word, { ok: r.ok, isNew: r.isNew });
  const total = byWord.size;
  const ok = [...byWord.values()].filter((r) => r.ok).length;
  const newCnt = [...byWord.values()].filter((r) => r.isNew).length;
  const retryCnt = session.items.filter((i) => i.retry).length;
  const reviewCnt = total - newCnt;
  const acc = total ? Math.round((ok / total) * 100) : 0;
  return (
    <div className="vcard-wrap">
      <div className="vcard card vdone" data-testid="vocab-done">
        <div className="vdone-ico"><Icon name="check" size={38} /></div>
        <h2>这一组完成啦</h2>
        <p className="vdone-sub">{session.label} · {deckLabel}</p>
        <div className="vdone-stats">
          <div><b>{total}</b><span>本组词数</span></div>
          <div><b>{newCnt}</b><span>新学</span></div>
          <div><b>{reviewCnt}</b><span>复习</span></div>
          <div><b>{acc}%</b><span>正确率</span></div>
        </div>
        {retryCnt > 0 && <p className="vdone-note">其中 {retryCnt} 个词答错后已回炉重考过一遍，错题按记忆曲线会再排进复习。</p>}
        <div className="vdone-actions">
          {planCount > 0 && <button className="btn primary lg" onClick={onAgainDaily}>继续今日任务 · {planCount} 词</button>}
          {hasFree && <button className="btn soft lg" onClick={onFree}><Icon name="refresh" size={16} /> 自由复习一轮</button>}
          <button className="btn ghost" onClick={onHome}>返回背单词</button>
        </div>
      </div>
    </div>
  );
}

/* ============================== 快捷键说明 ============================== */

function ShortcutSheet({ onClose }: { onClose: () => void }) {
  const rows: [string, string][] = [
    ['空格 / 回车', '新词卡：翻开释义'],
    ['1 2 3 4', '新词自评（不认识 / 模糊 / 认识 / 很熟）；选择题选第 1–4 项'],
    ['回车', '拼写题：检查答案；答完进下一词'],
    ['Esc', '退出本组（中途退出会再确认一次）'],
    ['?', '打开 / 关闭这张快捷键说明']
  ];
  return (
    <div className="vsheet-mask" onClick={onClose} data-testid="vocab-help-sheet">
      <div className="vsheet card" onClick={(e) => e.stopPropagation()}>
        <div className="vsheet-head">
          <h3>键盘快捷键</h3>
          <button className="icon-btn" onClick={onClose} title="关闭（Esc）"><Icon name="x" size={16} /></button>
        </div>
        <ul className="vsheet-keys">
          {rows.map(([k, d]) => (
            <li key={k}><kbd>{k}</kbd><span>{d}</span></li>
          ))}
        </ul>
        <p className="vsheet-note">全部操作也都能用鼠标完成，快捷键只是让手不用离开键盘。</p>
      </div>
    </div>
  );
}
