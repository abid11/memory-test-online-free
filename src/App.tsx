import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CookieConsentState,
  DailyRecord,
  MemoryMode,
  RouteMode,
  SITE_FULL_TITLE,
  SITE_NAME,
  TestResult,
  ThemePreference,
} from './types/memory';
import {
  BestsMap,
  calculateDailyStreak,
  clearHistoryData,
  loadBests,
  loadCookieConsent,
  loadDailyRecords,
  loadHistory,
  loadSoundEnabled,
  loadTheme,
  saveCookieConsent,
  saveDailyRecord,
  saveSoundEnabled,
  saveTestResult,
  saveTheme,
} from './utils/storage';
import { updateDocumentSeo } from './utils/seo';
import { getBlogBySlug } from './data/blogs';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CookieBanner } from './components/layout/CookieBanner';
import { HomePage } from './pages/HomePage';
import { BlogIndexPage } from './pages/BlogIndexPage';
import { BlogArticlePage } from './pages/BlogArticlePage';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ContactPage } from './pages/ContactPage';

function normalizePath(rawPath: string): string {
  const clean = rawPath.split('?')[0].split('#')[0];
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean.slice(0, -1) : clean;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [activeMode, setActiveMode] = useState<RouteMode>('number');
  const [theme, setTheme] = useState<ThemePreference>(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const [cookieConsent, setCookieConsent] = useState<CookieConsentState>(() => loadCookieConsent());
  const [history, setHistory] = useState<TestResult[]>(() => loadHistory());
  const [bests, setBests] = useState<BestsMap>(() => loadBests());
  const [dailyRecords, setDailyRecords] = useState<Record<string, DailyRecord>>(() =>
    loadDailyRecords()
  );

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Listen to browser back/forward navigation (clean History API)
  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((rawPath: string) => {
    const target = normalizePath(rawPath);
    if (typeof window !== 'undefined' && normalizePath(window.location.pathname) !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const blogArticle = useMemo(() => {
    if (currentPath.startsWith('/blog/')) {
      const slug = currentPath.slice('/blog/'.length);
      return getBlogBySlug(slug) ?? null;
    }
    return null;
  }, [currentPath]);

  // Update <title>, meta description, OG tags, canonical URL, and JSON-LD per route
  useEffect(() => {
    if (currentPath === '/') {
      updateDocumentSeo({
        title: SITE_FULL_TITLE,
        description:
          'Take a free memory test online. Measure number, sequence, word, visual pattern, and card matching memory with percentile estimates, daily challenges, and progress charts.',
        path: '/',
        ogType: 'website',
      });
    } else if (currentPath === '/blog') {
      updateDocumentSeo({
        title: `Memory Science Blog — 10 Evidence-Based Guides | ${SITE_NAME}`,
        description:
          'Read ten comprehensive guides on improving memory, working memory, sleep consolidation, brain-healthy foods, test score percentiles, and recalling names.',
        path: '/blog',
        ogType: 'website',
      });
    } else if (blogArticle) {
      updateDocumentSeo({
        title: `${blogArticle.title} | ${SITE_NAME}`,
        description: blogArticle.metaDescription,
        path: `/blog/${blogArticle.slug}`,
        ogType: 'article',
        articleSchema: {
          headline: blogArticle.title,
          description: blogArticle.metaDescription,
          datePublished: blogArticle.publishedDate,
          dateModified: blogArticle.updatedDate,
          category: blogArticle.category,
        },
      });
    } else if (currentPath === '/about') {
      updateDocumentSeo({
        title: `About & Methodology | ${SITE_NAME}`,
        description:
          'Learn how Memory Test designs its five free short-term memory benchmarks, estimates adult percentiles, and keeps your score history private.',
        path: '/about',
      });
    } else if (currentPath === '/privacy') {
      updateDocumentSeo({
        title: `Privacy Policy & Local Storage | ${SITE_NAME}`,
        description:
          'Read how Memory Test stores scores privately in browser localStorage, manages optional cookie consent, and handles AdSense placeholders.',
        path: '/privacy',
      });
    } else if (currentPath === '/contact') {
      updateDocumentSeo({
        title: `Contact | ${SITE_NAME}`,
        description:
          'Contact the Memory Test team directly via email for feedback, accessibility suggestions, or editorial notes.',
        path: '/contact',
      });
    } else {
      updateDocumentSeo({
        title: `Page Not Found | ${SITE_NAME}`,
        description: 'Return to the free Memory Test suite or browse our memory science guides.',
        path: currentPath,
      });
    }
  }, [currentPath, blogArticle]);

  const handleToggleTheme = () => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundEnabled(next);
      return next;
    });
  };

  const handleCompleteTest = useCallback(
    (payload: {
      mode: MemoryMode;
      score: number;
      level: number;
      percentile: number;
      summary: string;
    }) => {
      const res = saveTestResult(payload);
      setHistory(res.history);
      setBests(res.bests);
      return { isNewBest: res.isNewBest };
    },
    []
  );

  const handleSaveDaily = useCallback((record: DailyRecord, percentile: number) => {
    const updatedDaily = saveDailyRecord(record);
    setDailyRecords({ ...updatedDaily });
    const res = saveTestResult({
      mode: 'daily',
      score: record.score,
      level: 3,
      percentile,
      summary: `Daily ${record.dateKey} (${record.score.toLocaleString()} pts)`,
    });
    setHistory(res.history);
    setBests(res.bests);
    return { isNewBest: res.isNewBest };
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistoryData();
    setHistory([]);
    setBests({});
  }, []);

  const handleStartModeFromAnywhere = useCallback(
    (mode: RouteMode) => {
      setActiveMode(mode);
      if (currentPath !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById('memory-test-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      } else {
        document.getElementById('memory-test-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    [currentPath, navigate]
  );

  const handleAcceptCookies = () => {
    saveCookieConsent('accepted');
    setCookieConsent('accepted');
  };

  const handleDeclineCookies = () => {
    saveCookieConsent('declined');
    setCookieConsent('declined');
  };

  const handleResetCookies = () => {
    try {
      window.localStorage.removeItem('mt_cookie_consent');
    } catch {
      // ignore
    }
    setCookieConsent(null);
  };

  const streak = useMemo(() => calculateDailyStreak(dailyRecords), [dailyRecords]);

  const renderPage = () => {
    if (currentPath === '/') {
      return (
        <HomePage
          activeMode={activeMode}
          onSelectMode={setActiveMode}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          history={history}
          bests={bests}
          dailyRecords={dailyRecords}
          streak={streak}
          onCompleteTest={handleCompleteTest}
          onSaveDaily={handleSaveDaily}
          onClearHistory={handleClearHistory}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/blog') {
      return <BlogIndexPage onNavigate={navigate} />;
    }

    if (blogArticle) {
      return (
        <BlogArticlePage
          article={blogArticle}
          onNavigate={navigate}
          onStartMode={(m) => handleStartModeFromAnywhere(m)}
        />
      );
    }

    if (currentPath === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }

    if (currentPath === '/privacy') {
      return <PrivacyPage onResetCookieConsent={handleResetCookies} />;
    }

    if (currentPath === '/contact') {
      return <ContactPage />;
    }

    // 404 fallback
    return (
      <div className="py-20 text-center max-w-md mx-auto">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">404</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          That URL does not exist. Head back to the memory test suite or explore our science guides.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold cursor-pointer"
          >
            Back to Tests
          </button>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="px-5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Read Blog
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-sky-700 focus:text-white focus:font-semibold"
      >
        Skip to main content
      </a>

      <Header
        currentPath={currentPath}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={navigate}
        onStartDaily={() => handleStartModeFromAnywhere('daily')}
      />

      <main
        id="main-content"
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 ${
          cookieConsent === null ? 'pb-24 sm:pb-16' : ''
        }`}
      >
        {renderPage()}
      </main>

      <Footer onNavigate={navigate} onResetCookieConsent={handleResetCookies} />

      <CookieBanner
        consent={cookieConsent}
        onAccept={handleAcceptCookies}
        onDecline={handleDeclineCookies}
        onNavigate={navigate}
      />
    </div>
  );
}
