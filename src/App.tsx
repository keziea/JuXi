import { useCallback, useEffect, useState } from 'react';
import { Route } from './types';
import { StoreProvider, useStore } from './state/store';
import { installKeyFx, setKeyFx } from './lib/keyfx';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import V3Dash from './pages/v3/Dash';
import PathMap from './pages/v3/PathMap';
import Frameworks from './pages/v3/Frameworks';
import FrameworkDetail from './pages/v3/FrameworkDetail';
import FrameworkLearn from './pages/v3/FrameworkLearn';
import Dialogues from './pages/v3/Dialogues';
import DialoguePlay from './pages/v3/DialoguePlay';
import Review3 from './pages/v3/Review3';
import Mistakes from './pages/v3/Mistakes';
import Stats3 from './pages/v3/Stats3';
import VocabPage from './pages/VocabPage';
import RecordsPage from './pages/RecordsPage';
import Courses from './pages/Courses';
import LessonPage from './pages/LessonPage';
import BooksPage from './pages/BooksPage';
import BookPage from './pages/BookPage';
import ReadPage from './pages/ReadPage';
import UnitPage from './pages/UnitPage';
import Learn from './pages/Learn';
import Review from './pages/Review';
import Library from './pages/Library';
import Phonetics from './pages/Phonetics';
import Resources from './pages/Resources';
import ImportPage from './pages/ImportPage';
import WordsPage from './pages/WordsPage';
import StatsPage from './pages/StatsPage';
import SettingsPage from './pages/SettingsPage';

function Shell() {
  const { state } = useStore();
  const [route, setRoute] = useState<Route>({ page: 'dashboard' });
  const [stack, setStack] = useState<Route[]>([]);

  // v2.0.0：键盘敲击反馈（声音 + 输入框下压回弹），设置里有开关
  useEffect(() => {
    installKeyFx();
  }, []);
  useEffect(() => {
    setKeyFx(state.settings.keyFx !== false);
  }, [state.settings.keyFx]);

  const nav = useCallback((r: Route) => {
    setStack((s) => [...s, route]);
    setRoute(r);
    requestAnimationFrame(() => {
      document.querySelector('.content')?.scrollTo({ top: 0 });
    });
  }, [route]);

  const back = useCallback(() => {
    setStack((s) => {
      if (!s.length) {
        setRoute({ page: 'dashboard' });
        return s;
      }
      setRoute(s[s.length - 1]);
      return s.slice(0, -1);
    });
  }, []);

  // Alt + 左方向键 = 返回
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back]);

  let page: React.ReactNode = null;
  const props = { nav, back, route };
  switch (route.page) {
    case 'dashboard': page = <V3Dash {...props} />; break;
    case 'path': page = <PathMap {...props} />; break;
    case 'frameworks': page = <Frameworks {...props} />; break;
    case 'framework': page = <FrameworkDetail {...props} />; break;
    case 'learn-fw': page = <FrameworkLearn key={(route.unitId || '') + (route.nonce || 0)} {...props} />; break;
    case 'dialogues': page = <Dialogues {...props} />; break;
    case 'dialogue': page = <DialoguePlay key={(route.unitId || '') + (route.nonce || 0)} {...props} />; break;
    case 'review3': page = <Review3 {...props} />; break;
    case 'mistakes': page = <Mistakes {...props} />; break;
    case 'stats3': page = <Stats3 {...props} />; break;
    case 'vocab': page = <VocabPage {...props} />; break;
    case 'records': page = <RecordsPage {...props} />; break;
    case 'courses': page = <Courses {...props} />; break;
    case 'lesson': page = <LessonPage {...props} />; break;
    case 'books': page = <BooksPage {...props} />; break;
    case 'book': page = <BookPage {...props} />; break;
    case 'read': page = <ReadPage {...props} />; break;
    case 'unit': page = <UnitPage {...props} />; break;
    case 'learn': page = <Learn key={route.nonce || 0} {...props} />; break;
    case 'review': page = <Review {...props} />; break;
    case 'library': page = <Library nav={nav} />; break;
    case 'phonetics': page = <Phonetics />; break;
    case 'resources': page = <Resources />; break;
    case 'import': page = <ImportPage {...props} />; break;
    case 'words': page = <WordsPage {...props} />; break;
    case 'stats': page = <StatsPage {...props} />; break;
    case 'settings': page = <SettingsPage {...props} />; break;
    default: page = <V3Dash {...props} />;
  }

  return (
    <div className="app">
      <TitleBar />
      <div className="body">
        <Sidebar route={route} nav={nav} />
        <main className="content">
          <div className="page-key" key={route.page + (route.unitId || '') + (route.nonce || 0) + (route.offset || 0)}>
            {page}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}