import React, { useEffect, useRef, useState } from 'react';
import { ROLE_META, Sentence, Step } from '../types';
import { diffWords, judge, judgeZh, normalize, normalizeZh, DiffTok } from '../lib/check';
import { useSay } from '../lib/useSay';
import { useStore } from '../state/store';
import { Icon } from './ui';

export interface DoneInfo {
  success: boolean;
  hints: number;
}

export interface ExProps {
  sentence: Sentence;
  step: Step;
  onDone: (info: DoneInfo) => void;
  /** v2.0.0：答错即判失败（交给上层进入「照着抄一遍」阶段），而不是原地重试到对 */
  failFast?: boolean;
}

export const TYPE_LABEL: Record<Step['type'], string> = {
  guess: '猜一猜 · 句子成分',
  chunk: '拼块成句',
  cloze: '挖空填空',
  recall: '默写',
  zh2en: '看中文写英文',
  dictation: '听音默写',
  copy: '居中跟打抄写',
  en2zh: '看英文写中文',
  listen: '听音选句 · 四选一'
};

export const TYPE_TIP: Record<Step['type'], string> = {
  guess: '先认一认：这个语块在句子里担什么角色？',
  chunk: '把打散的语块按顺序拼回完整句子。',
  cloze: '看中文，把挖掉的语块补全（按 Enter 检查）。',
  recall: '看中间的中文，敲出完整英文句子（按 Enter 检查；没写出来也可以直接按 Enter 看答案对照）。',
  zh2en: '看中文，敲出完整英文句子（按 Enter 或点「检查」，空着也能查）。',
  dictation: '只听发音（可反复听），把听到的英文句子敲在中间（按 Enter 检查，空着也能查）。',
  copy: '英文原句就在正中间，照着敲；没敲出来按 Enter 或「检查」也能对答案。',
  en2zh: '看中间这句英文，写出中文意思（大意对即可，按 Enter 检查，空着也能查）。',
  listen: '听发音，从四个选项里选出正确的一项（不用打字，数字键 1–4 也可选）。'
};

/* ---------------------------------- 猜一猜 ---------------------------------- */

