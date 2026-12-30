import { PageProps } from '../nav';
import { useStore } from '../state/store';
import { useSay } from '../lib/useSay';
import { Icon, PageHead } from '../components/ui';

export default function WordsPage({ nav }: PageProps) {
  const { state, update } = useStore();
  const say = useSay();
  const words = Object.values(state.words).sort((a, b) => b.at - a.at);

  return (
    <div className="page">
      <PageHead
        title="生词本"
        sub={`共 ${words.length} 个词。在练习或阅读时点击句中任意单词，就能查释义并收藏到这里。`}
      />
      {words.length === 0 ? (
        <div className="empty card">
          <div className="empty-ico"><Icon name="word" size={28} /></div>
          <h3>生词本还是空的</h3>
          <p>去做几道题吧。遇到不认识的词，点它一下，再点星标收藏，这里就会记下来。</p>
          <button className="btn primary" onClick={() => nav({ page: 'courses' })}>去练一句</button>
        </div>
      ) : (
        <div className="word-list">
          {words.map((w) => (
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
      )}
    </div>
  );
}