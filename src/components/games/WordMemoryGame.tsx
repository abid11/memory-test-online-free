import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { GameHud } from './GameHud';
import { ResultPanel } from './ResultPanel';
import { WORD_BANK } from '../../data/words';
import { estimatePercentile } from '../../utils/percentile';
import { seededShuffle } from '../../utils/prng';
import { soundFx } from '../../utils/sound';

type Phase = 'idle' | 'playing' | 'gameover';

export interface WordMemoryGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (payload: {
    mode: 'word';
    score: number;
    level: number;
    percentile: number;
    summary: string;
  }) => { isNewBest: boolean };
  maxLives?: number;
}

export function WordMemoryGame({
  soundEnabled,
  onToggleSound,
  onComplete,
  maxLives = 3,
}: WordMemoryGameProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(maxLives);
  const [streak, setStreak] = useState(0);
  const [currentWord, setCurrentWord] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const deckRef = useRef<string[]>([]);
  const deckCursorRef = useRef(0);
  const seenSetRef = useRef<Set<string>>(new Set());
  const seenListRef = useRef<string[]>([]);
  const lastWordRef = useRef('');
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const pickNextWord = useCallback(() => {
    const seenList = seenListRef.current;
    // After 2 words, ~42% chance to show a previously seen word (never the immediate previous word)
    const shouldRepeat = seenList.length >= 3 && Math.random() < 0.42;

    if (shouldRepeat) {
      const candidates = seenList.filter((w) => w !== lastWordRef.current);
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      lastWordRef.current = chosen;
      return chosen;
    }

    if (deckCursorRef.current >= deckRef.current.length) {
      deckRef.current = seededShuffle(WORD_BANK, Math.random);
      deckCursorRef.current = 0;
    }
    let next = deckRef.current[deckCursorRef.current++];
    // Ensure it isn't accidentally already seen
    let safety = 0;
    while (seenSetRef.current.has(next) && safety < 25) {
      if (deckCursorRef.current >= deckRef.current.length) {
        deckRef.current = seededShuffle(WORD_BANK, Math.random);
        deckCursorRef.current = 0;
      }
      next = deckRef.current[deckCursorRef.current++];
      safety++;
    }
    lastWordRef.current = next;
    return next;
  }, []);

  const handleStart = () => {
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    deckRef.current = seededShuffle(WORD_BANK, Math.random);
    deckCursorRef.current = 0;
    seenSetRef.current = new Set();
    seenListRef.current = [];
    lastWordRef.current = '';

    setScore(0);
    setStreak(0);
    setLives(maxLives);
    setFeedback(null);
    setIsNewBest(false);
    setCurrentWord(pickNextWord());
    setPhase('playing');
  };

  const handleAnswer = useCallback(
    (choice: 'seen' | 'new') => {
      if (phase !== 'playing') return;

      const wasSeen = seenSetRef.current.has(currentWord);
      const isCorrect = (choice === 'seen' && wasSeen) || (choice === 'new' && !wasSeen);

      if (!wasSeen) {
        seenSetRef.current.add(currentWord);
        seenListRef.current.push(currentWord);
      }

      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);

      if (isCorrect) {
        soundFx.correct(soundEnabled);
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const bonus = Math.min(5, Math.floor(nextStreak / 5)) * 10;
        setScore((s) => s + 100 + bonus);
        setFeedback({ correct: true, message: wasSeen ? 'Correct — seen before' : 'Correct — new word' });
        feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 550);
        setCurrentWord(pickNextWord());
      } else {
        soundFx.wrong(soundEnabled);
        setStreak(0);
        const nextLives = lives - 1;
        setLives(nextLives);
        setFeedback({
          correct: false,
          message: wasSeen ? `"${currentWord}" was already seen` : `"${currentWord}" was brand new`,
        });

        if (nextLives <= 0) {
          soundFx.gameOver(soundEnabled);
          const wordsCleared = Math.round(score / 100);
          const pct = estimatePercentile('word', wordsCleared);
          const res = onComplete({
            mode: 'word',
            score,
            level: wordsCleared,
            percentile: pct,
            summary: `${wordsCleared} correct calls (${score.toLocaleString()} pts)`,
          });
          setIsNewBest(res.isNewBest);
          setPhase('gameover');
        } else {
          feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 900);
          setCurrentWord(pickNextWord());
        }
      }
    },
    [currentWord, lives, onComplete, phase, pickNextWord, score, soundEnabled, streak]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleAnswer('seen');
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleAnswer('new');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleAnswer]);

  const wordsCleared = Math.round(score / 100);
  const percentile = estimatePercentile('word', wordsCleared);

  return (
    <div>
      <GameHud
        modeLabel="Word Memory"
        level={wordsCleared + 1}
        score={score}
        lives={lives}
        maxLives={maxLives}
        extraStat={{ label: 'Streak', value: streak }}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />

      {phase === 'idle' && (
        <div className="py-10 sm:py-14 text-center max-w-lg mx-auto">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
            Verbal Recognition Test
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Word Memory
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            You will see one English word at a time. Choose <strong>Seen</strong> if it appeared earlier in this session, or <strong>New</strong> if it is appearing for the first time.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="mt-7 inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Word Test
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Keyboard: ← / A for Seen · → / D for New
          </p>
        </div>
      )}

      {phase === 'playing' && (
        <div className="py-8 sm:py-12 text-center max-w-md mx-auto">
          <div className="h-6 mb-4 text-xs font-medium" aria-live="polite">
            {feedback ? (
              <span
                className={`inline-flex items-center gap-1.5 ${
                  feedback.correct
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {feedback.correct ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {feedback.message}
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Have you seen this word in this run?
              </span>
            )}
          </div>

          <div
            key={`${currentWord}-${score}-${lives}`}
            className="animate-tile-pop py-7 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
          >
            <div className="font-display font-bold tracking-tight text-4xl sm:text-5xl text-slate-900 dark:text-white capitalize">
              {currentWord}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <button
              type="button"
              onClick={() => handleAnswer('seen')}
              className="min-h-[48px] px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-sky-50 dark:hover:bg-slate-800 hover:border-sky-600 dark:hover:border-sky-400 text-slate-900 dark:text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Seen <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">(←)</span>
            </button>
            <button
              type="button"
              onClick={() => handleAnswer('new')}
              className="min-h-[48px] px-4 py-3 rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              New <span className="text-xs font-normal opacity-80 ml-1">(→)</span>
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {seenSetRef.current.size} unique words seen so far
          </p>
        </div>
      )}

      {phase === 'gameover' && (
        <ResultPanel
          title={`${wordsCleared} Correct Recalls`}
          subtitle={
            wordsCleared >= 45
              ? 'Strong episodic verbal recognition well past typical adult averages.'
              : wordsCleared >= 25
                ? 'Solid recognition run. Picture each new word vividly for stronger contrast.'
                : 'Good warm-up. Try linking each word into a brief story as it appears.'
          }
          score={score}
          levelLabel="Words Cleared"
          levelValue={wordsCleared}
          percentile={percentile}
          isNewBest={isNewBest}
          shareText={`Memory Test · Word Memory: ${wordsCleared} correct (${score.toLocaleString()} pts, ~${percentile}th percentile)`}
          onRetry={handleStart}
        />
      )}
    </div>
  );
}
