import { CONTACT_EMAIL, SITE_ORIGIN } from '../types/memory';

interface PrivacyPageProps {
  onResetCookieConsent: () => void;
}

export function PrivacyPage({ onResetCookieConsent }: PrivacyPageProps) {
  return (
    <div className="py-10 sm:py-14 max-w-3xl mx-auto space-y-8">
      <header>
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
          Privacy Policy · Effective December 2026
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Privacy & Local Storage Policy
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Memory Test ({SITE_ORIGIN}) is designed as a client-side web application with no user accounts and no backend storage of your personal memory test scores.
        </p>
      </header>

      <section className="space-y-3 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          1. Information Stored on Your Device
        </h2>
        <p>
          To power progress charts, personal best scores, daily streaks, and preferences without creating an account, this site stores the following keys exclusively inside your browser&apos;s <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">localStorage</code>:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base">
          <li>Test history entries (mode, score, level, percentile, timestamp)</li>
          <li>Personal best records per test mode</li>
          <li>Daily Challenge completions and streak dates</li>
          <li>Display theme preference (light or dark mode) and sound mute setting</li>
          <li>Cookie consent preference (accepted or declined)</li>
        </ul>
        <p>
          You can clear your test history directly inside the Score History panel on the home page or remove all stored data anytime via your browser&apos;s site settings.
        </p>
      </section>

      <section className="space-y-3 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          2. Cookies & Advertising Placeholders
        </h2>
        <p>
          This version of Memory Test displays static, labeled AdSense placeholder slots to preserve clean reading geometry. If optional third-party advertising scripts such as Google AdSense are enabled in the future, they may use cookies only in accordance with applicable consent laws and your choice in the cookie banner.
        </p>
        <p>
          You may update or withdraw your local cookie consent choice at any time:
        </p>
        <button
          type="button"
          onClick={onResetCookieConsent}
          className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
        >
          Reopen Cookie Consent Banner
        </button>
      </section>

      <section className="space-y-3 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          3. Third-Party Hosting & Fonts
        </h2>
        <p>
          Our static web bundle is hosted on standard web infrastructure (such as Vercel), which may record standard, transient HTTP request logs (IP address, browser user agent, requested URL) for security and reliability. Typography files load from Google Fonts. We do not sell, rent, or broker personal information.
        </p>
      </section>

      <section className="space-y-3 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          4. Educational Disclaimer & Contact
        </h2>
        <p>
          All content, benchmarks, and blog guides are provided for general educational purposes and are not medical advice. Questions about this privacy policy may be emailed to{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-sky-700 dark:text-sky-400 underline font-medium"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </div>
  );
}
