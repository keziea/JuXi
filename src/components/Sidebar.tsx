import { useEffect, useState } from 'react';
import { Route } from '../types';
import { BUILTIN_UNITS } from '../data/curriculum';
import { countDue } from '../lib/exercises';
import { totalDueCount } from '../lib/vocab';
import { useStore } from '../state/store';
import { Icon, IconName } from './ui';
import { LogoMark } from './Logo';

/**
 * 侧栏（v2.3.0 减负）
 * ------------------------------------------------------------------
 * 以前一屏 13 个入口，三组并排，新用户根本不知道该点哪个。
 * 现在只露 5 个每天要用的（今日学习 / 课程 / 背单词 / 书库 / 学习记录），
 * 其余（间隔复习、语法库、音标教室、生词本、权威资源、导入书籍、学习统计）
 * 收进「更多」里，设置固定在最下面——天天用的留在眼前，偶尔用的点一下再出来。
 */
const NAV: { page: Route['page']; label: string; icon: IconName; group: 'main' | 'more'; badge?: 'review' | 'vocab' }[] = [
  { page: 'dashboard', label: '今日学习', icon: 'home', group: 'main' },
  { page: 'courses', label: '课程', icon: 'book', group: 'main' },
  { page: 'vocab', label: '背单词', icon: 'word', group: 'main', badge: 'vocab' },
  { page: 'books', label: '书库', icon: 'shelf', group: 'main' },
  { page: 'records', label: '学习记录', icon: 'check', group: 'main' },
  { page: 'review', label: '间隔复习', icon: 'review', group: 'more', badge: 'review' },
  { page: 'words', label: '生词本', icon: 'word', group: 'more' },
  { page: 'library', label: '语法库', icon: 'library', group: 'more' },
  { page: 'phonetics', label: '音标教室', icon: 'sound', group: 'more' },
  { page: 'resources', label: '权威资源', icon: 'link', group: 'more' },
  { page: 'import', label: '导入书籍', icon: 'plus', group: 'more' },
  { page: 'stats', label: '学习统计', icon: 'chart', group: 'more' }
];

export default function Sidebar({ route, nav }: { route: Route; nav: (r: Route) => void }) {
  const { state } = useStore();
  const [version, setVersion] = useState('2.2.0');
  useEffect(() => {
    window.juxi?.version().then(setVersion).catch(() => {});
  }, []);

  const units = [...BUILTIN_UNITS, ...state.imported];
  const due = countDue(units, state.progress);
  const wordDue = totalDueCount(state);
  // 选中态归属：课程相关（lesson / 课程单元的 unit、learn、read）归「课程」，书库导入的书归「书库」，复习归「间隔复习」
  const importedHit = state.imported.some((u) => u.id === route.unitId || u.bookId === route.unitId);
  const activePage =
    route.page === 'book' || route.page === 'read' ? 'books'
      : route.page === 'lesson' ? 'courses'
        : route.page === 'unit' || route.page === 'learn'
          ? route.mode === 'review'
            ? 'review'
            : importedHit
              ? 'books'
              : 'courses'
          : route.page;

  // 「更多」默认收起；当前页属于更多组时自动展开，用户收起来后按他自己的来
  const activeInMore = NAV.some((n) => n.group === 'more' && n.page === activePage);
  const [moreOpen, setMoreOpen] = useState(activeInMore);
  useEffect(() => {
    if (activeInMore) setMoreOpen(true);
  }, [activeInMore]);

  const item = (n: (typeof NAV)[number]) => (
    <button
      key={n.page}
      className={`nav-item ${activePage === n.page ? 'active' : ''}`}
      onClick={() => nav({ page: n.page })}
    >
      <Icon name={n.icon} size={19} />
      <span className="nav-label">{n.label}</span>
      {n.badge === 'review' && due > 0 && <span className="nav-badge">{due}</span>}
      {n.badge === 'vocab' && wordDue > 0 && <span className="nav-badge">{wordDue}</span>}
    </button>
  );

  const moreBadge = due > 0 && !activeInMore ? due : 0;

  return (
    <aside className="sidebar">
      <div className="side-logo">
        <LogoMark size={40} />
        <div>
          <div className="side-name">鹿鸣</div>
          <div className="side-tag">背单词 · 练句子 · 学语法</div>
        </div>
      </div>

      <nav className="side-nav">
        <div className="nav-group">
          <div className="nav-group-title">学习</div>
          {NAV.filter((n) => n.group === 'main').map(item)}
        </div>

        <div className={`nav-group nav-more ${moreOpen ? 'open' : ''}`}>
          <button className="nav-more-toggle" onClick={() => setMoreOpen((o) => !o)} data-testid="nav-more">
            <Icon name="plus" size={16} />
            <span>更多</span>
            {moreBadge > 0 && <span className="nav-badge">{moreBadge}</span>}
            <Icon name="down" size={14} />
          </button>
          {moreOpen && <div className="nav-more-list">{NAV.filter((n) => n.group === 'more').map(item)}</div>}
        </div>

        <div className="nav-group">
          {item({ page: 'settings', label: '设置', icon: 'gear', group: 'more' })}
        </div>
      </nav>

      <div className="side-foot">
        <div className="side-quote">每天 10 分钟，<br />一句一句学会说英语。</div>
        <div className="side-ver">v{version} · 本地离线可用</div>
      </div>
    </aside>
  );
}
