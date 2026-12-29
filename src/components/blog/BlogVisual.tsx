import { BlogArticle } from '../../types/memory';

interface BlogVisualProps {
  variant: BlogArticle['accentVariant'];
  index: number;
  title: string;
  compact?: boolean;
}

const VARIANT_STYLES: Record<
  BlogArticle['accentVariant'],
  { bg: string; stroke: string; accent: string; soft: string }
> = {
  azure: {
    bg: 'bg-sky-50 dark:bg-slate-900',
    stroke: '#0369a1',
    accent: '#0284c7',
    soft: '#bae6fd',
  },
  emerald: {
    bg: 'bg-emerald-50/70 dark:bg-slate-900',
    stroke: '#047857',
    accent: '#059669',
    soft: '#a7f3d0',
  },
  slate: {
    bg: 'bg-slate-100 dark:bg-slate-900',
    stroke: '#334155',
    accent: '#475569',
    soft: '#cbd5e1',
  },
  amber: {
    bg: 'bg-amber-50/70 dark:bg-slate-900',
    stroke: '#b45309',
    accent: '#d97706',
    soft: '#fde68a',
  },
  indigo: {
    bg: 'bg-indigo-50/70 dark:bg-slate-900',
    stroke: '#3730a3',
    accent: '#4f46e5',
    soft: '#c7d2fe',
  },
};

/**
 * Crisp custom inline SVG architectural visual for blog cards and article headers.
 * Guarantees zero broken images and sharp rendering across light and dark modes.
 */
export function BlogVisual({ variant, index, title, compact = false }: BlogVisualProps) {
  const palette = VARIANT_STYLES[variant];
  const pattern = index % 5;

  return (
    <div
      className={`relative w-full ${
        compact ? 'aspect-[16/9]' : 'aspect-[16/7]'
      } overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 ${palette.bg} flex items-center justify-center`}
      role="img"
      aria-label={`Geometric cognitive diagram for ${title}`}
    >
      <svg
        viewBox="0 0 640 280"
        className="w-full h-full opacity-90 dark:opacity-75"
        aria-hidden="true"
      >
        {/* Subtle coordinate grid */}
        <defs>
          <pattern id={`grid-${variant}-${index}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="currentColor"
              className="text-slate-300/60 dark:text-slate-700/50"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="640" height="280" fill={`url(#grid-${variant}-${index})`} />

        {pattern === 0 && (
          <g transform="translate(140, 48)">
            {[0, 1, 2, 3, 4].map((col) => {
              const h = 44 + col * 30;
              return (
                <rect
                  key={col}
                  x={col * 76}
                  y={184 - h}
                  width="54"
                  height={h}
                  rx="8"
                  fill={col === 3 ? palette.accent : palette.soft}
                  fillOpacity={col === 3 ? 0.92 : 0.72}
                  stroke={palette.stroke}
                  strokeWidth="1.5"
                />
              );
            })}
            <path
              d="M 27 125 L 103 98 L 179 72 L 255 44 L 331 18"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {pattern === 1 && (
          <g transform="translate(190, 40)">
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const active = (r + c) === 3 || (r === 1 && c === 1) || (r === 2 && c === 3);
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 66}
                    y={r * 50}
                    width="52"
                    height="38"
                    rx="7"
                    fill={active ? palette.accent : palette.soft}
                    fillOpacity={active ? 0.9 : 0.45}
                    stroke={palette.stroke}
                    strokeWidth="1.5"
                  />
                );
              })
            )}
          </g>
        )}

        {pattern === 2 && (
          <g transform="translate(160, 140)">
            <circle cx="80" cy="0" r="78" fill={palette.soft} fillOpacity="0.45" stroke={palette.stroke} strokeWidth="2" />
            <circle cx="160" cy="0" r="78" fill={palette.soft} fillOpacity="0.45" stroke={palette.stroke} strokeWidth="2" />
            <circle cx="240" cy="0" r="56" fill={palette.accent} fillOpacity="0.28" stroke={palette.stroke} strokeWidth="2" />
            <circle cx="160" cy="0" r="14" fill={palette.accent} />
            <line x1="80" y1="0" x2="240" y2="0" stroke={palette.stroke} strokeWidth="2" strokeDasharray="5 5" />
          </g>
        )}

        {pattern === 3 && (
          <g transform="translate(90, 44)">
            <path
              d="M 10 175 C 90 165, 130 95, 220 110 C 310 125, 360 35, 450 28"
              fill="none"
              stroke={palette.accent}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 10 190 C 110 185, 160 155, 250 140 C 340 125, 390 88, 450 78"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            {[
              [10, 175],
              [140, 118],
              [220, 110],
              [345, 62],
              [450, 28],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={idx === 4 ? 8 : 6}
                fill={idx === 4 ? palette.accent : '#ffffff'}
                stroke={palette.stroke}
                strokeWidth="2.5"
              />
            ))}
          </g>
        )}

        {pattern === 4 && (
          <g transform="translate(135, 45)">
            {[0, 1, 2, 3].map((idx) => (
              <rect
                key={idx}
                x={idx * 94}
                y={idx % 2 === 0 ? 18 : 42}
                width="74"
                height="112"
                rx="10"
                fill={idx === 1 ? palette.accent : palette.soft}
                fillOpacity={idx === 1 ? 0.85 : 0.6}
                stroke={palette.stroke}
                strokeWidth="1.75"
              />
            ))}
            <line x1="37" y1="74" x2="319" y2="98" stroke={palette.stroke} strokeWidth="2" strokeLinecap="round" />
            {[37, 131, 225, 319].map((cx, i) => (
              <circle key={i} cx={cx} cy={i % 2 === 0 ? 74 : 98} r="5.5" fill="#ffffff" stroke={palette.stroke} strokeWidth="2" />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
