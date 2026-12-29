import { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  ArrowRight,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  Feather,
  Flame,
  Key,
  Leaf,
  Moon,
  Mountain,
  Music,
  Shield,
  Sun,
  Umbrella,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import { GameHud } from './GameHud';
import { ResultPanel } from './ResultPanel';
import { estimatePercentile } from '../../utils/percentile';
import { seededShuffle } from '../../utils/prng';
import { soundFx } from '../../utils/sound';

interface SymbolDef {
  id: string;
  label: string;
  Icon: LucideIcon;
  tone: string;
}

const SYMBOLS: SymbolDef[] = [
  { id: 'anchor', label: 'Anchor', Icon: Anchor, tone: 'text-sky-700 dark:text-sky-300' },
  { id: 'sun', label: 'Sun', Icon: Sun, tone: 'text-amber-600 dark:text-amber-300' },
  { id: 'leaf', label: 'Leaf', Icon: Leaf, tone: 'text-emerald-700 dark:text-emerald-300' },
  { id: 'moon', label: 'Moon', Icon: Moon, tone: 'text-indigo-700 dark:text-indigo-300' },
  { id: 'compass', label: 'Compass', Icon: Compass, tone: 'text-cyan-700 dark:text-cyan-300' },
  { id: 'key', label: 'Key', Icon: Key, tone: 'text-orange-700 dark:text-orange-300' },
  { id: 'bell', label: 'Bell', Icon: Bell, tone: 'text-violet-700 dark:text-violet-300' },
  { id: 'feather', label: 'Feather', Icon: Feather, tone: 'text-teal-700 dark:text-teal-300' },
  { id: 'camera', label: 'Camera', Icon: Camera, tone: 'text-slate-700 dark:text-slate-200' },
  { id: 'mountain', label: 'Peak', Icon: Mountain, tone: 'text-blue-700 dark:text-blue-300' },
  { id: 'umbrella', label: 'Umbrella', Icon: Umbrella, tone: 'text-rose-700 dark:text-rose-300' },
  { id: 'music', label: 'Note', Icon: Music, tone: 'text-fuchsia-700 dark:text-fuchsia-300' },
  { id: 'book', label: 'Book', Icon: BookOpen, tone: 'text-emerald-800 dark:text-emerald-300' },
  { id: 'shield', label: 'Shield', Icon: Shield, tone: 'text-sky-800 dark:text-sky-300' },
  { id: 'flame', label: 'Flame', Icon: Flame, tone: 'text-red-700 dark:text-red-300' },
  { id: 'watch', label: 'Watch', Icon: Watch, tone: 'text-slate-700 dark:text-slate-300' },
];

interface CardItem {
  uid: number;
  symbol: SymbolDef;
  matched: boolean;
}

const LEVELS = [
  { level: 1, pairs: 4, cols: 4, missBudget: 5 },  // 8 cards (4x2)
  { level: 2, pairs: 6, cols: 4, missBudget: 7 },  // 12 cards (4x3)
  { level: 3, pairs: 8, cols: 4, missBudget: 9 },  // 16 cards (4x4)
  { level: 4, pairs: 10, cols: 5, missBudget: 12 }, // 20 cards (5x4)
  { level: 5, pairs: 12, cols: 6, missBudget: 15 }, // 24 cards (6x4)
];

type Phase = 'idle' | 'playing' | 'level_clear' | 'gameover';

export interface CardMatchingGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (payload: {
    mode: 'cards';
    score: number;
    level: number;
    percentile: number;
    summary: string;
  }) => { isNewBest: boolean };
  maxLives?: number;
}

