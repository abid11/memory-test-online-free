import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { MODE_LIST, MODE_METADATA, MemoryMode, TestResult } from '../../types/memory';

interface ScoreHistoryChartProps {
  history: TestResult[];
  onClearHistory: () => void;
}

type FilterKey = MemoryMode | 'daily';

const FILTER_LABELS: Record<FilterKey, string> = {
  number: 'Numbers',
  sequence: 'Sequence',
  word: 'Words',
  visual: 'Visual',
  cards: 'Cards',
  daily: 'Daily',
};

export function ScoreHistoryChart({ history, onClearHistory }: ScoreHistoryChartProps) {
  const [filter, setFilter] = useState<FilterKey>('number');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredRuns = useMemo(() => {
    return history
      .filter((item) => item.mode === filter)
      .slice(0, 20)
      .reverse(); // chronological left -> right
  }, [history, filter]);

  const stats = useMemo(() => {
    if (filteredRuns.length === 0) {
      return { best: 0, avg: 0, avgPct: 0, min: 0, max: 100 };
    }
    const scores = filteredRuns.map((r) => r.score);
    const best = Math.max(...scores);
    const min = Math.min(...scores);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const avgPct = Math.round(
      filteredRuns.reduce((a, b) => a + b.percentile, 0) / filteredRuns.length
    );
    const pad = Math.max(100, Math.round((best - min) * 0.15));
    return {
      best,
      avg,
      avgPct,
      min: Math.max(0, min - pad),
      max: Math.max(best + pad, 200),
    };
  }, [filteredRuns]);

  const width = 680;
  const height = 210;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 28;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const getX = (idx: number) => {
    if (filteredRuns.length <= 1) return padLeft + innerW / 2;
    return padLeft + (idx / (filteredRuns.length - 1)) * innerW;
  };

  const getY = (score: number) => {
    const span = Math.max(1, stats.max - stats.min);
    return padTop + innerH - ((score - stats.min) / span) * innerH;
  };

  const polyline = filteredRuns.map((r, i) => `${getX(i)},${getY(r.score)}`).join(' ');
  const avgY = getY(stats.avg);
  const hoveredRun = hoveredIdx !== null ? filteredRuns[hoveredIdx] : null;

  const yTicks = [stats.min, Math.round((stats.min + stats.max) / 2), stats.max];

  return (
    <section
      aria-labelledby="history-heading"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2
            id="history-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Score History & Progress
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Stored privately in your browser localStorage. Up to 20 most recent runs shown per mode.
          </p>
        </div>

        {history.length > 0 && (
          <div className="shrink-0">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Clear History
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 dark:text-slate-300">Delete all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                    setHoveredIdx(null);
                  }}
                  className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mode filter segmented control */}
      <div
        className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 mb-5 w-fit max-w-full"
        role="tablist"
        aria-label="Filter score history by mode"
      >
        {[...MODE_LIST, 'daily' as const].map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(key);
                setHoveredIdx(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {FILTER_LABELS[key]}
            </button>
          );
        })}
      </div>

      {filteredRuns.length === 0 ? (
        <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No {FILTER_LABELS[filter]} runs recorded yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Complete a round above to plot your progress trendline and personal best here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 text-sm">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Recent Best</div>
              <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {stats.best.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Average Score</div>
              <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {stats.avg.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Avg. Percentile</div>
              <div className="font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400">
                {stats.avgPct}th
              </div>
            </div>
          </div>

          <div className="relative w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full min-w-[320px] h-auto"
              role="img"
              aria-label={`Line chart of ${FILTER_LABELS[filter]} memory test scores over ${filteredRuns.length} runs`}
            >
              {/* Horizontal grid lines */}
              {yTicks.map((tick, i) => {
                const y = getY(tick);
                return (
                  <g key={i}>
                    <line
                      x1={padLeft}
                      x2={width - padRight}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono tabular-nums"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Average reference line */}
              {filteredRuns.length > 1 && (
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={avgY}
                  y2={avgY}
                  stroke="#64748b"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
              )}

              {/* Score line */}
              {filteredRuns.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polyline}
                />
              )}

              {/* Data points */}
              {filteredRuns.map((run, idx) => {
                const cx = getX(idx);
                const cy = getY(run.score);
                const isBest = run.score === stats.best;
                const isHovered = hoveredIdx === idx;
                return (
                  <g key={run.id}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 6.5 : isBest ? 5 : 4}
                      fill={isBest ? '#059669' : '#0284c7'}
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      tabIndex={0}
                      aria-label={`Run ${idx + 1}: ${run.score} points, ${run.percentile}th percentile`}
                    />
                    <text
                      x={cx}
                      y={height - 8}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                    >
                      #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-2 h-5 text-xs text-slate-600 dark:text-slate-400 tabular-nums" aria-live="polite">
            {hoveredRun ? (
              <span>
                Run #{(hoveredIdx ?? 0) + 1}: <strong className="text-slate-900 dark:text-white">{hoveredRun.score.toLocaleString()} pts</strong>
                {' · '}{hoveredRun.summary}{' · '}{hoveredRun.percentile}th percentile
              </span>
            ) : (
              <span>Green dot marks personal best in this window · Dashed line marks rolling average</span>
            )}
          </div>

          {/* Recent Runs Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Mode</th>
                  <th className="py-2 pr-3 font-medium">Summary</th>
                  <th className="py-2 pr-3 font-medium text-right">Score</th>
                  <th className="py-2 font-medium text-right">Pct.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {history.slice(0, 6).map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {item.mode === 'daily' ? 'Daily Challenge' : MODE_METADATA[item.mode].shortLabel}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">
                      {item.summary}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {item.score.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {item.percentile}th
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
