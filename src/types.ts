export type Category =
  | 'Refleksi'
  | 'Kehidupan'
  | 'Pendidikan'
  | 'Psikologi'
  | 'Opini'
  | 'Esai';

export type NoteKind = 'Pemikiran' | 'Kutipan' | 'Refleksi';

export type PageRoute = 'home' | 'writing' | 'notes' | 'about' | 'contact' | 'admin';

export type AdminTab =
  | 'overview'
  | 'articles'
  | 'notes'
  | 'media'
  | 'readings'
  | 'messages'
  | 'settings';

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

export interface ReadingBook {
  id: string;
  title: string;
  author: string;
  note: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sentAt: string;
  read?: boolean;
}

export interface MediaItem {
  id: string;
  name: string;
  src: string;
  caption?: string;
  addedAt: string;
  isUrl?: boolean;
  approxBytes?: number;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  heroEyebrow: string;
  heroIntro: string;
  heroImage: string;
  heroImageAlt: string;
  ownerName: string;
  contactEmail: string;
  contactReplyNote: string;
  footerDescription: string;
  footerClosing: string;
  aboutHeadline: string;
  aboutBody: string;
  aboutImage: string;
  aboutImageCaption: string;
  homeLatestCount: number;
  showPopularSection: boolean;
  showNotesPreview: boolean;
}

export interface WritingDraft {
  title: string;
  category: Category;
  summary: string;
  body: string;
  pullQuote: string;
  tags: string;
  coverImage: string;
  coverCaption: string;
  featured: boolean;
  isLead: boolean;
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
