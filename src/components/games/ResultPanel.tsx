import { useState } from 'react';
import { Award, Check, Copy, RotateCcw, Share2 } from 'lucide-react';
import { getPercentileTier } from '../../utils/percentile';
import { SITE_ORIGIN } from '../../types/memory';

interface ResultPanelProps {
  title: string;
  subtitle: string;
  score: number;
  levelLabel: string;
  levelValue: string | number;
  percentile: number;
  isNewBest: boolean;
  shareText: string;
  primaryActionLabel?: string;
  onRetry: () => void;
  onNext?: () => void;
  nextLabel?: string;
}

export function ResultPanel({
  title,
  subtitle,
  score,
  levelLabel,
  levelValue,
  percentile,
  isNewBest,
  shareText,
  primaryActionLabel = 'Play Again',
  onRetry,
  onNext,
  nextLabel,
}: ResultPanelProps) {
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState('');
  const tier = getPercentileTier(percentile);

  const fullText = `${shareText}\n${SITE_ORIGIN}/`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setSharedMsg('Result copied to clipboard.');
      setTimeout(() => {
        setCopied(false);
        setSharedMsg('');
      }, 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setSharedMsg('Result copied to clipboard.');
        setTimeout(() => {
          setCopied(false);
          setSharedMsg('');
        }, 2400);
      } catch {
        setSharedMsg('Select and copy the result text manually.');
      }
      document.body.removeChild(textarea);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: 'Memory Test Result',
          text: shareText,
          url: `${SITE_ORIGIN}/`,
        });
        return;
      } catch {
        // User cancelled or share unsupported — fall back to copy
      }
    }
    await handleCopy();
  };

  return (
    <div className="animate-fade-in py-4 sm:py-6 text-center max-w-xl mx-auto">
      <div className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2 flex items-center justify-center gap-2">
        {isNewBest && <Award className="w-4 h-4" aria-hidden="true" />}
        <span>{isNewBest ? 'New Personal Best' : 'Run Complete'}</span>
        <span aria-hidden="true">·</span>
        <span>{tier}</span>
      </div>

      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
        {subtitle}
      </p>

      <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-7 py-5 border-y border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Score</div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {score.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {levelLabel}
          </div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {levelValue}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Est. Percentile
          </div>
          <div className="mt-1 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400">
            {percentile}th
          </div>
        </div>
      </div>

      {/* Percentile Bar */}
      <div className="mt-5 text-left">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>Lower 1%</span>
          <span className="font-medium text-slate-700 dark:text-slate-200 tabular-nums">
            Higher than ~{percentile}% of adults
          </span>
          <span>Top 1%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
            style={{ width: `${Math.max(4, Math.min(99, percentile))}%` }}
          />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {onNext && nextLabel ? (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {nextLabel}
          </button>
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {primaryActionLabel}
          </button>
        )}

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              Copy Result
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <Share2 className="w-4 h-4" aria-hidden="true" />
          Share
        </button>
      </div>

      {sharedMsg && (
        <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400" role="status" aria-live="polite">
          {sharedMsg}
        </p>
      )}
    </div>
  );
}
