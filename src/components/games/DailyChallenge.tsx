import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Flame } from 'lucide-react';
import { DailyRecord } from '../../types/memory';
import { createSeededRng, formatDisplayDate, getTodayDateKey, hashDateKey } from '../../utils/prng';
import { estimatePercentile } from '../../utils/percentile';
import { NumberMemoryGame } from './NumberMemoryGame';
import { SequenceMemoryGame } from './SequenceMemoryGame';
import { VisualPatternGame } from './VisualPatternGame';
import { ResultPanel } from './ResultPanel';

type DailyStage = 'intro' | 'number' | 'sequence' | 'visual' | 'summary';

interface DailyChallengeProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  dailyRecords: Record<string, DailyRecord>;
  streak: number;
  onSaveDaily: (record: DailyRecord, percentile: number) => { isNewBest: boolean };
}

export function DailyChallenge({
  soundEnabled,
  onToggleSound,
  dailyRecords,
  streak,
  onSaveDaily,
}: DailyChallengeProps) {
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const existingToday = dailyRecords[todayKey];

  const [stage, setStage] = useState<DailyStage>('intro');
  const [scores, setScores] = useState({ number: 0, sequence: 0, visual: 0 });
  const [levels, setLevels] = useState({ number: 0, sequence: 0, visual: 0 });
  const [isNewBest, setIsNewBest] = useState(false);

  const numberRng = useMemo(() => createSeededRng(hashDateKey(`${todayKey}-num`)), [todayKey]);
  const seqRng = useMemo(() => createSeededRng(hashDateKey(`${todayKey}-seq`)), [todayKey]);
  const visRng = useMemo(() => createSeededRng(hashDateKey(`${todayKey}-vis`)), [todayKey]);

  const startDaily = () => {
    setScores({ number: 0, sequence: 0, visual: 0 });
    setLevels({ number: 0, sequence: 0, visual: 0 });
    setStage('number');
  };

  const totalScore = scores.number + scores.sequence + scores.visual;
  const percentile = estimatePercentile('daily', totalScore);

  const noopComplete = () => ({ isNewBest: false });

  return (
    <div>
      {stage === 'intro' && (
        <div className="py-8 sm:py-12 text-center max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-400 mb-3">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>{formatDisplayDate(todayKey)}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              {streak}-day streak
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Daily Memory Challenge
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            One deterministic three-stage test shared by date: Number Memory, Sequence Memory, and Visual Pattern Memory. One life per stage to keep it crisp and focused.
          </p>

          <div className="grid grid-cols-3 gap-3 mt-7 py-4 border-y border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
            <div>
              <div className="text-slate-500 dark:text-slate-400">Stage 1</div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5">Number Span</div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Stage 2</div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5">Sequence Grid</div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Stage 3</div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5">Visual Pattern</div>
            </div>
          </div>

          {existingToday && (
            <div className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                Completed today · Best: {existingToday.score.toLocaleString()} pts ({existingToday.percentile}th pct)
              </span>
            </div>
          )}

          <div className="mt-7">
            <button
              type="button"
              onClick={startDaily}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {existingToday ? 'Replay Today’s Challenge' : 'Start Daily Challenge'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {stage === 'number' && (
        <NumberMemoryGame
          key={`daily-num-${todayKey}`}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onComplete={noopComplete}
          rng={numberRng}
          maxLives={1}
          singleStage
          stageLabel="Daily 1/3 · Number"
          onStageFinish={(s, lvl) => {
            setScores((prev) => ({ ...prev, number: s }));
            setLevels((prev) => ({ ...prev, number: lvl }));
            setStage('sequence');
          }}
        />
      )}

      {stage === 'sequence' && (
        <SequenceMemoryGame
          key={`daily-seq-${todayKey}`}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onComplete={noopComplete}
          rng={seqRng}
          maxLives={1}
          singleStage
          stageLabel="Daily 2/3 · Sequence"
          onStageFinish={(s, lvl) => {
            setScores((prev) => ({ ...prev, sequence: s }));
            setLevels((prev) => ({ ...prev, sequence: lvl }));
            setStage('visual');
          }}
        />
      )}

      {stage === 'visual' && (
        <VisualPatternGame
          key={`daily-vis-${todayKey}`}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onComplete={noopComplete}
          rng={visRng}
          maxLives={1}
          singleStage
          stageLabel="Daily 3/3 · Visual"
          onStageFinish={(s, lvl) => {
            const finalScores = { ...scores, visual: s };
            const finalLevels = { ...levels, visual: lvl };
            setScores(finalScores);
            setLevels(finalLevels);

            const combined = finalScores.number + finalScores.sequence + finalScores.visual;
            const pct = estimatePercentile('daily', combined);
            const saveRes = onSaveDaily(
              {
                dateKey: todayKey,
                score: combined,
                percentile: pct,
                stages: finalScores,
                completedAt: Date.now(),
              },
              pct
            );
            setIsNewBest(saveRes.isNewBest);
            setStage('summary');
          }}
        />
      )}

      {stage === 'summary' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2 text-center text-xs sm:text-sm tabular-nums">
            <div className="py-2.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              <div className="text-slate-500 dark:text-slate-400">Numbers</div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">{levels.number} digits</div>
              <div className="font-mono text-xs text-sky-700 dark:text-sky-400">{scores.number} pts</div>
            </div>
            <div className="py-2.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              <div className="text-slate-500 dark:text-slate-400">Sequence</div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">Lvl {levels.sequence}</div>
              <div className="font-mono text-xs text-sky-700 dark:text-sky-400">{scores.sequence} pts</div>
            </div>
            <div className="py-2.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800/80">
              <div className="text-slate-500 dark:text-slate-400">Visual</div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">Lvl {levels.visual}</div>
              <div className="font-mono text-xs text-sky-700 dark:text-sky-400">{scores.visual} pts</div>
            </div>
          </div>

          <ResultPanel
            title={`Daily Challenge Complete`}
            subtitle={`${formatDisplayDate(todayKey)} · Current streak: ${Math.max(1, streak)} ${Math.max(1, streak) === 1 ? 'day' : 'days'}.`}
            score={totalScore}
            levelLabel="Stages Done"
            levelValue="3 / 3"
            percentile={percentile}
            isNewBest={isNewBest}
            shareText={`Memory Test Daily (${todayKey}): ${totalScore.toLocaleString()} pts · ${percentile}th percentile\nNumbers: ${levels.number} digits · Sequence: Lvl ${levels.sequence} · Visual: Lvl ${levels.visual}`}
            primaryActionLabel="Replay Daily"
            onRetry={startDaily}
          />
        </div>
      )}
    </div>
  );
}
