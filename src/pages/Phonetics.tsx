import { PHONEME_GROUPS } from '../data/phonetics';
import { useSay } from '../lib/useSay';
import { Icon, PageHead } from '../components/ui';

export default function Phonetics() {
  const say = useSay();

  return (
    <div className="page">
      <PageHead
        title="音标教室"
        sub="英式国际音标常用 44 个音：12 个单元音、8 个双元音、24 个辅音。点卡片里的例词就能听发音。"
      />

      <div className="phono-note card">
        <Icon name="info" size={20} />
        <div>
          <b>怎么用这一页</b>
          <p>先听例词，再模仿口型提示。所有例词都已内置离线音频（美音 / 英音各一份），断网也能点。美音和英音的差异主要在元音（如 /ɒ/ 在美音里接近 /ɑː/，/əʊ/ 写作 /oʊ/）和卷舌音 r；本软件的发音口音可在「设置 → 发音」或练习页右上角切换。</p>
        </div>
      </div>

      {PHONEME_GROUPS.map((g) => (
        <section className="phono-group" key={g.key}>
          <div className="pack-title"><span>{g.title}</span><em>{g.desc}</em></div>
          <div className="phono-grid">
            {g.list.map((p) => (
              <div className="phono-card card" key={p.sym}>
                <div className="ph-top">
                  <span className="ph-sym">/{p.sym}/</span>
                  <span className="ph-zh">{p.zh}</span>
                </div>
                <p className="ph-tip">{p.tip}</p>
                <div className="ph-words">
                  {p.words.map((w) => (
                    <button className="ph-word" key={w.w} onClick={() => say(w.w)}>
                      <span className="pw-w">{w.w}</span>
                      <span className="pw-ipa">{w.ipa}</span>
                      <span className="pw-zh">{w.zh}</span>
                      <Icon name="volume" size={14} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}