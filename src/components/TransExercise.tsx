import { useEffect, useRef, useState } from 'react';
import { judgeZh, normalizeZh } from '../lib/check';
import { useSay } from '../lib/useSay';
import { Icon } from './ui';
import type { ExProps } from './Exercises';

/** 英译中回译：看英文，用自己的话写出中文意思（意思对即可，按字符相似度判定） */
export default function TransExercise({ sentence, onDone }: ExProps) {
  const say = useSay();
  const [val, setVal] = useState('');
  const [fb, setFb] = useState<{ sim: number } | null>(null);
  const [hints, setHints] = useState(0);
  const [tries, setTries] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef(false);
  const zh = (sentence.zh || '').trim();

  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  const submit = () => {
    if (doneRef.current) return;
    if (!normalizeZh(val)) return;
    const r = judgeZh(val, zh);
    if (r.ok) {
      doneRef.current = true;
      setFb(null);
      const h = hints;
      setTimeout(() => onDone({ success: true, hints: h }), 260);
      return;
    }
    setFb({ sim: r.sim });
    setTries((t) => t + 1);
  };

  const hint = () => {
    const plain = zh.replace(/[。！？!?.]+$/, '');
    const n = Math.max(1, Math.ceil(plain.length / 3));
    setVal(plain.slice(0, n));
    setHints((h) => h + 1);
    setFb(null);
    setTimeout(() => ref.current?.focus(), 30);
  };

  const zhLen = zh.replace(/[。！？!?.\s]/g, '').length;

  return (
    <div className="ex ex-typing ex-trans">
      <div className="dict-bar">
        <button className="btn soft" onClick={() => say(sentence.en)}>
          <Icon name="volume" size={18} /> 听整句
        </button>
        <span className="ex-sub">共 {zhLen} 字 · 译出大意即可，意译也算对</span>
      </div>
      <textarea
        ref={ref}
        className="type-area"
        rows={2}
        value={val}
        placeholder="在这里写出这句话的中文意思…"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        onChange={(e) => {
          setVal(e.target.value);
          if (fb) setFb(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />
      {fb && (
        <div className="diff-line">
          <div className="diff-title">还差一点意思（已对上约 {Math.round(fb.sim * 100)}%），再想想，或点「看答案」对照参考译文。</div>
        </div>
      )}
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
        <span className="ex-sub">{tries > 0 ? `已尝试 ${tries} 次` : '按 Enter 检查'}</span>
      </div>
    </div>
  );
}