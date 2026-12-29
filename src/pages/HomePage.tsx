import { ArrowRight, BookOpen, Calendar, Grid3X3, Hash, Layers, Type, Sparkles } from 'lucide-react';
import {
  DailyRecord,
  MODE_LIST,
  MODE_METADATA,
  MemoryMode,
  RouteMode,
  TestResult,
} from '../types/memory';
import { BestsMap } from '../utils/storage';
import { NumberMemoryGame } from '../components/games/NumberMemoryGame';
import { SequenceMemoryGame } from '../components/games/SequenceMemoryGame';
import { WordMemoryGame } from '../components/games/WordMemoryGame';
import { VisualPatternGame } from '../components/games/VisualPatternGame';
import { CardMatchingGame } from '../components/games/CardMatchingGame';
import { DailyChallenge } from '../components/games/DailyChallenge';
import { ScoreHistoryChart } from '../components/history/ScoreHistoryChart';
import { FaqSection } from '../components/home/FaqSection';
import { AdSlot } from '../components/common/AdSlot';
import { BlogVisual } from '../components/blog/BlogVisual';
import { ALL_BLOG_ARTICLES } from '../data/blogs';

interface HomePageProps {
  activeMode: RouteMode;
  onSelectMode: (mode: RouteMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  history: TestResult[];
  bests: BestsMap;
  dailyRecords: Record<string, DailyRecord>;
  streak: number;
  onCompleteTest: (payload: {
    mode: MemoryMode;
    score: number;
    level: number;
    percentile: number;
    summary: string;
  }) => { isNewBest: boolean };
  onSaveDaily: (record: DailyRecord, percentile: number) => { isNewBest: boolean };
  onClearHistory: () => void;
  onNavigate: (path: string) => void;
}

const MODE_ICONS: Record<RouteMode, typeof Hash> = {
  number: Hash,
  sequence: Grid3X3,
  word: Type,
  visual: Sparkles,
  cards: Layers,
  daily: Calendar,
};

export function HomePage({
  activeMode,
  onSelectMode,
  soundEnabled,
  onToggleSound,
  history,
  bests,
  dailyRecords,
  streak,
  onCompleteTest,
  onSaveDaily,
  onClearHistory,
  onNavigate,
}: HomePageProps) {
  const bestOverallScore = Object.values(bests).reduce(
    (max, item) => (item && item.score > max ? item.score : max),
    0
  );
  const avgPercentile =
    history.length > 0
      ? Math.round(history.reduce((sum, r) => sum + r.percentile, 0) / history.length)
      : null;

  const featuredArticles = ALL_BLOG_ARTICLES.slice(0, 3);
  const currentMeta = activeMode !== 'daily' ? MODE_METADATA[activeMode] : null;

  return (
    <div className="space-y-14 sm:space-y-18">
      {/* Hero + Interactive Test Stage */}
      <section aria-labelledby="hero-title" className="pt-8 sm:pt-12">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h1
            id="hero-title"
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]"
          >
            Test Your Short-Term Memory Online Free
          </h1>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Five science-inspired memory tests plus a daily challenge. Track your digit span, spatial recall, percentile estimate, and history privately in your browser.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex justify-center mb-5">
          <div
            role="tablist"
            aria-label="Choose memory test mode"
            className="inline-flex flex-wrap justify-center gap-1 p-1.5 rounded-xl bg-slate-200/75 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-full"
          >
            {([...MODE_LIST, 'daily'] as RouteMode[]).map((mode) => {
              const Icon = MODE_ICONS[mode];
              const isActive = activeMode === mode;
              const label = mode === 'daily' ? 'Daily Challenge' : MODE_METADATA[mode].shortLabel;
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectMode(mode)}
                  className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Interactive Test Card */}
        <div
          id="memory-test-stage"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 sm:p-8 min-h-[380px]"
        >
          {activeMode === 'number' && (
            <NumberMemoryGame
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              onComplete={onCompleteTest}
            />
          )}
          {activeMode === 'sequence' && (
            <SequenceMemoryGame
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              onComplete={onCompleteTest}
            />
          )}
          {activeMode === 'word' && (
            <WordMemoryGame
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              onComplete={onCompleteTest}
            />
          )}
          {activeMode === 'visual' && (
            <VisualPatternGame
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              onComplete={onCompleteTest}
            />
          )}
          {activeMode === 'cards' && (
            <CardMatchingGame
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              onComplete={onCompleteTest}
            />
          )}
          {activeMode === 'daily' && (
            <DailyChallenge
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              dailyRecords={dailyRecords}
              streak={streak}
              onSaveDaily={onSaveDaily}
            />
          )}
        </div>

        {currentMeta && (
          <p className="mt-3 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <strong className="text-slate-700 dark:text-slate-300 font-medium">Tip:</strong>{' '}
            {currentMeta.tip}
          </p>
        )}

        {/* Full-width 4-metric Summary Strip */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Best Single Score
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {bestOverallScore > 0 ? bestOverallScore.toLocaleString() : '—'}
            </div>
          </div>
          <div className="p-4 sm:p-5 border-l border-slate-200 dark:border-slate-800 lg:border-l-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Avg. Percentile
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400">
              {avgPercentile !== null ? `${avgPercentile}th` : '—'}
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Daily Streak
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {streak} {streak === 1 ? 'day' : 'days'}
            </div>
          </div>
          <div className="p-4 sm:p-5 border-l border-slate-200 dark:border-slate-800 lg:border-l-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tests Completed
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {history.length}
            </div>
          </div>
        </div>
      </section>

      {/* Non-intrusive AdSense Placeholder */}
      <AdSlot slotId="home-top-leaderboard" format="horizontal" />

      {/* Score History Chart */}
      <ScoreHistoryChart history={history} onClearHistory={onClearHistory} />

      {/* How Memory Works Section */}
      <section aria-labelledby="how-memory-heading" className="space-y-8">
        <div className="max-w-2xl">
          <h2
            id="how-memory-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            How Short-Term Memory Works
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Every memory test engages three connected cognitive stages. Understanding where slips happen makes it far easier to improve recall deliberately.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-2">
              01. Encoding
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Capturing Attention
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Your senses filter millions of inputs per second. Focused attention tags digits, grid shapes, or spoken words so your prefrontal cortex can hold them briefly.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-2">
              02. Holding & Chunking
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Working Memory Buffer
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Unrehearsed impressions fade within 15 to 30 seconds. Grouping digits into threes or picturing grid tiles as familiar shapes stretches this tight capacity.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-2">
              03. Consolidation & Recall
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Active Retrieval
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Pulling information back without peeking strengthens neural pathways. Combined with deep sleep and spaced practice, fragile traces become durable knowledge.
            </p>
          </div>
        </div>

        {/* All 5 Modes Overview Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                <th className="py-3 px-4">Test Mode</th>
                <th className="py-3 px-4">Cognitive Focus</th>
                <th className="py-3 px-4 whitespace-nowrap">Typical Adult</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {MODE_LIST.map((mode) => {
                const meta = MODE_METADATA[mode];
                return (
                  <tr key={mode} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {meta.label}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {meta.tagline}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {meta.averageBenchmark}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectMode(mode);
                          document.getElementById('memory-test-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        Try Mode
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ Section */}
      <FaqSection />

      {/* Featured Blog Articles */}
      <section aria-labelledby="guides-heading">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2
              id="guides-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Memory Science Guides
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Ten practical, research-grounded articles on recall, sleep, nutrition, and brain health.
            </p>
          </div>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Read all 10 guides
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredArticles.map((article, idx) => (
            <article
              key={article.slug}
              className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <a
                href={`/blog/${article.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/blog/${article.slug}`);
                }}
                className="block p-3 pb-0"
              >
                <BlogVisual variant={article.accentVariant} index={idx} title={article.title} compact />
              </a>
              <div className="p-5 flex flex-col flex-1">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>{article.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{article.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  <a
                    href={`/blog/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/blog/${article.slug}`);
                    }}
                    className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  >
                    {article.title}
                  </a>
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3 flex-1">
                  {article.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <AdSlot slotId="home-bottom-leaderboard" format="horizontal" />
    </div>
  );
}
