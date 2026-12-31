import { useEffect, useState } from 'react';
import { DictEntry, lookupWord } from '../lib/dict';
import { VOCAB_WORDS } from '../data/vocab';
import { useStore } from '../state/store';
import { Icon } from './ui';
import { useSay } from '../lib/useSay';

export default function WordPopover({ word, x, y, onClose }: { word: string; x: number; y: number; onClose: () => void }) {
  const { state, update } = useStore();
  const say = useSay();
  const [entry, setEntry] = useState<DictEntry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setEntry(null);
    lookupWord(word).then((e) => {
      if (alive) {
        setEntry(e);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, [word]);

  // 点开单词就把它读出来（可在设置里关掉自动朗读）
  useEffect(() => {
    if (state.settings.autoSpeak) say(word);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const w = word.toLowerCase();
  const saved = !!state.words[w];
  const width = 330;
  const left = Math.max(12, Math.min(x - width / 2, window.innerWidth - width - 12));
  const top = y > window.innerHeight - 280 ? Math.max(56, y - 300) : y;

  const toggleSave = () => {
    update((d) => {
      if (d.words[w]) delete d.words[w];
      else {
        const builtin = VOCAB_WORDS.find((v) => v.word.toLowerCase() === w);
        d.words[w] = {
          word: w,
          phonetic: builtin?.phonetic || entry?.phonetic || '',
          def: builtin ? `${builtin.pos} ${builtin.zh}` : entry?.defs?.[0]?.def || '（暂无释义，已收藏待补充）',
          at: Date.now()
        };
      }
    });
  };

  return (
    <>
      <div className="pop-backdrop" onClick={onClose} />
      <div className="word-pop" style={{ left, top, width }}>
        <div className="wp-head">
          <div>
            <span className="wp-word">{w}</span>
            {entry?.phonetic && <span className="wp-phon">{entry.phonetic}</span>}
          </div>
          <div className="wp-actions">
            <button className="icon-btn" title="朗读" onClick={() => say(word)}>
              <Icon name="volume" size={18} />
            </button>
            <button className="icon-btn" title="慢速再读一遍" onClick={() => say(word, { rate: 0.58 })}>
              <Icon name="pause" size={16} />
            </button>
            <button className={`icon-btn ${saved ? 'on' : ''}`} title={saved ? '移出生词本' : '收藏到生词本'} onClick={toggleSave}>
              <Icon name="star" size={18} />
            </button>
            <button className="icon-btn" title="关闭" onClick={onClose}>
              <Icon name="x" size={16} />
            </button>
          </div>
        </div>
        <div className="wp-body">
          {loading && <div className="wp-muted">正在查询释义…</div>}
          {!loading && entry && entry.defs.length > 0 && (
            <ul className="wp-defs">
              {entry.defs.map((d, i) => (
                <li key={i}>
                  <span className="wp-pos">{d.pos}</span>
                  {d.def}
                </li>
              ))}
            </ul>
          )}
          {!loading && (!entry || entry.defs.length === 0) && (
            <div className="wp-muted">离线词库暂未收录这个词。可点击喇叭听发音，或收藏到生词本稍后在权威词典中查。</div>
          )}
          {saved && <div className="wp-saved">已加入生词本 · 可去「背单词」里按卡片复习</div>}
        </div>
      </div>
    </>
  );
}