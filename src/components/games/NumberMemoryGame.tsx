import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Delete, XCircle } from 'lucide-react';
import { GameHud } from './GameHud';
import { ResultPanel } from './ResultPanel';
import { estimatePercentile } from '../../utils/percentile';
import { soundFx } from '../../utils/sound';

type Phase = 'idle' | 'showing' | 'input' | 'feedback' | 'gameover';

export interface NumberMemoryGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (payload: {
    mode: 'number';
    score: number;
    level: number;
    percentile: number;
    summary: string;
  }) => { isNewBest: boolean };
  rng?: () => number;
  startLevel?: number;
  maxLives?: number;
  singleStage?: boolean;
  stageLabel?: string;
  onStageFinish?: (score: number, reachedLevel: number) => void;
}

function generateDigits(length: number, rng: () => number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    let digit = Math.floor(rng() * 10);
    // Avoid leading zero so digits feel natural
    if (i === 0 && digit === 0) digit = 1 + Math.floor(rng() * 9);
    out += String(digit);
  }
  return out;
}

export function NumberMemoryGame({
  soundEnabled,
  onToggleSound,
  onComplete,
  rng = Math.random,
  startLevel = 1,
  maxLives = 3,
  singleStage = false,
  stageLabel,
  onStageFinish,
}: NumberMemoryGameProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(startLevel);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(maxLives);
  const [target, setTarget] = useState('');
  const [inputVal, setInputVal] = useState('');
  const [lastWasCorrect, setLastWasCorrect] = useState(true);
  const [progressPct, setProgressPct] = useState(100);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bestDigits, setBestDigits] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  const startRound = (nextLevel: number) => {
    clearTimers();
    const digitCount = nextLevel + 2; // Level 1 = 3 digits, Level 5 = 7 digits
    const digits = generateDigits(digitCount, rng);
    const showMs = Math.min(7000, 1200 + digitCount * 550);

    setLevel(nextLevel);
    setTarget(digits);
    setInputVal('');
    setProgressPct(100);
    setPhase('showing');

    const startedAt = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const remaining = Math.max(0, 1 - elapsed / showMs);
      setProgressPct(remaining * 100);
      if (remaining > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);

    timerRef.current = window.setTimeout(() => {
      setPhase('input');
      setTimeout(() => inputRef.current?.focus(), 30);
    }, showMs);
  };

  const handleStart = () => {
    finishedRef.current = false;
    setScore(0);
    setLives(maxLives);
    setBestDigits(0);
    setIsNewBest(false);
    startRound(startLevel);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phase !== 'input' || !inputVal.trim()) return;

    const cleaned = inputVal.replace(/\D/g, '');
    const correct = cleaned === target;
    setLastWasCorrect(correct);

    if (correct) {
      soundFx.correct(soundEnabled);
      const gained = target.length * 100 + level * 25;
      setScore((s) => s + gained);
      setBestDigits((prev) => Math.max(prev, target.length));
      setPhase('feedback');
    } else {
      soundFx.wrong(soundEnabled);
      const nextLives = lives - 1;
      setLives(nextLives);
      setPhase('feedback');

      if (nextLives <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        timerRef.current = window.setTimeout(() => {
          soundFx.gameOver(soundEnabled);
          const finalDigits = Math.max(bestDigits, 0);
          if (singleStage && onStageFinish) {
            onStageFinish(score, finalDigits);
            return;
          }
          const pct = estimatePercentile('number', finalDigits || Math.max(2, level - 1));
          const res = onComplete({
            mode: 'number',
            score,
            level: finalDigits,
            percentile: pct,
            summary: `${finalDigits} digits recalled (${score.toLocaleString()} pts)`,
          });
          setIsNewBest(res.isNewBest);
          setPhase('gameover');
        }, 1200);
      }
    }
  };

  const handleNextRound = () => {
    if (lastWasCorrect) {
      startRound(level + 1);
    } else {
      // Retry at same length with fresh digits
      startRound(level);
    }
  };

  const appendDigit = (d: string) => {
    if (phase !== 'input') return;
    setInputVal((prev) => (prev.length < 24 ? prev + d : prev));
    inputRef.current?.focus();
  };

  const backspaceDigit = () => {
    if (phase !== 'input') return;
    setInputVal((prev) => prev.slice(0, -1));
    inputRef.current?.focus();
  };

  const formatGrouped = (digits: string) => {
    return digits.replace(/(\d{3})(?=\d)/g, '$1 ');
  };

  const digitsReached = bestDigits;
  const percentile = estimatePercentile('number', digitsReached || 2);

  return (
    <div>
      <GameHud
        modeLabel={stageLabel ?? 'Number Memory'}
        level={level}
        score={score}
        lives={lives}
        maxLives={maxLives}
        extraStat={{ label: 'Digits', value: phase === 'idle' ? '3+' : target.length }}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />

      {phase === 'idle' && (
        <div className="py-10 sm:py-14 text-center max-w-lg mx-auto">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
            Forward Digit Span Test
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Number Memory
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            A number appears on screen for a short window, then hides. Type the exact digits back to advance. Starts at 3 digits and grows longer every round.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="mt-7 inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Number Test
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Average adult recall: 7 digits · {maxLives} lives per run
          </p>
        </div>
      )}

      {phase === 'showing' && (
        <div className="py-12 sm:py-16 text-center max-w-lg mx-auto animate-fade-in">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4" aria-live="polite">
            Memorize these {target.length} digits
          </p>
          <div
            className="font-mono tabular-nums font-bold tracking-wider text-4xl sm:text-6xl text-slate-900 dark:text-white select-none break-all px-2"
            aria-label={`Number to remember: ${target.split('').join(' ')}`}
          >
            {target.length >= 6 ? formatGrouped(target) : target}
          </div>
          <div className="mt-8 max-w-xs mx-auto h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 transition-none"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {phase === 'input' && (
        <form onSubmit={handleSubmit} className="py-6 sm:py-8 text-center max-w-md mx-auto animate-fade-in">
          <label
            htmlFor="number-recall-input"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3"
          >
            What was the {target.length}-digit number?
          </label>
          <input
            ref={inputRef}
            id="number-recall-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value.replace(/\D/g, ''))}
            placeholder="Type digits..."
            className="w-full px-4 py-3.5 text-center font-mono tabular-nums text-2xl sm:text-3xl font-bold tracking-widest rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-normal placeholder:tracking-normal focus:border-sky-600 dark:focus:border-sky-400"
          />

          {/* Compact touch-friendly keypad */}
          <div className="grid grid-cols-3 gap-2 mt-4 max-w-[260px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendDigit(d)}
                className="min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 font-mono text-lg font-semibold text-slate-900 dark:text-white transition-colors cursor-pointer"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={backspaceDigit}
              aria-label="Delete last digit"
              className="min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => appendDigit('0')}
              className="min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 font-mono text-lg font-semibold text-slate-900 dark:text-white transition-colors cursor-pointer"
            >
              0
            </button>
            <button
              type="submit"
              disabled={!inputVal.trim()}
              className="min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 dark:bg-sky-500 dark:hover:bg-sky-400 dark:disabled:bg-slate-700 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Submit
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Press Enter to submit
          </p>
        </form>
      )}

      {phase === 'feedback' && (
        <div
          className={`py-8 text-center max-w-md mx-auto animate-fade-in ${
            lastWasCorrect ? '' : 'animate-gentle-shake'
          }`}
          aria-live="polite"
        >
          <div className="inline-flex items-center gap-2 text-sm font-semibold mb-4">
            {lastWasCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-700 dark:text-emerald-400">Correct Match</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <span className="text-rose-700 dark:text-rose-400">
                  Not Quite {lives > 0 ? '· Life Lost' : '· Out of Lives'}
                </span>
              </>
            )}
          </div>

          <div className="space-y-3 py-4 border-y border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Target Number</div>
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wider mt-0.5">
                {target}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Your Answer</div>
              <div
                className={`font-mono tabular-nums text-xl sm:text-2xl font-semibold tracking-wider mt-0.5 ${
                  lastWasCorrect
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400 line-through'
                }`}
              >
                {inputVal || '—'}
              </div>
            </div>
          </div>

          {lives > 0 && (
            <button
              type="button"
              onClick={handleNextRound}
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {lastWasCorrect ? `Next Level (${level + 3} digits)` : `Retry ${target.length} Digits`}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {phase === 'gameover' && (
        <ResultPanel
          title={`Recalled ${digitsReached} Digits`}
          subtitle={
            digitsReached >= 9
              ? 'Strong verbal span well above typical adult forward recall.'
              : digitsReached >= 6
                ? 'Right in the core adult digit-span range. Try chunking numbers into threes.'
                : 'Solid warm-up. Grouping digits rhythmically helps expand span quickly.'
          }
          score={score}
          levelLabel="Max Digits"
          levelValue={digitsReached}
          percentile={percentile}
          isNewBest={isNewBest}
          shareText={`Memory Test · Number Memory: ${digitsReached} digits (${score.toLocaleString()} pts, ~${percentile}th percentile)`}
          onRetry={handleStart}
        />
      )}
    </div>
  );
}
