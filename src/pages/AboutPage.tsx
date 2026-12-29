import { ArrowRight } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="py-10 sm:py-14 max-w-3xl mx-auto space-y-8">
      <header>
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
          About Memory Test
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Clear, Free Short-Term Memory Benchmarks
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          Memory Test was built to offer calm, fast, privacy-first cognitive benchmarks inspired by classic psychology tasks—without accounts, subscriptions, aggressive popups, or dark patterns.
        </p>
      </header>

      <section className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          How the Five Tests Are Designed
        </h2>
        <p>
          Working memory is not a single dial. Someone who effortlessly remembers long strings of spoken numbers may still find spatial grid patterns tricky, and vice versa. Our suite separates verbal, sequential, recognition, static spatial, and multi-card memory so you get a rounded view of your daily recall:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Number Memory</strong> echoes classic forward digit-span testing with adaptive display pacing and a keyboard- or touch-friendly keypad.
          </li>
          <li>
            <strong>Sequence Memory</strong> draws from the Corsi block-tapping paradigm, adding gentle pentatonic sound cues and expanding from 3×3 to 4×4 at higher levels.
          </li>
          <li>
            <strong>Word Memory</strong> measures verbal recognition accuracy across a curated bank of 300+ concrete English words while guarding against consecutive duplicates.
          </li>
          <li>
            <strong>Visual Pattern Memory</strong> tests simultaneous flash-grid spatial recall from 3×3 up to 6×6 boards with dual-coded matched/missed feedback.
          </li>
          <li>
            <strong>Card Matching Pairs</strong> pairs distinct geometric icons with readable text labels across five progressive board sizes for color-blind accessibility.
          </li>
        </ul>
      </section>

      <section className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          How Percentile Estimates Work
        </h2>
        <p>
          Each test run converts your score or maximum level into an illustrative percentile using a normal cumulative distribution curve calibrated to commonly cited adult benchmarks (for instance, an average forward digit span around 7 digits). Percentiles are intended purely for educational self-tracking over time, never as clinical diagnostic scores.
        </p>
      </section>

      <section className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Privacy by Architecture
        </h2>
        <p>
          This application has zero backend servers, zero login forms, and zero remote score databases. Everything—your personal bests, history charts, daily challenge streak, theme setting, and cookie consent choice—stays inside your own browser&apos;s <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">localStorage</code>.
        </p>
        <p>
          If you have persistent or disruptive memory concerns in daily life, please reach out to a licensed physician or healthcare specialist. Online games are for learning, practice, and curiosity.
        </p>
      </section>

      <div className="pt-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
        >
          Take a Memory Test
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
