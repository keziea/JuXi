import { useEffect, useMemo, useRef, useState } from 'react';
import { VocabItem } from '../types';
import { useSay } from '../lib/useSay';
import { sfxBad, sfxDone, sfxTap } from '../lib/sfx';
import { Icon } from './ui';

/**
 * 本课单词练习（v2.1.0）
 * ------------------------------------------------------------------
 * 就两种，和句子那边一样的两种：
 *   默写：看中文，把英文敲出来；
 *   听写：听发音，把英文敲出来。
 *
 * 规则故意做得简单：
 *   · 敲对 → 下一个；
 *   · 敲错 → 立刻给出正确拼写，要求把这一行重新敲对（不放过），
 *     同时把这个词排到这一轮的末尾，过几个词之后再考一次，直到全对为止。
 * 全部过完才允许进句子训练；中途想走，上面的「回本课」随时可退。
 */
type Drill = 'write' | 'listen';

function norm(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

export default function VocabDrill({
  vocab,
  onDone,
  onExit
}: {
  vocab: VocabItem[];
  onDone: (known: string[]) => void;
  onExit: () => void;
}) {
  const say = useSay();
  const [drill, setDrill] = useState<Drill>('write');
  const [seq, setSeq] = useState<number[]>(() => vocab.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [val, setVal] = useState('');
  const [phase, setPhase] = useState<'ask' | 'ok' | 'bad' | 'done'>('ask');
  const [fixing, setFixing] = useState(false);
  const [passed, setPassed] = useState<Record<number, boolean>>({});
  const [wrong, setWrong] = useState<Record<number, number>>({});
  const inputRef = useRef<HTMLInputElement | null>(null);

  const cur = seq[pos];
  const item = cur !== undefined ? vocab[cur] : undefined;
  const total = vocab.length;
  const cleared = Object.keys(passed).length;

  const speak = (t: string) => {
    try {
      say(t);
    } catch {}
  };

  useEffect(() => {
    if (drill === 'listen' && item && !fixing) speak(item.t);
    // 只在这一题进来时自动播一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, drill]);

  useEffect(() => {
    if (phase === 'bad' || phase === 'ask') inputRef.current?.focus();
  }, [phase, cur]);

  const nextWord = (nextSeq: number[], nextPos: number) => {
    if (nextPos >= nextSeq.length) {
      setPhase('done');
      sfxDone();
      return;
    }
    setPhase('ask');
    setFixing(false);
    setVal('');
    setPos(nextPos);
    setSeq(nextSeq);
  };

  const check = () => {
    if (!item) return;
    const right = norm(item.t);
    const got = norm(val);
    if (!got) return;
    if (got === right) {
      sfxDone();
      setPassed((p) => ({ ...p, [cur]: true }));
      setPhase('ok');
      window.setTimeout(() => nextWord(seq, pos + 1), 380);
      return;
    }
    sfxBad();
    const seen = wrong[cur] || 0;
    setWrong((w) => ({ ...w, [cur]: seen + 1 }));
    setPhase('bad');
    setFixing(true);
    setVal('');
    // 排到这一轮末尾再考一次（最多排两次，避免无限拉长）
    if (seen < 2 && !seq.slice(pos + 1).includes(cur)) {
      setSeq((s) => [...s, cur]);
    }
  };

  const known = useMemo(
    () => vocab.filter((_, i) => passed[i]).map((v) => v.t.toLowerCase()),
    [passed, vocab]
  );

  if (!total) {
    return (
      <div className="vd-wrap">
        <p className="vd-empty">这一课没有抽到单词，直接去练句子就行。</p>
        <button className="btn primary" onClick={onDone.bind(null, [])}>去练句子 <Icon name="right" size={16} /></button>
      </div>
    );
  }

  return (
    <div className="vd-wrap" data-testid="vocab-drill">
      <div className="vd-top">
        <div className="vd-pills">
          <button
            className={`vd-pill ${drill === 'write' ? 'on' : ''}`}
            onClick={() => {
              sfxTap();
              setDrill('write');
            }}
            data-testid="vd-write"
          >
            默写 · 看中文写英文
          </button>
          <button
            className={`vd-pill ${drill === 'listen' ? 'on' : ''}`}
            onClick={() => {
              sfxTap();
              setDrill('listen');
              if (item) speak(item.t);
            }}
            data-testid="vd-listen"
          >
            听写 · 听发音写英文
          </button>
        </div>
        <div className="vd-count">
          {cleared} / {total}
          <button className="btn ghost sm" onClick={onExit}>回本课</button>
        </div>
      </div>

      {phase === 'done' ? (
        <div className="vd-finish">
          <b><Icon name="check" size={18} /> 这课的 {total} 个词都敲对了</b>
          <p>单词过关，接着去练句子：整句默写、听写，句子练顺了才算真会。</p>
          <button className="btn primary" onClick={() => onDone(known)} data-testid="vocab-drill-done">
            去练句子 <Icon name="right" size={16} />
          </button>
        </div>
      ) : (
        <>
          <div className={`vd-stage ${phase === 'bad' ? 'bad' : phase === 'ok' ? 'ok' : ''}`}>
            {drill === 'write' ? (
              <>
                <span className="vd-hint">看中文，把英文敲出来</span>
                <b className="vd-zh" data-testid="vd-prompt">{item?.g}</b>
              </>
            ) : (
              <>
                <span className="vd-hint">听发音，把英文敲出来</span>
                <button className="vd-say" onClick={() => item && speak(item.t)} aria-label="再听一次">
                  <Icon name="volume" size={26} />
                  <span>再听一次</span>
                </button>
              </>
            )}
            {fixing && <span className="vd-fix">这个还没对，把它敲对为止</span>}
          </div>

          <div className="vspell-row">
            <input
              ref={inputRef}
              className={phase === 'bad' ? 'bad' : phase === 'ok' ? 'ok' : ''}
              value={val}
              onChange={(e) => {
                setVal(e.target.value);
                if (phase === 'bad') setPhase('ask');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  check();
                }
              }}
              placeholder="在这里敲英文，回车检查"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              data-testid="vd-input"
            />
            <button className="btn primary" onClick={check} data-testid="vd-check">检查</button>
          </div>

          {phase === 'bad' && item && (
            <div className="vd-feedback" data-testid="vd-bad">
              <span>正确写法：<b className="vd-right">{item.t}</b></span>
              <span>再敲一遍：把这个词重新打对，它会过几个词之后再来一次。</span>
            </div>
          )}
          {phase === 'ok' && (
            <div className="vd-feedback ok"><span>对了，下一个。</span></div>
          )}
        </>
      )}
    </div>
  );
}
