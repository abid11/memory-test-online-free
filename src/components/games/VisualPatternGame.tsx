import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, X, XCircle } from 'lucide-react';
import { GameHud } from './GameHud';
import { ResultPanel } from './ResultPanel';
import { estimatePercentile } from '../../utils/percentile';
import { seededShuffle } from '../../utils/prng';
import { soundFx } from '../../utils/sound';

type Phase = 'idle' | 'showing' | 'input' | 'round_pass' | 'round_fail' | 'gameover';

export interface VisualPatternGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (payload: {
    mode: 'visual';
    score: number;
    level: number;
    percentile: number;
    summary: string;
  }) => { isNewBest: boolean };
  rng?: () => number;
  maxLives?: number;
  singleStage?: boolean;
  stageLabel?: string;
  onStageFinish?: (score: number, reachedLevel: number) => void;
}

function getLevelConfig(lvl: number): { gridSize: number; targetCount: number; showMs: number } {
  // Escalates cleanly from 3x3 -> 4x4 -> 5x5 -> 6x6
  const targetCount = lvl + 2;
  let gridSize = 3;
  if (lvl >= 3) gridSize = 4;
  if (lvl >= 7) gridSize = 5;
  if (lvl >= 12) gridSize = 6;

  const maxTargets = Math.floor(gridSize * gridSize * 0.58);
  const clampedTargets = Math.min(targetCount, maxTargets);
  const showMs = Math.min(2600, 1050 + clampedTargets * 95);
  return { gridSize, targetCount: clampedTargets, showMs };
}

