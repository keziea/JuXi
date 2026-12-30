import { PageProps } from '../nav';
import { BUILTIN_UNITS, PACKS, findUnit } from '../data/curriculum';
import { useStore } from '../state/store';
import { Icon, PageHead, RankBadge } from '../components/ui';

export default function Courses({ nav }: PageProps) {
  const { state } = useStore();
  const units = [...BUILTIN_UNITS, ...state.imported];
  const learnedOf = (id: string) => {
    const u = findUnit(units, id);
    if (!u) return 0;
    return u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
  };

  return (
    <div className="page">
      <PageHead
        title="语法课程"
        sub="内置 16 讲核心语法（基础 A1 → 提升 B1+），每讲 6 句，全部带语块拆解与语法讲解。"
        action={<button className="btn soft" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={17} /> 导入自己的课程</button>}
      />

      {PACKS.map((pack) => (
        <section className="pack-block" key={pack.name}>
          <div className="pack-title"><span>{pack.name}</span><em>{pack.desc}</em></div>
          <div className="course-grid">
            {pack.ids.map((id, i) => {
              const u = findUnit(units, id);
              if (!u) return null;
              const learned = learnedOf(u.id);
              const lp = state.lessons[u.id];
              const pct = Math.round((learned / u.sentences.length) * 100);
              return (
                <button className="course-card card" key={u.id} onClick={() => nav({ page: 'unit', unitId: u.id })}>
                  <div className="cc-left">
                    <div className="cc-index">{String(i + 1 + (pack.name.includes('A1') ? 0 : pack.name.includes('A2') ? 6 : 11)).padStart(2, '0')}</div>
                    <div className="cc-level">{u.level}</div>
                  </div>
                  <div className="cc-body">
                    <div className="cc-title-row">
                      <h3>{u.title}</h3>
                      {lp?.done ? <RankBadge rank={lp.best} size="sm" /> : <span className="cc-status">{learned ? '学习中' : '未开始'}</span>}
                    </div>
                    <p className="cc-sub">{u.subtitle}</p>
                    <code className="cc-pattern">{u.pattern}</code>
                    <div className="cc-foot">
                      <div className="uc-bar"><span style={{ width: `${pct}%` }} /></div>
                      <span className="cc-count">{learned}/{u.sentences.length} 句</span>
                    </div>
                  </div>
                  <div className="cc-go"><Icon name="right" size={18} /></div>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <section className="pack-block">
        <div className="pack-title"><span>我的导入</span><em>把新概念课文、自己收集的句子粘进来，就能按同样的方式练；整本书请去「书库」按单元练。</em></div>
        {state.imported.filter((u) => !u.bookId).length === 0 ? (
          <div className="empty card small">
            <p>还没有导入单讲课程。每行一句「英文 ||| 中文」，粘贴即可生成练习；整本书导入会自动进「书库」。</p>
            <div className="row gap">
              <button className="btn primary" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={17} /> 去导入</button>
              <button className="btn soft" onClick={() => nav({ page: 'books' })}><Icon name="shelf" size={17} /> 打开书库</button>
            </div>
          </div>
        ) : (
          <div className="course-grid">
            {state.imported.filter((u) => !u.bookId).map((u) => {
              const learned = learnedOf(u.id);
              return (
                <button className="course-card card" key={u.id} onClick={() => nav({ page: 'unit', unitId: u.id })}>
                  <div className="cc-left"><div className="cc-index">导</div><div className="cc-level">{u.level}</div></div>
                  <div className="cc-body">
                    <div className="cc-title-row"><h3>{u.title}</h3><span className="cc-status">{u.sentences.length} 句</span></div>
                    <p className="cc-sub">{u.subtitle}</p>
                    <code className="cc-pattern">自动拆解 · 仅作断句参考</code>
                    <div className="cc-foot">
                      <div className="uc-bar"><span style={{ width: `${Math.round((learned / u.sentences.length) * 100)}%` }} /></div>
                      <span className="cc-count">{learned}/{u.sentences.length} 句</span>
                    </div>
                  </div>
                  <div className="cc-go"><Icon name="right" size={18} /></div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}