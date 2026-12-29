import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { GameHud } from './GameHud';
import { ResultPanel } from './ResultPanel';
import { estimatePercentile } from '../../utils/percentile';
import { soundFx } from '../../utils/sound';

type Phase = 'idle' | 'playing_seq' | 'input' | 'round_pass' | 'round_fail' | 'gameover';

export interface SequenceMemoryGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (payload: {
    mode: 'sequence';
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

export function SequenceMemoryGame({
  soundEnabled,
  onToggleSound,
  onComplete,
  rng = Math.random,
  maxLives = 3,
  singleStage = false,
  stageLabel,
  onStageFinish,
}: SequenceMemoryGameProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(maxLives);
  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState(0);
  const [activeTile, setActiveTile] = useState<number | null>(null);
  const [wrongTile, setWrongTile] = useState<number | null>(null);
  const [bestLevel, setBestLevel] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const gridSize = level >= 8 ? 4 : 3;
  const totalTiles = gridSize * gridSize;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const playSequence = (seq: number[]) => {
    clearTimers();
    setPhase('playing_seq');
    setUserStep(0);
    setWrongTile(null);
    setActiveTile(null);

    const stepGap = Math.max(420, 620 - seq.length * 14);
    const litMs = Math.max(250, 380 - seq.length * 10);

    seq.forEach((tileIdx, i) => {
      const startAt = 400 + i * stepGap;
      schedule(() => {
        setActiveTile(tileIdx);
        soundFx.tile(tileIdx, soundEnabled);
      }, startAt);
      schedule(() => {
        setActiveTile(null);
      }, startAt + litMs);
    });

    schedule(() => {
      setPhase('input');
    }, 450 + seq.length * stepGap);
  };

  const buildNextSequence = (prev: number[], nextLen: number, nextGridTiles: number): number[] => {
    // When expanding from 3x3 to 4x4, start fresh sequence for clean spatial indices
    if (prev.length === 0 || (nextLen >= 8 && prev.length === 7)) {
      const fresh: number[] = [];
      for (let i = 0; i < nextLen; i++) {
        fresh.push(Math.floor(rng() * nextGridTiles));
      }
      return fresh;
    }
    const nextTile = Math.floor(rng() * nextGridTiles);
    return [...prev, nextTile];
  };

  const handleStart = () => {
    clearTimers();
    finishedRef.current = false;
    setLevel(1);
    setScore(0);
    setLives(maxLives);
    setBestLevel(0);
    setIsNewBest(false);
    const seq = [Math.floor(rng() * 9)];
    setSequence(seq);
    playSequence(seq);
  };

  const handleTilePress = (idx: number) => {
    if (phase !== 'input') return;

    const expected = sequence[userStep];
    setActiveTile(idx);
    schedule(() => setActiveTile(null), 150);

    if (idx === expected) {
      soundFx.tile(idx, soundEnabled);
      const nextStep = userStep + 1;
      setUserStep(nextStep);

      if (nextStep === sequence.length) {
        soundFx.correct(soundEnabled);
        const gained = sequence.length * 90 + (gridSize === 4 ? 120 : 0);
        const nextScore = score + gained;
        setScore(nextScore);
        setBestLevel((prev) => Math.max(prev, level));
        setPhase('round_pass');

        schedule(() => {
          const nextLvl = level + 1;
          const nextGrid = nextLvl >= 8 ? 16 : 9;
          const nextSeq = buildNextSequence(sequence, nextLvl, nextGrid);
          setLevel(nextLvl);
          setSequence(nextSeq);
          playSequence(nextSeq);
        }, 700);
      }
    } else {
      soundFx.wrong(soundEnabled);
      setWrongTile(idx);
      const nextLives = lives - 1;
      setLives(nextLives);
      setPhase('round_fail');

      if (nextLives <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        schedule(() => {
          soundFx.gameOver(soundEnabled);
          const reached = bestLevel;
          if (singleStage && onStageFinish) {
            onStageFinish(score, reached);
            return;
          }
          const pct = estimatePercentile('sequence', reached || 1);
          const res = onComplete({
            mode: 'sequence',
            score,
            level: reached,
            percentile: pct,
            summary: `Level ${reached} reached (${score.toLocaleString()} pts)`,
          });
          setIsNewBest(res.isNewBest);
          setPhase('gameover');
        }, 1050);
      } else {
        schedule(() => {
          playSequence(sequence);
        }, 1000);
      }
    }
  };

  const percentile = estimatePercentile('sequence', bestLevel || 1);

  return (
    <div>
      <GameHud
        modeLabel={stageLabel ?? 'Sequence Memory'}
        level={level}
        score={score}
        lives={lives}
        maxLives={maxLives}
        extraStat={{
          label: 'Progress',
          value: phase === 'idle' ? '—' : `${userStep}/${sequence.length}`,
        }}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />

      {phase === 'idle' && (
        <div className="py-10 sm:py-14 text-center max-w-lg mx-auto">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
            Spatial Sequence Order Test
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sequence Memory
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Tiles illuminate one at a time with subtle tones. Tap the exact sequence back. Reaches a 4×4 grid automatically starting at level 8.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="mt-7 inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Sequence Test
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Average adult span: 7 steps · {maxLives} lives per run
          </p>
        </div>
      )}

      {phase !== 'idle' && phase !== 'gameover' && (
        <div className="py-4 sm:py-6 text-center">
          <div className="h-7 flex items-center justify-center mb-5 text-sm font-medium" aria-live="polite">
            {phase === 'playing_seq' && (
              <span className="text-slate-600 dark:text-slate-300">
                Watch the sequence ({sequence.length} {sequence.length === 1 ? 'tile' : 'tiles'})
              </span>
            )}
            {phase === 'input' && (
              <span className="text-sky-700 dark:text-sky-400 font-semibold">
                Your turn — tap tile {userStep + 1} of {sequence.length}
              </span>
            )}
            {phase === 'round_pass' && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Sequence matched
              </span>
            )}
            {phase === 'round_fail' && (
              <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-semibold">
                <XCircle className="w-4 h-4" aria-hidden="true" />
                {lives > 0 ? 'Missed tile — replaying pattern' : 'Out of lives'}
              </span>
            )}
          </div>

          <div
            className={`mx-auto grid gap-3 ${
              gridSize === 4 ? 'grid-cols-4 max-w-[360px]' : 'grid-cols-3 max-w-[310px]'
            } ${phase === 'round_fail' ? 'animate-gentle-shake' : ''}`}
            role="group"
            aria-label={`Sequence memory ${gridSize} by ${gridSize} grid`}
          >
            {Array.from({ length: totalTiles }).map((_, idx) => {
              const isLit = activeTile === idx;
              const isWrong = wrongTile === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={phase !== 'input'}
                  onClick={() => handleTilePress(idx)}
                  aria-label={`Grid tile ${idx + 1}`}
                  className={`aspect-square rounded-xl border transition-all duration-150 cursor-pointer disabled:cursor-default ${
                    isWrong
                      ? 'bg-rose-600 dark:bg-rose-500 border-rose-700 dark:border-rose-400 scale-95'
                      : isLit
                        ? 'bg-sky-600 dark:bg-sky-400 border-sky-700 dark:border-sky-300 scale-[1.03]'
                        : 'bg-slate-100 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                />
              );
            })}
          </div>
          {gridSize === 4 && (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              Expanded 4×4 grid active
            </p>
          )}
        </div>
      )}

      {phase === 'gameover' && (
        <ResultPanel
          title={`Reached Level ${bestLevel}`}
          subtitle={
            bestLevel >= 9
              ? 'Strong spatial sequencing above typical adult working-memory span.'
              : bestLevel >= 6
                ? 'Solid spatial recall. Visualizing the path as connected shapes helps go further.'
                : 'Good start. Keep sound cues enabled to combine auditory and visual recall.'
          }
          score={score}
          levelLabel="Steps Cleared"
          levelValue={bestLevel}
          percentile={percentile}
          isNewBest={isNewBest}
          shareText={`Memory Test · Sequence Memory: Level ${bestLevel} (${score.toLocaleString()} pts, ~${percentile}th percentile)`}
          onRetry={handleStart}
        />
      )}
    </div>
  );
}
