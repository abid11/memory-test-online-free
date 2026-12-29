import { CONTACT_EMAIL } from '../../types/memory';

interface FooterProps {
  onNavigate: (path: string) => void;
  onResetCookieConsent: () => void;
}

export function Footer({ onNavigate, onResetCookieConsent }: FooterProps) {
  const linkClass =
    'text-sm text-slate-600 dark:text-slate-400 hover:text-sky-700 dark:hover:text-sky-400 transition-colors';

  const handleLink = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-display text-base font-bold text-slate-900 dark:text-white">
              Memory Test
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
              Free short-term and working memory tests running entirely in your browser. No account or backend required.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Tests & Guides
            </h3>
            <ul className="space-y-2">
              <li>
                <a href="/" onClick={handleLink('/')} className={linkClass}>
                  All Memory Tests
                </a>
              </li>
              <li>
                <a href="/blog" onClick={handleLink('/blog')} className={linkClass}>
                  Memory Science Blog
                </a>
              </li>
              <li>
                <a
                  href="/blog/memory-test-scores-explained"
                  onClick={handleLink('/blog/memory-test-scores-explained')}
                  className={linkClass}
                >
                  Scores Explained
                </a>
              </li>
              <li>
                <a
                  href="/blog/how-to-improve-your-memory"
                  onClick={handleLink('/blog/how-to-improve-your-memory')}
                  className={linkClass}
                >
                  How to Improve Memory
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Popular Articles
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/blog/what-is-working-memory"
                  onClick={handleLink('/blog/what-is-working-memory')}
                  className={linkClass}
                >
                  What Is Working Memory?
                </a>
              </li>
              <li>
                <a
                  href="/blog/short-term-vs-long-term-memory"
                  onClick={handleLink('/blog/short-term-vs-long-term-memory')}
                  className={linkClass}
                >
                  Short-Term vs Long-Term
                </a>
              </li>
              <li>
                <a
                  href="/blog/how-sleep-affects-memory"
                  onClick={handleLink('/blog/how-sleep-affects-memory')}
                  className={linkClass}
                >
                  Sleep & Memory
                </a>
              </li>
              <li>
                <a
                  href="/blog/foods-that-improve-memory"
                  onClick={handleLink('/blog/foods-that-improve-memory')}
                  className={linkClass}
                >
                  Foods for Memory
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Information
            </h3>
            <ul className="space-y-2">
              <li>
                <a href="/about" onClick={handleLink('/about')} className={linkClass}>
                  About & Methodology
                </a>
              </li>
              <li>
                <a href="/privacy" onClick={handleLink('/privacy')} className={linkClass}>
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/contact" onClick={handleLink('/contact')} className={linkClass}>
                  Contact
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>© 2026 Memory Test — Free Online Short-Term Memory Benchmarks</span>
          <button
            type="button"
            onClick={onResetCookieConsent}
            className="underline hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            Manage Cookie Preferences
          </button>
        </div>
      </div>
    </footer>
  );
}
