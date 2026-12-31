import { useState } from 'react';
import { ROLE_META, ROLE_ORDER, Role } from '../types';
import { CLAUSES, PATTERNS, TENSES } from '../data/library';
import { useSay } from '../lib/useSay';
import { Icon, PageHead } from '../components/ui';

const ROLE_EXAMPLE: Record<Role, string> = {
  subj: 'The sun',
  verb: 'rises',
  obj: 'a book',
  pred: 'very kind',
  attr: 'the tallest student',
  adv: 'yesterday',
  comp: 'away',
  conn: 'because',
  excl: 'Look!'
};

const TABS = [
  { k: 'roles', label: '句子成分' },
  { k: 'tenses', label: '时态速查' },
  { k: 'patterns', label: '基本句型' },
  { k: 'clauses', label: '从句速查' }
] as const;

type TabKey = (typeof TABS)[number]['k'];

export default function Library({ nav }: { nav?: (r: any) => void }) {
  const [tab, setTab] = useState<TabKey>('roles');
  const say = useSay();

  return (
    <div className="page">
      <PageHead title="语法库" sub="随时翻查：句子成分、8 大时态、6 大句型、从句速查。想一句一句练，去「鹿鸣课程」或「书库」。" />

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.k} className={`tab ${tab === t.k ? 'active' : ''}`} onClick={() => setTab(t.k)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'roles' && (
        <>
          <p className="lib-note">英文句子的每个语块都在“干活”。记住 9 种角色，看到长句就能一眼分出主次。本软件所有句子都按下面的颜色着色。</p>
          <div className="role-grid">
            {ROLE_ORDER.map((r) => (
              <div key={r} className={`role-card card r-${r}`}>
                <div className="rc-top">
                  <span className="rc-zh">{ROLE_META[r].zh}</span>
                  <span className="rc-en">{ROLE_META[r].en}</span>
                </div>
                <div className="rc-ex">{ROLE_EXAMPLE[r]}</div>
                <p className="rc-hint">{ROLE_META[r].hint}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'tenses' && (
        <div className="table-wrap card">
          <table className="tbl">
            <thead>
              <tr><th>时态</th><th>结构</th><th>什么时候用</th><th>标志词</th><th>例句</th></tr>
            </thead>
            <tbody>
              {TENSES.map((t) => (
                <tr key={t.name}>
                  <td><b>{t.name}</b></td>
                  <td><code>{t.form}</code></td>
                  <td>{t.use}</td>
                  <td className="td-soft">{t.sign}</td>
                  <td>
                    <span className="tbl-ex">{t.ex}</span>
                    <button className="icon-btn inline" onClick={() => say(t.ex)} title="朗读"><Icon name="volume" size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'patterns' && (
        <div className="pattern-grid">
          {PATTERNS.map((p) => (
            <div className="pattern-card card" key={p.name}>
              <div className="pc-name">{p.name}</div>
              <div className="pc-form">{p.form}</div>
              <div className="pc-ex">{p.ex}</div>
              <button className="btn ghost sm" onClick={() => say(p.ex)}><Icon name="volume" size={15} /> 听例句</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'clauses' && (
        <div className="clause-list">
          {CLAUSES.map((c) => (
            <div className="clause-card card" key={c.kind}>
              <div className="clause-head">
                <h3>{c.kind}</h3>
                <code>{c.words}</code>
              </div>
              <p>{c.point}</p>
              <div className="clause-ex">
                <span>{c.ex}</span>
                <button className="icon-btn inline" onClick={() => say(c.ex)}><Icon name="volume" size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
