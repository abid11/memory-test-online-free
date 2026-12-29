import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BlogArticle, MODE_METADATA, MemoryMode } from '../types/memory';
import { ALL_BLOG_ARTICLES, getRelatedBlogs } from '../data/blogs';
import { BlogVisual } from '../components/blog/BlogVisual';
import { AdSlot } from '../components/common/AdSlot';

interface BlogArticlePageProps {
  article: BlogArticle;
  onNavigate: (path: string) => void;
  onStartMode: (mode: MemoryMode) => void;
}

export function BlogArticlePage({ article, onNavigate, onStartMode }: BlogArticlePageProps) {
  const articleIdx = ALL_BLOG_ARTICLES.findIndex((a) => a.slug === article.slug);
  const related = getRelatedBlogs(article.slug, 3);
  const recMeta = MODE_METADATA[article.recommendedMode];

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-3xl mx-auto">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-sky-700 dark:hover:text-sky-400"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="hover:text-sky-700 dark:hover:text-sky-400"
          >
            Blog
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-slate-700 dark:text-slate-300 truncate max-w-[260px]">
            {article.category}
          </span>
        </nav>

        <article>
          <header className="mb-8">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              <span className="text-sky-700 dark:text-sky-400 font-semibold">{article.category}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{article.readTime}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <time dateTime={article.updatedDate}>Updated {article.updatedDate}</time>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              {article.title}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {article.excerpt}
            </p>

            <div className="mt-7">
              <BlogVisual
                variant={article.accentVariant}
                index={articleIdx >= 0 ? articleIdx : 0}
                title={article.title}
              />
            </div>
          </header>

          {/* Key Takeaways Summary Box (hairline all-around border, no thick left bar) */}
          <div className="my-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-5 sm:p-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Key Takeaways
            </h2>
            <ul className="space-y-2 list-disc pl-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {article.keyTakeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>

          <AdSlot slotId="article-top" format="in-article" />

          {/* Article Body (trusted static content from local module) */}
          <div
            className="article-body text-slate-800 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: article.contentHtml }}
          />

          {/* Interactive CTA back to relevant memory test */}
          <div className="mt-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-1">
                Put this into practice
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Try the {recMeta.label} Test
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-md">
                {recMeta.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartMode(article.recommendedMode)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Launch Test
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </article>

        <AdSlot slotId="article-bottom" format="horizontal" />

        {/* Related Articles */}
        <section aria-labelledby="related-heading" className="mt-14 pt-10 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 id="related-heading" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Related Memory Guides
            </h2>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/blog');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              All Articles
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((rel) => (
              <a
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/blog/${rel.slug}`);
                }}
                className="block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  {rel.category} · {rel.readTime}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {rel.title}
                </h3>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
