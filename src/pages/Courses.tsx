import { PageProps } from '../nav';
import { BUILTIN_BOOKS, BUILTIN_UNITS } from '../data/curriculum';
import { useStore } from '../state/store';
import { Icon, PageHead } from '../components/ui';

/**
 * v1.9.0：旧的「16 讲语法课程」已删除，这里改为「拾语课程」——
 * 拾语自编的四册阶梯教材（第一册 A0 → 第四册 B1），一句一句教完整句子。
 * 四册同时也是「内置书」出现在书库最前面，点开书 → 开始闯关 → 选类型 → 按类型继续闯。
 */
export default function Courses({ nav }: PageProps) {
  const { state } = useStore();
  const single = state.imported.filter((u) => !u.bookId);
  const learnedOf = (unitId: string) => {
    const u = BUILTIN_UNITS.find((x) => x.id === unitId);
    if (!u) return 0;
    return u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
  };

  return (
    <div className="page">
      <PageHead
        title="拾语课程"
        sub="拾语自编的四册阶梯教材：第一册 A0 开口句 → 第二册 A1 日常句 → 第三册 A2 交流句 → 第四册 B1 表达句。每册 8 课、每课 6 句，一句一句教完整句子，对话按一问一答排好。"
        action={<button className="btn soft" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={17} /> 导入自己的书</button>}
      />

      <div className="book-grid">
        {BUILTIN_BOOKS.map((b, bi) => {
          const sentences = b.units.reduce((n, u) => n + u.sentences.length, 0);
          const learned = b.units.reduce((n, u) => n + u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length, 0);
          const pct = sentences ? Math.round((learned / sentences) * 100) : 0;
          return (
            <div className="book-card card builtin" key={b.id}>
              <button className="bk-cover" onClick={() => nav({ page: 'book', unitId: b.id })} aria-label={b.title}>
                <span className="bk-cover-t">拾语自编</span>
                <span className="bk-cover-n">第{['一', '二', '三', '四'][bi] || bi + 1}册</span>
              </button>
              <div className="bk-main">
                <div className="bk-title-row">
                  <b className="bk-title">{b.title}</b>
                  <span className="tag ok">{b.level}</span>
                  <span className="tag">{b.units.length} 课 · {sentences} 句</span>
                </div>
                <div className="bk-subtitle">{b.subtitle}</div>
                <div className="bk-progress">
                  <div className="pb"><div className="pb-fill" style={{ width: `${pct}%` }} /></div>
                  <span>已学 {learned} / {sentences} 句 · {pct}%</span>
                </div>
                <div className="bk-actions">
                  <button className="btn primary sm" onClick={() => nav({ page: 'book', unitId: b.id })}>
                    打开书 · 开始闯关 <Icon name="right" size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="pack-block">
        <div className="pack-title"><span>我的单讲导入</span><em>自己粘贴的零散句子；整本书导入会进「书库」，按同样的闯关方式练。</em></div>
        {single.length === 0 ? (
          <div className="empty card small">
            <p>还没有单讲导入。每行一句「英文 ||| 中文」，粘贴即可生成练习。</p>
            <div className="row gap">
              <button className="btn primary" onClick={() => nav({ page: 'import' })}><Icon name="plus" size={17} /> 去导入</button>
              <button className="btn soft" onClick={() => nav({ page: 'books' })}><Icon name="shelf" size={17} /> 打开书库</button>
            </div>
          </div>
        ) : (
          <div className="course-grid">
            {single.map((u) => {
              const learned = u.sentences.filter((s) => state.progress[s.id] && state.progress[s.id].lv > 0).length;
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
