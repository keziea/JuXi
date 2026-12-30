import { PageProps } from '../nav';
import { BUILTIN_UNITS } from '../data/curriculum';
import { useStore } from '../state/store';
import { INTERVALS_H, LEVEL_NAME, isDue } from '../lib/srs';
import { useSay } from '../lib/useSay';
import { Icon, PageHead, RankBadge } from '../components/ui';

export default function Review({ nav }: PageProps) {
  const { state } = useStore();
  const say = useSay();
  const units = [...BUILTIN_UNITS, ...state.imported];
  const now = Date.now();

  const dueList: { unitId: string; unitTitle: string; en: string; zh: string; lv: number; best: string; due: number }[] = [];
  for (const u of units) {
    for (const s of u.sentences) {
      const p = state.progress[s.id];
      if (isDue(p, now)) dueList.push({ unitId: u.id, unitTitle: u.title, en: s.en, zh: s.zh, lv: p.lv, best: p.best, due: p.due });
    }
  }
  dueList.sort((a, b) => a.due - b.due);

  const upcoming = Object.entries(state.progress)
    .filter(([, p]) => !isDue(p, now) && p.lv > 0)
    .sort((a, b) => a[1].due - b[1].due)
    .slice(0, 5);

  return (
    <div className="page">
      <PageHead title="间隔复习" sub="学过的句子会按记忆曲线排期回来：答对升一级、间隔拉长；答错降一级、当天再见。" />

      <div className="review-top">
        <div className="card review-big">
          <div className="rb-left">
            <div className="rb-num"><b>{dueList.length}</b><span>个句子今天到期</span></div>
            <p>{dueList.length ? '复习不是重学：拼一拼、填一填、默一默，几分钟就能把快要忘掉的句子捞回来。' : '干得漂亮，今天没有到期的句子。可以学新课，或者挑一讲再练一遍。'}</p>
          </div>
          <div className="rb-actions">
            {dueList.length > 0 ? (
              <button className="btn primary xl" onClick={() => nav({ page: 'learn', mode: 'review', nonce: Date.now() })}>
                <Icon name="play" size={19} /> 开始复习（{Math.min(10, dueList.length)} 句）
              </button>
            ) : (
              <button className="btn primary xl" onClick={() => nav({ page: 'courses' })}>
                <Icon name="book" size={19} /> 去学新课
              </button>
            )}
          </div>
        </div>

        <div className="card srs-card">
          <h3>记忆等级与复习间隔</h3>
          <div className="srs-steps">
            {LEVEL_NAME.map((n, i) => (
              <div className={`srs-step ${i === 0 ? 'zero' : ''}`} key={n}>
                <b>{n}</b>
                <span>{i === 0 ? '新句' : `${INTERVALS_H[i] >= 24 ? INTERVALS_H[i] / 24 + ' 天' : INTERVALS_H[i] + ' 小时'}`}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {dueList.length > 0 && (
        <section className="due-section">
          <h2 className="sec-title">到期句子</h2>
          <div className="due-list">
            {dueList.map((d, i) => (
              <div className="due-row card" key={i}>
                <div className="sr-idx">{String(i + 1).padStart(2, '0')}</div>
                <div className="sr-main">
                  <div className="due-en">{d.en}</div>
                  <div className="due-meta">{d.zh} <span className="dot">·</span> 出自《{d.unitTitle}》 <span className="dot">·</span> {LEVEL_NAME[d.lv]}</div>
                </div>
                <button className="icon-btn" onClick={() => say(d.en)} title="朗读"><Icon name="volume" size={18} /></button>
                <RankBadge rank={d.best} size="sm" />
              </div>
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="due-section">
          <h2 className="sec-title">接下来要复习的</h2>
          <div className="up-list card">
            {upcoming.map(([id, p]) => {
              let en = '';
              for (const u of units) {
                const s = u.sentences.find((x) => x.id === id);
                if (s) { en = s.en; break; }
              }
              const d = new Date(p.due);
              const diffH = Math.max(1, Math.round((p.due - now) / 3600000));
              return (
                <div className="up-row" key={id}>
                  <span className="up-when">{diffH >= 24 ? `${Math.round(diffH / 24)} 天后` : `${diffH} 小时后`}</span>
                  <span className="up-en">{en}</span>
                  <span className="up-lv">{LEVEL_NAME[p.lv]}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}