export function VisualPatternGame({
  soundEnabled,
  onToggleSound,
  onComplete,
  rng = Math.random,
  maxLives = 3,
  singleStage = false,
  stageLabel,
  onStageFinish,
}: VisualPatternGameProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(maxLives);
  const [targets, setTargets] = useState<Set<number>>(new Set());
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [wrongPicks, setWrongPicks] = useState<Set<number>>(new Set());
  const [bestLevel, setBestLevel] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const { gridSize, targetCount } = getLevelConfig(level);
  const totalCells = gridSize * gridSize;

  const startRound = (nextLevel: number) => {
    clearTimers();
    const cfg = getLevelConfig(nextLevel);
    const total = cfg.gridSize * cfg.gridSize;
    const indices = seededShuffle(
      Array.from({ length: total }, (_, i) => i),
      rng
    ).slice(0, cfg.targetCount);

    setLevel(nextLevel);
    setTargets(new Set(indices));
    setPicked(new Set());
    setWrongPicks(new Set());
    setPhase('showing');

    schedule(() => {
      setPhase('input');
    }, cfg.showMs);
  };

  const handleStart = () => {
    finishedRef.current = false;
    setScore(0);
    setLives(maxLives);
    setBestLevel(0);
    setIsNewBest(false);
    startRound(1);
  };

  const handleCellClick = (idx: number) => {
    if (phase !== 'input') return;
    if (picked.has(idx) || wrongPicks.has(idx)) return;

    if (targets.has(idx)) {
      soundFx.tile(idx, soundEnabled);
      const nextPicked = new Set(picked);
      nextPicked.add(idx);
      setPicked(nextPicked);

      if (nextPicked.size === targets.size) {
        soundFx.correct(soundEnabled);
        const gained = targets.size * 75 + level * 30;
        setScore((s) => s + gained);
        setBestLevel((prev) => Math.max(prev, level));
        setPhase('round_pass');
        schedule(() => startRound(level + 1), 800);
      }
    } else {
      soundFx.wrong(soundEnabled);
      const nextWrong = new Set(wrongPicks);
      nextWrong.add(idx);
      setWrongPicks(nextWrong);

      if (nextWrong.size >= 3) {
        const nextLives = lives - 1;
        setLives(nextLives);
        setPhase('round_fail');

        if (nextLives <= 0 && !finishedRef.current) {
          finishedRef.current = true;
          schedule(() => {
            soundFx.gameOver(soundEnabled);
            if (singleStage && onStageFinish) {
              onStageFinish(score, bestLevel);
              return;
            }
            const pct = estimatePercentile('visual', bestLevel || 1);
            const res = onComplete({
              mode: 'visual',
              score,
              level: bestLevel,
              percentile: pct,
              summary: `Level ${bestLevel} (${gridSize}×${gridSize} grid, ${score.toLocaleString()} pts)`,
            });
            setIsNewBest(res.isNewBest);
            setPhase('gameover');
          }, 1200);
        } else {
          schedule(() => {
            startRound(level);
          }, 1250);
        }
      }
    }
  };

  const percentile = estimatePercentile('visual', bestLevel || 1);
  const foundCount = picked.size;

  return (
    <div>
      <GameHud
        modeLabel={stageLabel ?? 'Visual Pattern Memory'}
        level={level}
        score={score}
        lives={lives}
        maxLives={maxLives}
        extraStat={{
          label: 'Found',
          value: phase === 'idle' ? '—' : `${foundCount}/${targets.size || targetCount}`,
        }}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />

      {phase === 'idle' && (
        <div className="py-10 sm:py-14 text-center max-w-lg mx-auto">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
            Flash-Grid Spatial Recall
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Visual Pattern Memory
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Memorize which tiles flash briefly on the grid, then click every tile that lit up. Three incorrect clicks on a board cost one life.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="mt-7 inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Visual Test
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Grid grows from 3×3 to 6×6 · Average adult: Level 8
          </p>
        </div>
      )}

      {phase !== 'idle' && phase !== 'gameover' && (
        <div className="py-4 sm:py-6 text-center">
          <div className="h-7 flex items-center justify-center mb-5 text-sm font-medium" aria-live="polite">
            {phase === 'showing' && (
              <span className="text-slate-600 dark:text-slate-300">
                Memorize the {targets.size} highlighted tiles
              </span>
            )}
            {phase === 'input' && (
              <span className="text-sky-700 dark:text-sky-400 font-semibold">
                Select {targets.size - foundCount} remaining · {3 - wrongPicks.size} {3 - wrongPicks.size === 1 ? 'miss' : 'misses'} left on board
              </span>
            )}
            {phase === 'round_pass' && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Pattern cleared
              </span>
            )}
            {phase === 'round_fail' && (
              <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-semibold">
                <XCircle className="w-4 h-4" aria-hidden="true" />
                {lives > 0 ? 'Board missed — showing fresh pattern' : 'Out of lives'}
              </span>
            )}
          </div>

          <div
            className={`mx-auto grid gap-2 sm:gap-2.5 ${
              gridSize === 6
                ? 'grid-cols-6 max-w-[390px]'
                : gridSize === 5
                  ? 'grid-cols-5 max-w-[360px]'
                  : gridSize === 4
                    ? 'grid-cols-4 max-w-[330px]'
                    : 'grid-cols-3 max-w-[290px]'
            } ${phase === 'round_fail' ? 'animate-gentle-shake' : ''}`}
            role="group"
            aria-label={`Visual pattern ${gridSize} by ${gridSize} grid`}
          >
            {Array.from({ length: totalCells }).map((_, idx) => {
              const isTarget = targets.has(idx);
              const isPicked = picked.has(idx);
              const isWrong = wrongPicks.has(idx);
              const showAsLit = phase === 'showing' && isTarget;
              const revealMissed = phase === 'round_fail' && isTarget && !isPicked;

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={phase !== 'input' || isPicked || isWrong}
                  onClick={() => handleCellClick(idx)}
                  aria-label={`Tile ${idx + 1}${isPicked ? ', matched' : isWrong ? ', missed' : ''}`}
                  className={`aspect-square rounded-lg border flex items-center justify-center transition-all duration-150 cursor-pointer disabled:cursor-default ${
                    showAsLit
                      ? 'bg-sky-600 dark:bg-sky-400 border-sky-700 dark:border-sky-300 scale-[1.02]'
                      : isPicked
                        ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-700 dark:border-emerald-400 text-white'
                        : isWrong
                          ? 'bg-rose-600 dark:bg-rose-500 border-rose-700 dark:border-rose-400 text-white'
                          : revealMissed
                            ? 'bg-sky-200 dark:bg-sky-900 border-sky-500 dark:border-sky-500'
                            : 'bg-slate-100 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {isPicked && <Check className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />}
                  {isWrong && <X className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {gridSize}×{gridSize} grid · {targets.size} target tiles
          </p>
        </div>
      )}

      {phase === 'gameover' && (
        <ResultPanel
          title={`Reached Level ${bestLevel}`}
          subtitle={
            bestLevel >= 10
              ? 'High-resolution visual memory well above typical adult averages.'
              : bestLevel >= 6
                ? 'Solid spatial grouping. Try memorizing empty shapes to go even faster.'
                : 'Strong start. Take a quick snapshot in your mind before the tiles fade.'
          }
          score={score}
          levelLabel="Levels Cleared"
          levelValue={bestLevel}
          percentile={percentile}
          isNewBest={isNewBest}
          shareText={`Memory Test · Visual Pattern Memory: Level ${bestLevel} (${score.toLocaleString()} pts, ~${percentile}th percentile)`}
          onRetry={handleStart}
        />
      )}
    </div>
  );
}