export function GuessExercise({ sentence, step, onDone }: ExProps) {
  const d = step.data;
  const [picked, setPicked] = useState<number | null>(null);
  const say = useSay();

  const choose = (i: number) => {
    if (picked !== null) return;
    const ok = d.options[i].ok;
    setPicked(i);
    if (ok) setTimeout(() => onDone({ success: true, hints: 0 }), 480);
    else setTimeout(() => onDone({ success: false, hints: 0 }), 950);
  };

  return (
    <div className="ex ex-guess">
      <p className="ex-q">{d.question}</p>
      <div className="opt-grid">
        {d.options.map((o: any, i: number) => (
          <button
            key={i}
            className={`opt-btn ${picked === i ? (o.ok ? 'right' : 'wrong') : ''} ${
              picked !== null && !o.ok && o.label === d.answer ? 'show-right' : ''
            }`}
            onClick={() => choose(i)}
          >
            <span>{o.label}</span>
            {picked === i && <Icon name={o.ok ? 'check' : 'x'} size={16} />}
          </button>
        ))}
      </div>
      <div className="ex-tools">
        <span className="ex-sub">{ROLE_META[sentence.chunks[d.chunkIdx].r].hint}</span>
        <button className="btn ghost sm" onClick={() => say(sentence.en)}>
          <Icon name="volume" size={15} /> 听整句
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- 拼块成句 --------------------------------- */

export function ChunkExercise({ sentence, step, onDone }: ExProps) {
  const order: number[] = step.data.order;
  const n = sentence.chunks.length;
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState(0);
  const [shake, setShake] = useState<number | null>(null);
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const finishedRef = useRef(false);

  const pick = (ci: number) => {
    if (finishedRef.current) return;
    if (ci === placed.length) {
      const np = [...placed, ci];
      setPlaced(np);
      setHintIdx(null);
      if (np.length === n) {
        finishedRef.current = true;
        const w = wrong;
        setTimeout(() => onDone({ success: true, hints: w }), 420);
      }
    } else {
      setWrong((w) => w + 1);
      setShake(ci);
      setTimeout(() => setShake((s) => (s === ci ? null : s)), 380);
    }
  };

  const hint = () => {
    if (placed.length >= n) return;
    setHintIdx(placed.length);
    setWrong((w) => w + 1);
  };

  return (
    <div className="ex ex-chunk">
      <div className="build-line">
        {placed.length === 0 && <span className="build-placeholder">点击下方语块，按正确顺序拼出句子</span>}
        {placed.map((ci) => (
          <span key={ci} className={`chunk build-chip r-${sentence.chunks[ci].r} pop`}>
            {sentence.chunks[ci].t}
          </span>
        ))}
        {placed.length < n && <span className="caret" />}
      </div>

      <div className="pool">
        {order
          .filter((ci) => !placed.includes(ci))
          .map((ci) => (
            <button
              key={ci}
              className={`pool-chip ${shake === ci ? 'shake' : ''} ${hintIdx === ci ? 'hint' : ''}`}
              onClick={() => pick(ci)}
            >
              <span className="pc-en">{sentence.chunks[ci].t}</span>
              <span className="pc-zh">{sentence.chunks[ci].g}</span>
            </button>
          ))}
      </div>

      <div className="ex-tools">
        <button className="btn ghost sm" onClick={hint}>
          <Icon name="spark" size={15} /> 提示下一块
        </button>
        <button className="btn ghost sm" onClick={() => onDone({ success: false, hints: wrong + 1 })}>
          <Icon name="eye" size={15} /> 看答案
        </button>
        <span className="ex-sub">已拼 {placed.length} / {n} 块</span>
      </div>
    </div>
  );
}

/* --------------------------------- 挖空填空 --------------------------------- */

export function ClozeExercise({ sentence, step, onDone }: ExProps) {
  const blanks: number[] = step.data.blanks;
  const [vals, setVals] = useState<Record<number, string>>({});
  const [status, setStatus] = useState<Record<number, 'idle' | 'ok' | 'bad'>>({});
  const [hints, setHints] = useState(0);
  const [tries, setTries] = useState(0);
  const inputsRef = useRef<Record<number, HTMLInputElement | null>>({});
  const doneRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => inputsRef.current[blanks[0]]?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  const check = () => {
    if (doneRef.current) return;
    const ns: Record<number, 'idle' | 'ok' | 'bad'> = { ...status };
    let allOk = true;
    let anyBad = false;
    for (const bi of blanks) {
      if (ns[bi] === 'ok') continue;
      const v = vals[bi] || '';
      if (!normalize(v)) {
        allOk = false;
        continue;
      }
      if (judge(v, sentence.chunks[bi].t)) ns[bi] = 'ok';
      else {
        ns[bi] = 'bad';
        allOk = false;
        anyBad = true;
      }
    }
    setStatus(ns);
    if (allOk) {
      doneRef.current = true;
      const h = hints;
      setTimeout(() => onDone({ success: true, hints: h }), 420);
      return;
    }
    if (anyBad) {
      setTries((t) => t + 1);
      setTimeout(() => {
        setStatus((s) => {
          const t = { ...s };
          for (const k of Object.keys(t)) if (t[k as any] === 'bad') t[k as any] = 'idle';
          return t;
        });
      }, 900);
    }
  };

  const hint = () => {
    const bi = blanks.find((b) => status[b] !== 'ok');
    if (bi === undefined) return;
    const target = sentence.chunks[bi].t;
    const n = Math.max(1, Math.round(target.length / 3));
    setVals((v) => ({ ...v, [bi]: target.slice(0, n) }));
    setStatus((s) => ({ ...s, [bi]: 'idle' }));
    setHints((h) => h + 1);
    setTimeout(() => {
      const el = inputsRef.current[bi];
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }, 30);
  };

  return (
    <div className="ex ex-cloze">
      <div className="cloze-line">
        {sentence.chunks.map((c, i) => {
          if (!blanks.includes(i)) {
            return (
              <span key={i} className={`chunk r-${c.r}`}>
                {c.t}
              </span>
            );
          }
          if (status[i] === 'ok') {
            return (
              <span key={i} className={`chunk r-${c.r} pop`}>
                {c.t}
              </span>
            );
          }
          const width = Math.min(380, Math.max(84, c.t.length * 10.8 + 30));
          return (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              className={`cloze-input ${status[i] === 'bad' ? 'bad shake' : ''}`}
              style={{ width }}
              value={vals[i] || ''}
              placeholder={`${c.t.split(' ').length} 个词`}
              onChange={(e) => {
                setVals((v) => ({ ...v, [i]: e.target.value }));
                if (status[i] === 'bad') setStatus((s) => ({ ...s, [i]: 'idle' }));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  check();
                }
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          );
        })}
      </div>

      <div className="ex-tools">
        <button className="btn primary sm" onClick={check}>
          <Icon name="check" size={16} /> 检查
        </button>
        <button className="btn ghost sm" onClick={hint}>
          <Icon name="spark" size={15} /> 提示开头
        </button>
        <button className="btn ghost sm" onClick={() => onDone({ success: false, hints: hints + 1 })}>
          <Icon name="eye" size={15} /> 看答案
        </button>
        {tries > 0 && <span className="ex-sub">再想想：注意时态、单复数与固定搭配</span>}
      </div>
    </div>
  );
}

/* --------------------------- 默写 / 听写共用输入视图 --------------------------- */

function DiffLine({ diffs, extra }: { diffs: DiffTok[]; extra: string[] }) {
  return (
    <div className="diff-line">
      <div className="diff-title">对照正确答案（绿色 = 写对，红色 = 漏写 / 写错）</div>
      <div className="diff-words">
        {diffs.map((d, i) => (
          <span key={i} className={`dw ${d.s}`}>
            {d.t}
          </span>
        ))}
        {extra.length > 0 && (
          <span className="dw-extra">
            多写：{extra.join(' ')}
          </span>
        )}
      </div>
    </div>
  );
}

export function RecallExercise({ sentence, step, onDone, failFast }: ExProps) {
  const [val, setVal] = useState('');
  const [diff, setDiff] = useState<{ diffs: DiffTok[]; extra: string[] } | null>(null);
  const [hints, setHints] = useState(0);
  const [tries, setTries] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  const submit = () => {
    if (doneRef.current) return;
    // v2.5.0：哪怕一个字都没写，按 Enter / 点检查也照样检测（空着 = 全句漏写，直接进重抄）
    if (judge(val, sentence.en)) {
      doneRef.current = true;
      const h = hints;
      setDiff(null);
      setTimeout(() => onDone({ success: true, hints: h }), 260);
      return;
    }
    setDiff(diffWords(val, sentence.en));
    setTries((t) => t + 1);
    if (failFast) {
      doneRef.current = true;
      const h = hints;
      setTimeout(() => onDone({ success: false, hints: h }), 480);
    }
  };

  const hint = () => {
    const words = sentence.en.split(' ');
    const showN = Math.min(words.length - 1, Math.max(1, Math.floor(words.length / 3)));
    setVal(words.slice(0, showN).join(' ') + ' ');
    setHints((h) => h + 1);
    setDiff(null);
    setTimeout(() => ref.current?.focus(), 30);
  };

  return (
    <div className="ex ex-typing">
      <textarea
        ref={ref}
        className="type-area"
        rows={2}
        value={val}
        placeholder="在这里输入完整的英文句子…"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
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
      {diff && <DiffLine diffs={diff.diffs} extra={diff.extra} />}
      <div className="ex-tools">
        <button className="btn primary sm" onClick={submit}>
          <Icon name="check" size={16} /> 检查
        </button>
        <button className="btn ghost sm" onClick={hint}>
          <Icon name="spark" size={15} /> 提示开头
        </button>
        <button className="btn ghost sm" onClick={() => onDone({ success: false, hints: hints + 1 })}>
          <Icon name="eye" size={15} /> 看答案
        </button>
        <span className="ex-sub">
          共 {sentence.en.split(/\s+/).length} 个词{tries > 0 ? ` · 已尝试 ${tries} 次` : ''}
        </span>
      </div>
    </div>
  );
}

export function DictationExercise({ sentence, step, onDone, failFast }: ExProps) {
  const { state } = useStore();
  const say = useSay();
  const [val, setVal] = useState('');
  const [diff, setDiff] = useState<{ diffs: DiffTok[]; extra: string[] } | null>(null);
  const [hints, setHints] = useState(0);
  const [tries, setTries] = useState(0);
  const [slow, setSlow] = useState(false);
  const [plays, setPlays] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef(false);

  const play = (useSlow = slow) => {
    say(sentence.en, { rate: (state.settings.rate || 1) * (useSlow ? 0.7 : 1) });
    setPlays((p) => p + 1);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (state.settings.autoSpeak) play();
      ref.current?.focus();
    }, 120);
    return () => clearTimeout(t);
  }, []);

  const submit = () => {
    if (doneRef.current) return;
    // v2.5.0：空着也能按 Enter 检测
    if (judge(val, sentence.en)) {
      doneRef.current = true;
      const h = hints;
      setDiff(null);
      setTimeout(() => onDone({ success: true, hints: h }), 260);
      return;
    }
    setDiff(diffWords(val, sentence.en));
    setTries((t) => t + 1);
    if (failFast) {
      doneRef.current = true;
      const h = hints;
      setTimeout(() => onDone({ success: false, hints: h }), 480);
    }
  };

  const hint = () => {
    const words = sentence.en.split(' ');
    setVal(words[0] + ' ');
    setHints((h) => h + 1);
    setDiff(null);
    setTimeout(() => ref.current?.focus(), 30);
  };

  return (
    <div className="ex ex-typing ex-dictation">
      <div className="dict-bar">
        <button className="btn primary lg" onClick={() => play()}>
          <Icon name="volume" size={20} /> 播放发音
        </button>
        <button className={`btn soft ${slow ? 'on' : ''}`} onClick={() => { setSlow((s) => !s); play(!slow); }}>
          慢速 0.7×
        </button>
        <span className="ex-sub">已播放 {plays} 次 · 听不清可以多放几遍</span>
      </div>
      <textarea
        ref={ref}
        className="type-area"
        rows={2}
        value={val}
        placeholder="写下你听到的英文句子…"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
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
      {diff && <DiffLine diffs={diff.diffs} extra={diff.extra} />}
      <div className="ex-tools">
        <button className="btn primary sm" onClick={submit}>
          <Icon name="check" size={16} /> 检查
        </button>
        <button className="btn ghost sm" onClick={hint}>
          <Icon name="spark" size={15} /> 提示首词
        </button>
        <button className="btn ghost sm" onClick={() => onDone({ success: false, hints: hints + 1 })}>
          <Icon name="eye" size={15} /> 看答案
        </button>
        <span className="ex-sub">
          共 {sentence.en.split(/\s+/).length} 个词{tries > 0 ? ` · 已尝试 ${tries} 次` : ''}
        </span>
      </div>
    </div>
  );
}

