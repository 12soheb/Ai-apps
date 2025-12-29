
export enum SuggestionCategory {
  CORRECTNESS = 'Correctness',
  CLARITY = 'Clarity',
  ENGAGEMENT = 'Engagement',
  DELIVERY = 'Delivery'
}

export interface Suggestion {
  id: string;
  original: string;
  replacement: string;
  reason: string;
  category: SuggestionCategory;
  offset: number;
  length: number;
}

export interface WritingStats {
  score: number;
  wordCount: number;
  readingTime: number;
  tone: string;
  readability: string;
}

export interface Document {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}
