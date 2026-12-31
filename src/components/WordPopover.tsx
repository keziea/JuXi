import { useEffect, useState } from 'react';
import { DictEntry, lookupWord, lookupZh } from '../lib/dict';
import { VOCAB_WORDS } from '../data/vocab';
import { useStore } from '../state/store';
import { Icon } from './ui';
import { useSay } from '../lib/useSay';

/**
 * 点词弹层（v2.0.0）：看书时点某个单词或一段话——
 *   ① 中文释义优先取本课/内置词库（本课语境最准），没有就查有道在线中文释义；
 *   ② 英文释义走 Free Dictionary API；
 *   ③ 自动朗读（可在设置里关掉）、慢速重读、收藏到生词本。
 * zhHint：书里或句子里已经知道的中文（例如句子中文），作为兜底显示。
 */
export default function WordPopover(
  { word, x, y, onClose, zhHint }: { word: string; x: number; y: number; onClose: () => void; zhHint?: string }
) {
  const { state, update } = useStore();
  const say = useSay();
  const [entry, setEntry] = useState<DictEntry | null>(null);
  const [zh, setZh] = useState('');
  const [loading, setLoading] = useState(true);
  const [zhLoading, setZhLoading] = useState(true);

  const w = word.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, '');
  const localZh = VOCAB_WORDS.find((v) => v.word.toLowerCase() === w || v.word.toLowerCase() === word.toLowerCase());
  const phraseZh = localZh ? `${localZh.pos} ${localZh.zh}` : zhHint ? zhHint : '';

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setEntry(null);
    setZhLoading(true);
    setZh('');
    lookupWord(word).then((e) => {
      if (alive) {
        setEntry(e);
        setLoading(false);
      }
    });
    lookupZh(word).then((z) => {
      if (alive) {
        setZh(z);
        setZhLoading(false);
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

  const saved = !!state.words[w];
  const width = 340;
  const left = Math.max(12, Math.min(x - width / 2, window.innerWidth - width - 12));
  const top = y > window.innerHeight - 300 ? Math.max(56, y - 320) : y;
  const mainZh = phraseZh || zh;

  const toggleSave = () => {
    update((d) => {
      if (d.words[w]) delete d.words[w];
      else {
        const builtin = VOCAB_WORDS.find((v) => v.word.toLowerCase() === w);
        d.words[w] = {
          word: w,
          phonetic: builtin?.phonetic || entry?.phonetic || '',
          def: mainZh || entry?.defs?.[0]?.def || '（暂无释义，已收藏待补充）',
          at: Date.now()
        };
      }
    });
  };

  return (
    <>
      <div className="pop-backdrop" onClick={onClose} />
      <div className="word-pop" style={{ left, top, width }} data-testid="word-pop">
        <div className="wp-head">
          <div>
            <span className="wp-word">{word}</span>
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
          {(mainZh || zhLoading) && (
            <div className="wp-zh" data-testid="word-zh">
              {mainZh || '正在查中文…'}
            </div>
          )}
          {loading && <div className="wp-muted">正在查询英文释义…</div>}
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
          {!loading && !zhLoading && !mainZh && (!entry || entry.defs.length === 0) && (
            <div className="wp-muted">离线词库和在线词典都没查到。可以点喇叭听发音，或收藏到生词本稍后再查。</div>
          )}
          {saved && <div className="wp-saved">已加入生词本 · 可去「背单词」里按卡片复习</div>}
        </div>
      </div>
    </>
  );
}
