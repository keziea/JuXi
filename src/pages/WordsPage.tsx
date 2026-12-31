import { useEffect, useState } from 'react';
import { PageProps } from '../nav';
import { useStore } from '../state/store';
import { useSay } from '../lib/useSay';
import { speak, stopSpeak } from '../lib/tts';
import { Icon, PageHead } from '../components/ui';

export default function WordsPage({ nav }: PageProps) {
  const { state, update } = useStore();
  const say = useSay();
  const [q, setQ] = useState('');
  const [playingAll, setPlayingAll] = useState(false);

  const words = Object.values(state.words).sort((a, b) => b.at - a.at);
  const kw = q.trim().toLowerCase();
  const list = kw ? words.filter((w) => w.word.toLowerCase().includes(kw) || (w.def || '').toLowerCase().includes(kw)) : words;
  const s = state.settings;

  useEffect(() => () => stopSpeak(), []);

  /** 全部连读：一个读完自动接下一个，中间留一点间隔；再点一次停止 */
  const playAll = () => {
    if (playingAll) {
      stopSpeak();
      setPlayingAll(false);
      return;
    }
    if (!list.length) return;
    setPlayingAll(true);
    let i = 0;
    const step = () => {
      if (i >= list.length) {
        setPlayingAll(false);
        return;
      }
      const w = list[i++].word;
      speak(w, {
        engine: s.engine,
        accent: s.accent,
        rate: s.rate,
        onEnd: () => setTimeout(step, 420),
        onError: () => setTimeout(step, 120)
      });
    };
    step();
  };

  return (
    <div className="page">
      <PageHead
        title="生词本"
        sub={`共 ${words.length} 个词。在练习或阅读时点击句子里的单词，点星标即可收藏；收藏后还能去「背单词」按卡片复习。`}
        action={<button className="btn primary sm" onClick={() => nav({ page: 'vocab' })} data-testid="go-vocab"><Icon name="word" size={16} /> 去背单词</button>}
      />
      {words.length === 0 ? (
        <div className="empty card">
          <div className="empty-ico"><Icon name="word" size={28} /></div>
          <h3>生词本还是空的</h3>
          <p>去做几道题吧。遇到不认识的词，点它一下，再点星标收藏，这里就会记下来。</p>
          <div className="vocab-empty-actions">
            <button className="btn primary" onClick={() => nav({ page: 'courses' })}>去练一句</button>
            <button className="btn soft" onClick={() => nav({ page: 'vocab' })}>先去背内置词库</button>
          </div>
        </div>
      ) : (
        <>
          <div className="word-tools">
            <div className="word-search">
              <Icon name="eye" size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索单词或释义…" />
              {q && (
                <button className="icon-btn" onClick={() => setQ('')} title="清空">
                  <Icon name="x" size={14} />
                </button>
              )}
            </div>
            <button className={`btn sm ${playingAll ? 'soft' : 'primary'}`} onClick={playAll}>
              <Icon name={playingAll ? 'pause' : 'volume'} size={16} /> {playingAll ? '停止连读' : '全部连读'}
            </button>
            <span className="word-count">{list.length} 个</span>
          </div>

          {list.length === 0 && <p className="lib-note">没有匹配「{q}」的词。</p>}

          <div className="word-list">
            {list.map((w) => (
              <div className="word-row card" key={w.word}>
                <div className="wr-main">
                  <div className="wr-top">
                    <b>{w.word}</b>
                    {w.phonetic && <span className="wr-phon">{w.phonetic}</span>}
                  </div>
                  <div className="wr-def">{w.def}</div>
                </div>
                <button className="icon-btn" onClick={() => say(w.word)} title="朗读"><Icon name="volume" size={18} /></button>
                <button
                  className="icon-btn danger"
                  title="删除"
                  onClick={() => update((d) => { delete d.words[w.word]; })}
                >
                  <Icon name="trash" size={17} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
