export type MemoryMode =
  | 'number'
  | 'sequence'
  | 'word'
  | 'visual'
  | 'cards';

export type RouteMode = MemoryMode | 'daily';

export interface ModeMeta {
  id: MemoryMode;
  label: string;
  shortLabel: string;
  tagline: string;
  description: string;
  unitLabel: string;
  averageBenchmark: string;
  tip: string;
}

export interface TestResult {
  id: string;
  mode: MemoryMode | 'daily';
  score: number;
  level: number;
  percentile: number;
  timestamp: number;
  durationSec?: number;
  summary: string;
}

export interface DailyRecord {
  dateKey: string; // YYYY-MM-DD
  score: number;
  percentile: number;
  stages: {
    number: number;
    sequence: number;
    visual: number;
  };
  completedAt: number;
}

export type ThemePreference = 'light' | 'dark';
export type CookieConsentState = 'accepted' | 'declined' | null;

export interface BlogArticle {
  slug: string;
  title: string;
  metaDescription: string;
  category: string;
  readTime: string;
  publishedDate: string;
  updatedDate: string;
  excerpt: string;
  keyTakeaways: string[];
  accentVariant: 'azure' | 'emerald' | 'slate' | 'amber' | 'indigo';
  recommendedMode: MemoryMode;
  contentHtml: string;
}

export const SITE_ORIGIN = 'https://memory-test-online-free.vercel.app';
export const SITE_NAME = 'Memory Test';
export const SITE_FULL_TITLE = 'Memory Test — Test Your Short-Term Memory Online Free';
export const CONTACT_EMAIL = 'hello@memory-test-online-free.vercel.app';

export const MODE_METADATA: Record<MemoryMode, ModeMeta> = {
  number: {
    id: 'number',
    label: 'Number Memory',
    shortLabel: 'Numbers',
    tagline: 'Forward Digit Span Recall',
    description: 'Memorize digits shown briefly on screen and type them back in exact order. Every level adds another digit.',
    unitLabel: 'digits',
    averageBenchmark: '7 digits',
    tip: 'Group digits into pairs or triples (e.g. 482 · 915) to reduce cognitive load.',
  },
  sequence: {
    id: 'sequence',
    label: 'Sequence Memory',
    shortLabel: 'Sequence',
    tagline: 'Spatial Grid Order Recall',
    description: 'Watch tiles light up one by one with distinct tones, then tap them back in the exact same order. Grid expands at higher levels.',
    unitLabel: 'steps',
    averageBenchmark: '7 steps',
    tip: 'Track the path visually like a constellation rather than naming row and column numbers.',
  },
  word: {
    id: 'word',
    label: 'Word Memory',
    shortLabel: 'Words',
    tagline: 'Verbal Recognition Test',
    description: 'Words appear one at a time. Decide whether each word is New or was already Seen earlier in the current run.',
    unitLabel: 'words',
    averageBenchmark: '34 words',
    tip: 'Anchor unfamiliar words to a quick mental image so repeat appearances feel unmistakably distinct.',
  },
  visual: {
    id: 'visual',
    label: 'Visual Pattern Memory',
    shortLabel: 'Visual',
    tagline: 'Flash-Grid Spatial Recall',
    description: 'A set of squares flashes on a grid for a moment. Recall every square that lit up before your lives run out.',
    unitLabel: 'tiles',
    averageBenchmark: 'Level 8',
    tip: 'Look for symmetrical clusters, L-shapes, or empty negative space instead of isolated cells.',
  },
  cards: {
    id: 'cards',
    label: 'Card Matching Pairs',
    shortLabel: 'Cards',
    tagline: 'Multi-Level Pair Memory',
    description: 'Flip cards two at a time to uncover matching icon-and-label pairs across escalating board sizes before misses run out.',
    unitLabel: 'level',
    averageBenchmark: 'Level 3',
    tip: 'Clear cards systematically from top-left to bottom-right during your first sweep to lock locations early.',
  },
};

export const MODE_LIST: MemoryMode[] = ['number', 'sequence', 'word', 'visual', 'cards'];
