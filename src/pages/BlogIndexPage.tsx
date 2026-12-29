import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ALL_BLOG_ARTICLES } from '../data/blogs';
import { BlogVisual } from '../components/blog/BlogVisual';
import { AdSlot } from '../components/common/AdSlot';

interface BlogIndexPageProps {
  onNavigate: (path: string) => void;
}

export function BlogIndexPage({ onNavigate }: BlogIndexPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ALL_BLOG_ARTICLES.map((a) => a.category)));
    return ['All', ...unique];
  }, []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return ALL_BLOG_ARTICLES;
    return ALL_BLOG_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="py-10 sm:py-14 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
          Memory Science Library · 10 Full Guides
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Articles on Memory, Focus & Brain Health
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Clear, evidence-informed guides explaining working memory, test percentiles, sleep consolidation, nutrition, and everyday recall habits.
        </p>
      </div>

      {/* Interactive Category Filter */}
      <div
        role="tablist"
        aria-label="Filter articles by topic"
        className="flex flex-wrap gap-1.5"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                active
                  ? 'bg-sky-700 dark:bg-sky-500 text-white dark:text-slate-950 border-sky-700 dark:border-sky-500'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <AdSlot slotId="blog-index-top" format="horizontal" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        {filtered.map((article, idx) => (
          <article
            key={article.slug}
            className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
          >
            <a
              href={`/blog/${article.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/blog/${article.slug}`);
              }}
              className="block p-4 pb-0"
            >
              <BlogVisual variant={article.accentVariant} index={idx} title={article.title} compact />
            </a>
            <div className="p-6 flex flex-col flex-1">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                <span>{article.category}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{article.readTime}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <time dateTime={article.publishedDate}>{article.publishedDate}</time>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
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
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                {article.excerpt}
              </p>
              <div className="mt-5">
                <a
                  href={`/blog/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${article.slug}`);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline"
                >
                  Read full guide
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
