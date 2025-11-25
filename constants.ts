import { Note } from './types';

export const COACHING_INSTITUTES = ['Allen', 'Aakash', 'PW', 'Motion', 'Resonance', 'Self Study'];
export const CLASSES = ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'Dropper'];
export const EXAMS = ['JEE', 'NEET', 'Board', 'Olympiad', 'Foundation', 'Other'];
export const BATCHES = ['2023', '2024', '2025', 'Foundation', 'Target', 'Achiever'];

export const MOCK_NOTES: Note[] = [
  {
    id: '1',
    title: 'Advanced Calculus Integration Techniques',
    subject: 'Mathematics',
    description: 'Comprehensive notes on integration by parts, partial fractions, and trigonometric substitution.',
    pdfUrl: '#',
    imageUrl: 'https://picsum.photos/400/300?random=1',
    uploadedAt: new Date(Date.now() - 100000000).toISOString(),
    size: '2.4 MB',
    price: 499,
    coaching: 'Allen',
    classLevel: 'Class 12',
    exam: 'JEE',
    batch: 'Target'
  },
  {
    id: '2',
    title: 'Organic Chemistry Reactions',
    subject: 'Chemistry',
    description: 'Detailed reaction mechanisms for alkanes, alkenes, and alkynes with examples.',
    pdfUrl: '#',
    imageUrl: 'https://picsum.photos/400/300?random=2',
    uploadedAt: new Date(Date.now() - 200000000).toISOString(),
    size: '5.1 MB',
    price: 0,
    coaching: 'PW',
    classLevel: 'Class 12',
    exam: 'Board',
    batch: '2024'
  },
  {
    id: '3',
    title: 'Modern European History',
    subject: 'History',
    description: 'Notes covering the French Revolution to the Cold War era.',
    pdfUrl: '#',
    imageUrl: 'https://picsum.photos/400/300?random=3',
    uploadedAt: new Date(Date.now() - 50000000).toISOString(),
    size: '1.8 MB',
    price: 299,
    coaching: 'Self Study',
    classLevel: 'Class 11',
    exam: 'Board',
    batch: 'Foundation'
  },
  {
    id: '4',
    title: 'Newtonian Physics Basics',
    subject: 'Physics',
    description: 'Fundamental laws of motion, energy conservation, and momentum.',
    pdfUrl: '#',
    imageUrl: 'https://picsum.photos/400/300?random=4',
    uploadedAt: new Date(Date.now() - 300000000).toISOString(),
    size: '3.2 MB',
    price: 349,
    coaching: 'Aakash',
    classLevel: 'Class 11',
    exam: 'NEET',
    batch: '2025'
  },
  {
    id: '5',
    title: 'Data Structures & Algorithms',
    subject: 'Computer Science',
    description: 'Arrays, Linked Lists, Trees, Graphs, and sorting algorithms explained.',
    pdfUrl: '#',
    imageUrl: 'https://picsum.photos/400/300?random=5',
    uploadedAt: new Date().toISOString(),
    size: '4.5 MB',
    price: 999,
    coaching: 'Self Study',
    classLevel: 'Class 12',
    exam: 'Other',
    batch: 'Achiever'
  }
];

export const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'History',
  'Geography',
  'Literature'
];