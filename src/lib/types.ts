export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  budget: string;
  message: string;
  createdAt: string;
}

export interface Quote {
  id: string;
  author: string;
  quote: string;
  createdAt: string;
  approved?: boolean;
  featured?: boolean;
  source?: 'local' | 'sheet';
}

export type AppRoute = 'home' | 'inquire' | 'sanctuary' | 'admin';

/** Unified tabs of the `Tamesh Portfolio` Google Sheet. */
export type SheetTab =
  | 'Inquire'
  | 'Quotes'
  | 'Books'
  | 'Hobbies_Interests'
  | 'Tech_Skills'
  | 'Non_Tech_Skills'
  | 'Past_Works';

/** Row of the optional `Past_Works` tab (front-end pre-wired; static PROJECTS render first). */
export interface ProjectRow {
  id?: string;
  name: string;
  url: string;
  tagline?: string;
  description?: string;
  accent?: string;
  tags?: string[];
}

export interface QuoteRow {
  id?: string;
  author: string;
  quote: string;
  approved?: boolean;
  featured?: boolean;
  createdAt?: string;
}

export interface BookRow {
  id?: string;
  title: string;
  author: string;
  category?: string;
  status?: string;
  takeaway?: string;
  significance?: string;
  coverUrl?: string;
  /** Reader_Content_Or_PDF_URL */
  readerUrl?: string;
  /** Ledger sequence such as "1.4" / "2.1" (or a plain index). */
  order?: string | number;
  seq?: string;
}

export interface SanctuaryLogRow {
  id?: string;
  title: string;
  category?: string;
  description?: string;
  url?: string;
  date?: string;
  image?: string;
}

export interface SkillRow {
  id?: string;
  name: string;
  level?: string;
  category?: string;
  description?: string;
  usage?: string;
  proof?: string;
  url?: string;
}

export interface InquireRow {
  id?: string;
  name: string;
  phone?: string;
  email?: string;
  socialLinks?: string;
  queries?: string;
  approachType?: string;
  otherReason?: string;
  createdAt?: string;
  status?: string;
}

