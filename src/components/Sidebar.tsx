import { useEffect, useState } from 'react';
import { Route } from '../types';
import { BUILTIN_UNITS } from '../data/curriculum';
import { countDue } from '../lib/exercises';
import { totalDueCount } from '../lib/vocab';
import { useStore } from '../state/store';
import { Icon, IconName } from './ui';
import { LogoMark } from './Logo';

const NAV: { page: Route['page']; label: string; icon: IconName; group: string }[] = [
  { page: 'dashboard', label: '今日学习', icon: 'home', group: '学习' },
  { page: 'vocab', label: '背单词', icon: 'word', group: '学习' },
  { page: 'records', label: '学习记录', icon: 'check', group: '学习' },
  { page: 'courses', label: '语法课程', icon: 'book', group: '学习' },
  { page: 'books', label: '书库', icon: 'shelf', group: '学习' },
  { page: 'review', label: '间隔复习', icon: 'review', group: '学习' },
  { page: 'library', label: '语法库', icon: 'library', group: '查阅' },
  { page: 'phonetics', label: '音标教室', icon: 'sound', group: '查阅' },
  { page: 'words', label: '生词本', icon: 'word', group: '查阅' },
  { page: 'resources', label: '权威资源', icon: 'link', group: '查阅' },
  { page: 'import', label: '导入书籍', icon: 'plus', group: '工具' },
  { page: 'stats', label: '学习统计', icon: 'chart', group: '工具' },
  { page: 'settings', label: '设置', icon: 'gear', group: '工具' }
];

const GROUPS = ['学习', '查阅', '工具'];

export default function Sidebar({ route, nav }: { route: Route; nav: (r: Route) => void }) {
  const { state } = useStore();
  const [version, setVersion] = useState('1.7.0');
  useEffect(() => {
    window.juxi?.version().then(setVersion).catch(() => {});
  }, []);

  const units = [...BUILTIN_UNITS, ...state.imported];
  const due = countDue(units, state.progress);
  const wordDue = totalDueCount(state);
  const activePage =
    route.page === 'book' ? 'books'
      : route.page === 'unit' || route.page === 'learn'
        ? route.mode === 'review'
          ? 'review'
          : (route.unitId || '').startsWith('bk-')
            ? 'books'
            : 'courses'
        : route.page;

  return (
    <aside className="sidebar">
      <div className="side-logo">
        <LogoMark size={40} />
        <div>
          <div className="side-name">词句</div>
          <div className="side-tag">背单词 · 拆句子 · 练语法</div>
        </div>
      </div>

      <nav className="side-nav">
        {GROUPS.map((g) => (
          <div className="nav-group" key={g}>
            <div className="nav-group-title">{g}</div>
            {NAV.filter((n) => n.group === g).map((n) => (
              <button
                key={n.page}
                className={`nav-item ${activePage === n.page ? 'active' : ''}`}
                onClick={() => nav({ page: n.page })}
              >
                <Icon name={n.icon} size={19} />
                <span className="nav-label">{n.label}</span>
                {n.page === 'review' && due > 0 && <span className="nav-badge">{due}</span>}
                {n.page === 'vocab' && wordDue > 0 && <span className="nav-badge">{wordDue}</span>}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="side-foot">
        <div className="side-quote">每天 10 分钟，<br />一句一句练会语法。</div>
        <div className="side-ver">v{version} · 本地离线可用</div>
      </div>
    </aside>
  );
}