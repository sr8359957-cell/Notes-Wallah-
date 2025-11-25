
export interface Note {
  id: string;
  title: string;
  subject: string;
  description: string;
  pdfUrl: string; // In a real app, this would be a server path. Here we use Blob URLs or placeholders.
  imageUrl: string;
  uploadedAt: string;
  size: string;
  price: number; // 0 for free
  buyLink?: string; // External payment link managed by admin
  coaching?: string;
  classLevel?: string;
  batch?: string;
  exam?: string;
}

export interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'USER';
}

export interface DashboardStats {
  totalNotes: number;
  recentUploads: number;
  subjectsCount: { name: string; count: number }[];
}

export interface Banner {
  id: string;
  imageUrl: string;
  active: boolean;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  active: boolean;
  createdAt: string;
}

export enum SortOption {
  NEWEST = 'NEWEST',
  OLDEST = 'OLDEST',
  AZ = 'AZ',
}