/** 居中跟打抄写（v2.4.0）：原句居中显示，敲对即过；写错只在原地给红绿对照，继续敲到对为止 */
export function CopyExercise({ sentence, onDone }: ExProps) {
  const say = useSay();
  const [val, setVal] = useState('');
  const [diff, setDiff] = useState<{ diffs: DiffTok[]; extra: string[] } | null>(null);
  const [okFlash, setOkFlash] = useState(false);
  const [tries, setTries] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  const submit = () => {
    if (doneRef.current) return; // v2.5.0：空着按 Enter 也检测（显示整句红字对照）
    if (judge(val, sentence.en)) {
      doneRef.current = true;
      setOkFlash(true);
      setDiff(null);
      say(sentence.en);
      setTimeout(() => onDone({ success: true, hints: 0 }), 700);
      return;
    }
    setDiff(diffWords(val, sentence.en));
    setTries((t) => t + 1);
  };

  const typedWords = normalize(val) ? normalize(val).split(' ').length : 0;
  const totalWords = sentence.en.split(/\s+/).filter(Boolean).length;
  const shownWords = Math.min(typedWords, totalWords);

  return (
    <div className="ex ex-typing ex-copy">
      <textarea
        ref={ref}
        className={`type-area copy-area ${okFlash ? 'ok' : ''}`}
        rows={2}
        value={val}
        placeholder="从中间位置起笔，照着原句往后敲…"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        data-testid="copy-input"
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
      {diff && !okFlash && <DiffLine diffs={diff.diffs} extra={diff.extra} />}
      <div className="ex-tools">
        <button className="btn primary" onClick={submit} disabled={okFlash}>
          <Icon name="check" size={17} /> 检查（Enter）
        </button>
        <button className="btn soft" onClick={() => { say(sentence.en); setTimeout(() => ref.current?.focus(), 20); }}>
          <Icon name="volume" size={17} /> 听发音
        </button>
        <span className="ex-sub">
          {okFlash ? '写得很好！正在进入下一句…' : `你已敲 ${shownWords} / ${totalWords} 词${tries > 0 ? ` · 再试 ${tries} 次后就会更熟` : ''} · 抄错只在原地改，不打断节奏`}
        </span>
      </div>
    </div>
  );
}