export function CardMatchingGame({
  soundEnabled,
  onToggleSound,
  onComplete,
  maxLives = 3,
}: CardMatchingGameProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [levelIdx, setLevelIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(maxLives);
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [missesLeft, setMissesLeft] = useState(LEVELS[0].missBudget);
  const [combo, setCombo] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [clearedLevels, setClearedLevels] = useState(0);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const setupBoard = (idx: number) => {
    const cfg = LEVELS[Math.min(idx, LEVELS.length - 1)];
    const chosen = seededShuffle(SYMBOLS, Math.random).slice(0, cfg.pairs);
    const deck: CardItem[] = seededShuffle(
      chosen.flatMap((symbol, sIdx) => [
        { uid: sIdx * 2, symbol, matched: false },
        { uid: sIdx * 2 + 1, symbol, matched: false },
      ]),
      Math.random
    );

    setLevelIdx(idx);
    setCards(deck);
    setFlippedIds([]);
    setMoves(0);
    setMissesLeft(cfg.missBudget);
    setCombo(0);
    setIsLocked(false);
    setPhase('playing');
  };

  const handleStart = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setScore(0);
    setLives(maxLives);
    setClearedLevels(0);
    setIsNewBest(false);
    setupBoard(0);
  };

  const finishRun = (finalScore: number, levelsBeat: number) => {
    soundFx.gameOver(soundEnabled);
    const pct = estimatePercentile('cards', finalScore);
    const res = onComplete({
      mode: 'cards',
      score: finalScore,
      level: levelsBeat,
      percentile: pct,
      summary: `Cleared ${levelsBeat} board${levelsBeat === 1 ? '' : 's'} (${finalScore.toLocaleString()} pts)`,
    });
    setIsNewBest(res.isNewBest);
    setPhase('gameover');
  };

  const handleCardFlip = (uid: number) => {
    if (phase !== 'playing' || isLocked) return;
    if (flippedIds.includes(uid)) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.matched) return;

    soundFx.flip(soundEnabled);
    const nextFlipped = [...flippedIds, uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    setMoves((m) => m + 1);
    setIsLocked(true);

    const [firstId, secondId] = nextFlipped;
    const first = cards.find((c) => c.uid === firstId);
    const second = cards.find((c) => c.uid === secondId);

    if (first && second && first.symbol.id === second.symbol.id) {
      // Match!
      soundFx.correct(soundEnabled);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const gained = 120 + nextCombo * 25;
      const updatedScore = score + gained;
      setScore(updatedScore);

      const nextCards = cards.map((c) =>
        c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
      );

      timerRef.current = window.setTimeout(() => {
        setCards(nextCards);
        setFlippedIds([]);
        setIsLocked(false);

        const allMatched = nextCards.every((c) => c.matched);
        if (allMatched) {
          soundFx.levelUp(soundEnabled);
          const bonus = missesLeft * 40 + (levelIdx + 1) * 100;
          const totalScore = updatedScore + bonus;
          setScore(totalScore);
          const nextCleared = levelIdx + 1;
          setClearedLevels(nextCleared);

          if (nextCleared >= LEVELS.length) {
            finishRun(totalScore, nextCleared);
          } else {
            setPhase('level_clear');
          }
        }
      }, 280);
    } else {
      // Mismatch
      soundFx.wrong(soundEnabled);
      setCombo(0);
      const nextMisses = missesLeft - 1;
      setMissesLeft(nextMisses);

      timerRef.current = window.setTimeout(() => {
        setFlippedIds([]);
        setIsLocked(false);

        if (nextMisses <= 0) {
          const nextLives = lives - 1;
          setLives(nextLives);
          if (nextLives <= 0) {
            finishRun(score, clearedLevels);
          } else {
            // Reset same board with a fresh shuffle & budget
            setupBoard(levelIdx);
          }
        }
      }, 720);
    }
  };

  const cfg = LEVELS[Math.min(levelIdx, LEVELS.length - 1)];
  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const percentile = estimatePercentile('cards', score);

  return (
    <div>
      <GameHud
        modeLabel="Card Matching Pairs"
        level={levelIdx + 1}
        score={score}
        lives={lives}
        maxLives={maxLives}
        extraStat={{
          label: 'Misses Left',
          value: phase === 'idle' ? '—' : missesLeft,
        }}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
      />

      {phase === 'idle' && (
        <div className="py-10 sm:py-14 text-center max-w-lg mx-auto">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
            Multi-Level Pair Memory
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Card Matching Pairs
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Flip two cards at a time to pair matching icons and labels. Progress through 5 escalating boards from 4×2 up to 6×4 before your misses run out.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="mt-7 inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Matching Pairs
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            5 boards · Icons paired with text labels for accessibility
          </p>
        </div>
      )}

      {phase === 'playing' && (
        <div className="py-2 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 mb-4 tabular-nums">
            <span>
              Pairs: <strong className="text-slate-900 dark:text-white">{matchedPairs}/{cfg.pairs}</strong>
              <span className="mx-2" aria-hidden="true">·</span>
              Moves: <strong className="text-slate-900 dark:text-white">{moves}</strong>
            </span>
            {combo > 1 && (
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                Streak ×{combo}
              </span>
            )}
          </div>

          <div
            className={`mx-auto grid gap-2 sm:gap-3 ${
              cfg.cols === 6
                ? 'grid-cols-4 sm:grid-cols-6 max-w-[580px]'
                : cfg.cols === 5
                  ? 'grid-cols-4 sm:grid-cols-5 max-w-[500px]'
                  : 'grid-cols-4 max-w-[440px]'
            }`}
            role="group"
            aria-label={`Card matching board, level ${levelIdx + 1}`}
          >
            {cards.map((card) => {
              const isRevealed = card.matched || flippedIds.includes(card.uid);
              const Icon = card.symbol.Icon;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardFlip(card.uid)}
                  disabled={card.matched}
                  aria-label={isRevealed ? `${card.symbol.label} card${card.matched ? ', matched' : ''}` : 'Face-down card'}
                  aria-pressed={isRevealed}
                  className="card-perspective aspect-[4/5] w-full cursor-pointer disabled:cursor-default focus-visible:rounded-xl"
                >
                  <div className={`card-inner ${isRevealed ? 'is-flipped' : ''}`}>
                    {/* Face down */}
                    <div className="card-face rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 flex items-center justify-center transition-colors">
                      <span className="w-6 h-6 rounded-md border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-900/50" aria-hidden="true" />
                    </div>
                    {/* Face up */}
                    <div
                      className={`card-face card-back rounded-xl border flex flex-col items-center justify-center gap-1.5 px-1 ${
                        card.matched
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500/70 dark:border-emerald-500/60'
                          : 'bg-white dark:bg-slate-900 border-sky-500 dark:border-sky-400'
                      }`}
                    >
                      <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${card.symbol.tone}`} aria-hidden="true" />
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200 leading-none truncate max-w-full">
                        {card.symbol.label}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'level_clear' && (
        <div className="py-12 text-center max-w-md mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-sm mb-2">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            Board {levelIdx + 1} Cleared
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            Ready for Board {levelIdx + 2}?
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            Next up: {LEVELS[levelIdx + 1].pairs} pairs ({LEVELS[levelIdx + 1].pairs * 2} cards) · Bonus applied.
          </p>
          <button
            type="button"
            onClick={() => setupBoard(levelIdx + 1)}
            className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            Continue to Level {levelIdx + 2}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {phase === 'gameover' && (
        <ResultPanel
          title={
            clearedLevels >= LEVELS.length
              ? 'All 5 Boards Cleared'
              : `Cleared ${clearedLevels} of ${LEVELS.length} Boards`
          }
          subtitle={
            clearedLevels >= 4
              ? 'Strong spatial tracking across large card boards.'
              : 'Good run. Sweeping cards row by row builds a faster mental map.'
          }
          score={score}
          levelLabel="Boards Cleared"
          levelValue={`${clearedLevels}/${LEVELS.length}`}
          percentile={percentile}
          isNewBest={isNewBest}
          shareText={`Memory Test · Card Matching Pairs: ${clearedLevels}/${LEVELS.length} boards (${score.toLocaleString()} pts, ~${percentile}th percentile)`}
          onRetry={handleStart}
        />
      )}
    </div>
  );
}
