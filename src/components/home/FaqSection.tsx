import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { HOME_FAQS } from '../../data/faq';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section aria-labelledby="faq-heading" className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h2
          id="faq-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Practical answers on scoring, privacy, and how to interpret your memory test results.
        </p>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
        {HOME_FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <span className="font-display font-semibold text-base text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="pb-5 pr-6 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 animate-fade-in">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
