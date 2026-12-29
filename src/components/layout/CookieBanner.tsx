import { CookieConsentState } from '../../types/memory';

interface CookieBannerProps {
  consent: CookieConsentState;
  onAccept: () => void;
  onDecline: () => void;
  onNavigate: (path: string) => void;
}

export function CookieBanner({ consent, onAccept, onDecline, onNavigate }: CookieBannerProps) {
  if (consent !== null) return null;

  return (
    <div
      role="region"
      aria-label="Cookie and local storage consent"
      className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
          We use localStorage to save your memory test scores, theme, and preferences. Optional ad cookies remain disabled unless accepted.{' '}
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/privacy');
            }}
            className="underline font-medium text-sky-700 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300"
          >
            Privacy Policy
          </a>
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="px-3.5 py-1.5 min-h-[34px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="px-3.5 py-1.5 min-h-[34px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
