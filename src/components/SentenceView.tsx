import React from 'react';
import { Sentence, ROLE_META } from '../types';

export interface WordAnchor {
  word: string;
  x: number;
  y: number;
}

interface Props {
  sentence: Sentence;
  onWord?: (anchor: WordAnchor) => void;
  animate?: boolean;
  dimOthers?: boolean;
  focusIdx?: number;
  className?: string;
}

/** 按句子成分着色的整句渲染；点燃色块，点击任意单词查释义 */
export function ChunkSentence({ sentence, onWord, animate = false, dimOthers = false, focusIdx = -1, className = '' }: Props) {
  const punct = (sentence.en.match(/[.?!]+$/) || [''])[0];
  const lastChunk = sentence.chunks[sentence.chunks.length - 1]?.t || '';
  const tail = punct && !lastChunk.endsWith(punct) ? punct : '';

  return (
    <div className={`sent-line ${animate ? 'sent-anim' : ''} ${className}`}>
      {sentence.chunks.map((c, i) => (
        <span
          key={i}
          className={`chunk r-${c.r} ${dimOthers && focusIdx !== i ? 'dim' : ''} ${focusIdx === i ? 'focus' : ''}`}
          style={animate ? { animationDelay: `${i * 80}ms` } : undefined}
          title={`${ROLE_META[c.r].zh} · ${c.g}`}
        >
          {c.t.split(' ').map((w, j, arr) => {
            const clean = w.replace(/[^A-Za-z'-]/g, '');
            return (
              <React.Fragment key={j}>
                {onWord && clean ? (
                  <span
                    className="wd clickable"
                    onClick={(e) => {
                      e.stopPropagation();
                      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      onWord({ word: clean, x: r.left + r.width / 2, y: r.bottom + 10 });
                    }}
                  >
                    {w}
                  </span>
                ) : (
                  <span className="wd">{w}</span>
                )}
                {j < arr.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </span>
      ))}
      {tail && <span className="sent-tail">{tail}</span>}
    </div>
  );
}