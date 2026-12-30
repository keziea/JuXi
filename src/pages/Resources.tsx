import { GRAMMAR_SOURCES, PRON_SOURCES, RESOURCE_GUIDE, ResourceItem } from '../data/resources';
import { Icon, PageHead } from '../components/ui';

function openUrl(url: string) {
  if (!url) return;
  if (window.juxi?.openExternal) window.juxi.openExternal(url);
  else window.open(url, '_blank');
}

function ResCard({ r }: { r: ResourceItem }) {
  return (
    <div className="res-card card">
      <div className="res-head">
        <div>
          <h3>{r.name}</h3>
          <div className="res-org">{r.org}</div>
        </div>
        {r.tag && <span className={`res-tag ${r.tag.includes('内置') ? 'in' : ''}`}>{r.tag}</span>}
      </div>
      <div className="res-level">{r.level}</div>
      <p className="res-desc">{r.desc}</p>
      {r.inApp && (
        <div className="res-inapp">
          <Icon name="check" size={15} /> 软件内用法：{r.inApp}
        </div>
      )}
      {r.url && (
        <button className="btn soft sm" onClick={() => openUrl(r.url)}>
          <Icon name="link" size={15} /> 打开官网 / 页面
        </button>
      )}
    </div>
  );
}

export default function Resources() {
  return (
    <div className="page">
      <PageHead
        title="权威资源"
        sub="语法从哪里学、发音从哪里听，这里都配好了：软件内置 3 个发音 / 查词引擎，外部推荐 8 个语法来源与 7 个发音来源。"
      />

      <div className="res-guide">
        {RESOURCE_GUIDE.map((g) => (
          <div className="card rg-card" key={g.h}>
            <b>{g.h}</b>
            <p>{g.b}</p>
          </div>
        ))}
      </div>

      <section className="res-section">
        <div className="pack-title"><span>语法来源 · 最标准的一套组合</span><em>一本系统教材 + 一个在线权威 + 一本方法论书，够用很久</em></div>
        <div className="res-grid">
          {GRAMMAR_SOURCES.map((r) => <ResCard r={r} key={r.name} />)}
        </div>
      </section>

      <section className="res-section">
        <div className="pack-title"><span>发音来源 · 最标准的一套组合</span><em>整句跟读用内置发音，单词语音查剑桥 / 韦氏，音标入门看 BBC 44 音</em></div>
        <div className="res-grid">
          {PRON_SOURCES.map((r) => <ResCard r={r} key={r.name} />)}
        </div>
      </section>
    </div>
  );
}