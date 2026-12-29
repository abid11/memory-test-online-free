interface AdSlotProps {
  label?: string;
  slotId?: string;
  format?: 'horizontal' | 'in-article';
}

/**
 * Clean, clearly labeled AdSense placeholder container.
 * No third-party ad scripts are injected automatically; publishers can replace
 * the placeholder inner box with their approved <ins class="adsbygoogle"> unit.
 */
export function AdSlot({
  label = 'Advertisement',
  slotId = 'responsive-slot',
  format = 'horizontal',
}: AdSlotProps) {
  return (
    <aside
      aria-label="Advertisement placeholder"
      data-ad-slot={slotId}
      className={`w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/50 flex flex-col items-center justify-center text-center px-4 ${
        format === 'horizontal' ? 'min-h-[92px] py-4' : 'min-h-[120px] py-6 my-8'
      }`}
    >
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span className="mt-1 text-xs text-slate-400 dark:text-slate-500">
        AdSense placeholder ({format === 'horizontal' ? 'Responsive leaderboard' : 'In-article responsive unit'})
      </span>
    </aside>
  );
}
