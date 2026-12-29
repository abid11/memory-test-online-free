import { Heart, Volume2, VolumeX } from 'lucide-react';

interface GameHudProps {
  modeLabel: string;
  level: number;
  score: number;
  lives: number;
  maxLives?: number;
  extraStat?: { label: string; value: string | number };
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function GameHud({
  modeLabel,
  level,
  score,
  lives,
  maxLives = 3,
  extraStat,
  soundEnabled,
  onToggleSound,
}: GameHudProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-5 sm:gap-7 flex-wrap">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {modeLabel}
          </div>
          <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            Level {level}
          </div>
        </div>
        <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Score</div>
          <div className="text-base font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400">
            {score.toLocaleString()}
          </div>
        </div>
        {extraStat && (
          <>
            <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {extraStat.label}
              </div>
              <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {extraStat.value}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div
          className="flex items-center gap-1.5"
          role="status"
          aria-label={`Lives remaining: ${lives} of ${maxLives}`}
        >
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-0.5 hidden sm:inline">
            Lives
          </span>
          {Array.from({ length: maxLives }).map((_, i) => {
            const active = i < lives;
            return (
              <Heart
                key={i}
                className={`w-4 h-4 transition-transform duration-150 ${
                  active
                    ? 'fill-rose-600 text-rose-600 dark:fill-rose-400 dark:text-rose-400'
                    : 'text-slate-300 dark:text-slate-700'
                }`}
                aria-hidden="true"
              />
            );
          })}
          <span className="text-xs font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300 sm:hidden ml-0.5">
            {lives}/{maxLives}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
