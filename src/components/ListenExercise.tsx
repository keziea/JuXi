import { useEffect, useRef, useState } from 'react';
import { useSay } from '../lib/useSay';
import { useStore } from '../state/store';
import { Icon } from './ui';
import type { ExProps } from './Exercises';

/**
 * 听写选择题（v1.6.0）：
 * - kind='en'：播放发音，从 4 个英文句子里选出听到的那句
 * - kind='zh'：播放发音，从 4 个中文意思里选出对应的一项
 */
export default function ListenExercise({ sentence, step, onDone }: ExProps) {
  const { state } = useStore();
  const say = useSay();
  const d = step.data as { kind: 'en' | 'zh'; options: { label: string; ok: boolean }[]; answer: string };
  const [picked, setPicked] = useState<number | null>(null);
  const [slow, setSlow] = useState(false);
  const [plays, setPlays] = useState(0);
  const doneRef = useRef(false);
  const pickedRight = picked !== null && !!d.options[picked]?.ok;

  const play = (useSlow = slow) => {
    const base = state.settings.rate || 1;
    say(sentence.en, { rate: base * (useSlow ? 0.7 : 1) });
    setPlays((p) => p + 1);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (state.settings.autoSpeak) play();
    }, 160);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (i: number) => {
    if (picked !== null || doneRef.current) return;
    doneRef.current = true;
    const ok = !!d.options[i]?.ok;
    setPicked(i);
    // 选完再放一遍整句，让耳朵和眼睛对上
    play();
    setTimeout(() => onDone({ success: ok, hints: 0 }), ok ? 500 : 1150);
  };

  return (
    <div className="ex ex-listen">
      <div className="listen-bar">
        <button className="btn primary lg listen-play" onClick={() => play()}>
          <Icon name="volume" size={21} /> 播放发音
        </button>
        <button
          className={`btn soft ${slow ? 'on' : ''}`}
          onClick={() => {
            setSlow((s) => !s);
            play(!slow);
          }}
        >
          慢速 0.7×
        </button>
        <span className="ex-sub">已播放 {plays} 次 · 听不清可以多放几遍</span>
      </div>
      <p className="ex-q">{d.kind === 'en' ? '选出你听到的那句英文：' : '选出这句话对应的中文：'}</p>
      <div className={`opt-grid listen-opts ${d.kind === 'zh' ? 'is-zh' : 'is-en'}`} role="listbox" aria-label={d.kind === 'en' ? '英文选项' : '中文选项'}>
        {d.options.map((o, i) => {
          const cls =
            picked === i
              ? o.ok
                ? 'right'
                : 'wrong'
              : picked !== null && !pickedRight && o.ok
                ? 'show-right'
                : '';
          return (
            <button key={i} className={`opt-btn ${cls}`} onClick={() => choose(i)} disabled={picked !== null}>
              <span className="opt-key">{i + 1}</span>
              <span className="opt-label">{o.label}</span>
              {picked === i && <Icon name={o.ok ? 'check' : 'x'} size={18} />}
            </button>
          );
        })}
      </div>
      <div className="ex-tools listen-tools">
        <span className="ex-sub">
          {d.kind === 'en' ? '听发音，选英文原句；选完会显示中文。' : '听发音，选中文意思；选完会显示英文原句。'}
        </span>
      </div>
    </div>
  );
}
