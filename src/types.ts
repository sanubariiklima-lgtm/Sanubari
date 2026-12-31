export type Category =
  | 'Refleksi'
  | 'Kehidupan'
  | 'Pendidikan'
  | 'Psikologi'
  | 'Opini'
  | 'Esai';

export type NoteKind = 'Pemikiran' | 'Kutipan' | 'Refleksi';

export type PageRoute = 'home' | 'writing' | 'notes' | 'about' | 'contact';

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: Category;
  publishedAt: string; // ISO date string YYYY-MM-DD
  dateLabel: string; // Indonesian readable date
  readingTime: string;
  summary: string;
  paragraphs: string[];
  pullQuote?: string;
  tags: string[];
  coverImage?: string;
  coverCaption?: string;
  featured?: boolean;
  isLead?: boolean;
  baseViews: number;
  isUserCreated?: boolean;
}

export interface Note {
  id: string;
  numberLabel: string;
  kind: NoteKind;
  content: string;
  source?: string;
  dateLabel: string;
  createdAt: string;
  mood?: string;
  isUserCreated?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sentAt: string;
}

export interface WritingDraft {
  title: string;
  category: Category;
  summary: string;
  body: string;
  pullQuote: string;
  tags: string;
}

export const CATEGORIES: Category[] = [
  'Refleksi',
  'Kehidupan',
  'Pendidikan',
  'Psikologi',
  'Opini',
  'Esai',
];

export const NOTE_KINDS: NoteKind[] = ['Pemikiran', 'Kutipan', 'Refleksi'];
