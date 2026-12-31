import { PageProps } from '../nav';
import { Unit } from '../types';
import { BUILTIN_UNITS, findUnit, PACKS } from '../data/curriculum';
import { findBook } from '../lib/books';
import { countDue } from '../lib/exercises';
import { isDrillMode, modeName } from '../lib/modes';
import { LEVEL_NAME, dueCount } from '../lib/srs';
import { newWordsLearnedToday, totalDueCount } from '../lib/vocab';
import { useStore } from '../state/store';
import { todayKey } from '../lib/check';
import { Icon, PageHead, RankBadge, Ring } from '../components/ui';

function learnedOf(unit: Unit, progress: Record<string, { lv: number }>): number {
  return unit.sentences.filter((s) => progress[s.id] && progress[s.id].lv > 0).length;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return '夜深了';
  if (h < 11) return '早上好';
  if (h < 13) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

function dateText(): string {
  const d = new Date();
  const w = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日 · 星期${w}`;
}

export default function Dashboard({ nav }: PageProps) {
  const { state } = useStore();
  const units = [...BUILTIN_UNITS, ...state.imported];
  const day = state.stats.daily[todayKey()] || { xp: 0, sentences: 0, steps: 0, correct: 0, total: 0, ms: 0 };
  const goal = state.settings.dailyGoal;
  const due = countDue(units, state.progress);
  const accuracy = day.total ? Math.round((day.correct / day.total) * 100) : 0;
  const wordDue = totalDueCount(state);
  const wordDailyNew = Number(state.settings.wordDailyNew || 10);
  const wordLearnedToday = newWordsLearnedToday(state);
  const wordMastered = Object.values(state.wordProgress || {}).filter((p) => ((p as { stage?: number }).stage || 0) >= 5).length;

  const nextUnit = units.find((u) => !state.lessons[u.id]?.done) || units[0];
  const touched = Object.entries(state.lessons).sort((a, b) => b[1].lastAt - a[1].lastAt)[0];
  const touchedUnit = touched ? findUnit(units, touched[0]) : undefined;
  const ctaLabel = touchedUnit && !state.lessons[touchedUnit.id]?.done ? '继续学习' : touched ? '继续下一课' : '开始第一课';

  // 断点续学：上次练到哪一步，首页直接一键接着
  const ls = state.lastSession;
  const lsUnit = ls && ls.steps > 0 ? findUnit(units, ls.unitId) : undefined;
  const resume = ls && lsUnit ? { unit: lsUnit, sess: ls } : null;
  const resumeText = resume
    ? `上次停在《${resume.unit.title}》第 ${resume.sess.idx + 1}/${resume.sess.steps} 步，接着往下练。`
    : '';
  // v1.5.0：上次学到哪一课、第几句（学习记录）
  const lp = state.lastPos;
  const lpUnit = lp ? findUnit(units, lp.unitId) : undefined;
  const lpBook = lp?.bookId ? findBook(state, lp.bookId) : undefined;
  const lpText =
    lp && lpUnit
      ? `上次学到${lpBook ? `《${lpBook.title}》· ` : ''}「${lp.unitTitle}」第 ${lp.sentenceIndex} / ${lp.sentenceTotal} 句（${modeName(lp.mode)}），共完成 ${state.records?.length || 0} 条句子记录。`
      : '';

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <span className="orb o1" /><span className="orb o2" /><span className="orb o3" />
        </div>
        <div className="hero-main">
          <div className="hero-kicker">{dateText()}</div>
          <h1>{greeting()}，今天也来背几个词、拆几句。</h1>
          <p className="hero-sub">
            {due > 0
              ? `有 ${due} 个句子到了该复习的时间，先复习 5 分钟，再学新课。`
              : resume
              ? resumeText
              : lpText || (touched
              ? `上次学到《${touchedUnit?.title}》。接着往下练，句子会越拆越顺。`
              : '从课程页第一阶第 1 课开始：先过本课单词，再一句一句把完整句子学会、拆开、拼回、写出来。每天 10 分钟就够。')}
          </p>
          {lpText && (due > 0 || resume) && <p className="hero-sub hero-sub-2">{lpText}</p>}
          <div className="hero-actions">
            {resume && (
              <button
                className="btn light lg"
                onClick={() =>
                  nav({
                    page: 'learn',
                    unitId: resume.sess.unitId,
                    mode: resume.sess.mode,
                    ...(isDrillMode(resume.sess.mode) ? {} : { offset: resume.sess.offset }),
                    nonce: Date.now()
                  })
                }
              >
                <Icon name="play" size={18} /> 继续上次 · {resume.unit.title}
              </button>
            )}
            {(!resume || resume.unit.id !== nextUnit.id) && (
              <button className={`btn ${resume ? 'glass' : 'light'} lg`} onClick={() => nav({ page: 'unit', unitId: nextUnit.id })}>
                <Icon name="play" size={18} /> {ctaLabel} · {nextUnit.title}
              </button>
            )}
            {due > 0 && (
              <button className="btn glass lg" onClick={() => nav({ page: 'review' })}>
                <Icon name="review" size={18} /> 今日复习 {due}
              </button>
            )}
            <button className="btn glass lg" onClick={() => nav({ page: 'records' })}>
              <Icon name="check" size={18} /> 学习记录
            </button>
          </div>
        </div>
        <div className="hero-ring">
          <Ring value={goal ? day.sentences / goal : 0} size={148} stroke={12} track="rgba(255,255,255,.18)" color="#F5C56B">
            <div className="hero-ring-num">
              <b>{day.sentences}</b>
              <span>/ {goal} 句</span>
            </div>
          </Ring>
          <div className="hero-ring-label">今日目标</div>
        </div>
      </section>

      <section className="stat-row">
        <div className="stat card">
          <div className="stat-ico t1"><Icon name="book" size={20} /></div>
          <div className="stat-body"><b>{day.sentences}</b><span>今日练句</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t2"><Icon name="target" size={20} /></div>
          <div className="stat-body"><b>{day.total ? `${accuracy}%` : '—'}</b><span>今日正确率</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t3"><Icon name="flame" size={20} /></div>
          <div className="stat-body"><b>{state.stats.streak || 0} 天</b><span>连续打卡</span></div>
        </div>
        <div className="stat card">
          <div className="stat-ico t4"><Icon name="star" size={20} /></div>
          <div className="stat-body"><b>{state.stats.xp || 0}</b><span>累计 XP</span></div>
        </div>
      </section>

      <section className="dash-vocab card">
        <div className="dv-ico"><Icon name="word" size={22} /></div>
        <div className="dv-main">
          <h3>背单词</h3>
          <p>
            {wordDue > 0 || wordLearnedToday < wordDailyNew
              ? `${wordDue} 个单词到期复习 · 今日新词已学 ${Math.min(wordLearnedToday, wordDailyNew)} / ${wordDailyNew}`
              : `今日单词任务已完成 · 已掌握 ${wordMastered} 个词`}
          </p>
        </div>
        <div className="dv-stat"><b>{wordMastered}</b><span>已掌握</span></div>
        <button className="btn primary" onClick={() => nav({ page: 'vocab' })}>
          去背单词 <Icon name="right" size={17} />
        </button>
      </section>

      <section className="dash-two">
        <div className="card review-card">
          <div className="rc-head">
            <div className="rc-ico"><Icon name="review" size={22} /></div>
            <div>
              <h3>间隔复习</h3>
              <p>按记忆曲线，在快忘的时候把句子找回来。</p>
            </div>
          </div>
          <div className="rc-body">
            <div className="rc-num"><b>{due}</b><span>个句子到期</span></div>
            <button className="btn primary" onClick={() => nav({ page: 'review' })}>
              {due > 0 ? '开始复习' : '查看复习计划'} <Icon name="right" size={17} />
            </button>
          </div>
        </div>

        <div className="card method-card">
          <h3>鹿鸣四步法</h3>
          <div className="method-grid">
            <div className="method"><i>1</i><b>看</b><span>听读整句，认识语块</span></div>
            <div className="method"><i>2</i><b>猜</b><span>判断语块是什么成分</span></div>
            <div className="method"><i>3</i><b>拼 / 填</b><span>拼回句子，补全空缺</span></div>
            <div className="method"><i>4</i><b>写 / 听 / 闯关</b><span>默写、听写、看英写中、看中写英，按类型各记进度</span></div>
          </div>
        </div>
      </section>

      <section className="map-section">
        <PageHead
          title="鹿鸣课程 · 六阶阶梯"
          sub={`鹿鸣自编 ${BUILTIN_UNITS.length} 课 ${BUILTIN_UNITS.reduce((n, u) => n + u.sentences.length, 0)} 句 · A0 开口句 → A1 日常句 → A2 交流句 → B1 表达句 → B2 复合句 → C1 长难句 · 每课两段：先过本课单词（可跳过），再练本课句子的语法训练（可跳过）`}
          action={<button className="btn ghost" onClick={() => nav({ page: 'courses' })}>查看全部课程 <Icon name="right" size={16} /></button>}
        />
        {PACKS.map((pack) => (
          <div className="pack-block" key={pack.name}>
            <div className="pack-title">
              <span>{pack.name}</span>
              <em>{pack.desc}</em>
              <button className="btn soft sm" onClick={() => nav({ page: 'lesson', unitId: pack.ids[0] })}>
                进入这一阶第一课 <Icon name="right" size={14} />
              </button>
            </div>
            <div className="unit-grid">
              {pack.ids.map((id, i) => {
                const u = findUnit(units, id);
                if (!u) return null;
                const learned = learnedOf(u, state.progress);
                const lp = state.lessons[u.id];
                const pct = Math.round((learned / u.sentences.length) * 100);
                return (
                  <button className={`unit-card card ${lp?.done ? 'done' : ''}`} key={u.id} onClick={() => nav({ page: 'lesson', unitId: u.id })}>
                    <div className="uc-top">
                      <span className="uc-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="uc-level">{u.level}</span>
                      {lp?.done && <RankBadge rank={lp.best} size="sm" />}
                    </div>
                    <div className="uc-title">{u.title}</div>
                    <div className="uc-sub">{u.subtitle}</div>
                    <div className="uc-bar"><span style={{ width: `${pct}%` }} /></div>
                    <div className="uc-foot"><span>{learned}/{u.sentences.length} 句</span><span>{lp?.done ? '已通关' : learned ? '学习中' : '未开始'}</span></div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}