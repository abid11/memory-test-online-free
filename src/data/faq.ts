export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: 'What is a good score on a short-term memory test?',
    answer:
      'Most adults recall between 6 and 8 digits on a forward number memory test and reach roughly level 6 to 8 on sequence or visual pattern memory. Reaching 9 or more digits, or surpassing 45 words in Word Memory, generally places you above the 75th percentile.',
  },
  {
    question: 'How does this free memory test calculate my percentile?',
    answer:
      'Each mode uses a normal cumulative distribution curve calibrated against published adult working-memory benchmarks (for example, an average forward digit span of roughly 7 digits). Percentiles are intended as helpful self-tracking estimates rather than a clinical diagnosis.',
  },
  {
    question: 'Which memory test mode should I take first?',
    answer:
      'Start with Number Memory for verbal digit span, then try Sequence Memory or Visual Pattern Memory to gauge visuospatial recall. For a balanced snapshot across multiple systems in one sitting, play the Daily Challenge.',
  },
  {
    question: 'Do I need to create an account or pay anything?',
    answer:
      'No. Every test mode, the daily challenge, your score history chart, and all ten memory science guides are completely free with no sign-up, backend database, or API key required.',
  },
  {
    question: 'Are my test scores and history saved privately?',
    answer:
      'Yes. All scores, personal bests, history charts, daily streaks, theme settings, and cookie preferences remain exclusively inside your browser localStorage on your own device.',
  },
  {
    question: 'How often should I retest to track memory improvement?',
    answer:
      'Taking a quick test two to three times a week at a similar time of day produces the clearest trendline. Sleep quality, caffeine timing, stress, and distractions all affect day-to-day scores, so focus on your rolling average rather than a single run.',
  },
  {
    question: 'Are online memory tests a medical diagnostic tool?',
    answer:
      'No. Online cognitive benchmarks are designed for education, self-awareness, and practice. If you experience persistent, disruptive, or worsening memory lapses in daily life, speak with a qualified healthcare professional.',
  },
];
