
import { v4 as uuidv4 } from 'uuid';
import { Note } from '../types';

// Configuration simulating backend constraints
const CONFIG = {
  // Browser LocalStorage has ~5MB limit per origin. 
  // We lower these limits to prioritize stability over persistence for larger files.
  // Files larger than this will gracefully fall back to session-only Blob URLs.
  PERSISTENCE_LIMIT_IMAGE: 0.8 * 1024 * 1024, // 800KB
  PERSISTENCE_LIMIT_PDF: 0.2 * 1024 * 1024,   // 200KB
  
  ALLOWED_PDF_TYPES: ['application/pdf'],
};

// Helper to convert file to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(reader.error?.message || "FileReader error"));
    
    try {
      reader.readAsDataURL(file);
    } catch (error: any) {
      reject(new Error(error.message || "Failed to initiate file read"));
    }
  });
};

/**
 * Generates a thumbnail image from the first page of a PDF file.
 * Uses pdfjs-dist dynamically.
 */
export const generatePdfThumbnail = async (file: File): Promise<string> => {
  try {
    // Dynamic import to ensure the library is loaded only when needed
    const pdfjsModule = await import('pdfjs-dist');
    
    // Robustly extract exports. 
    // In native ESM (browser importmap), named exports are on the module namespace.
    // In some bundlers, they might be on default.
    let GlobalWorkerOptions = (pdfjsModule as any).GlobalWorkerOptions;
    let getDocument = (pdfjsModule as any).getDocument;

    // Fallback for default export structure
    if (!GlobalWorkerOptions && (pdfjsModule as any).default) {
        GlobalWorkerOptions = (pdfjsModule as any).default.GlobalWorkerOptions;
    }
    if (!getDocument && (pdfjsModule as any).default) {
        getDocument = (pdfjsModule as any).default.getDocument;
    }

    if (!GlobalWorkerOptions || !getDocument) {
        throw new Error("PDF.js library loaded but exports (GlobalWorkerOptions, getDocument) were not found.");
    }

    // CRITICAL FIX: Use CDNJS for the worker script. 
    // Standard Web Workers using `importScripts` (classic workers) cannot load ESM modules.
    // The workerSrc must point to a classic script (pdf.worker.min.js) not the module build (pdf.worker.mjs).
    GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    const arrayBuffer = await file.arrayBuffer();
    
    const loadingTask = getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    
    const scale = 1.5; // Good quality scale for thumbnail
    const viewport = page.getViewport({ scale });
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) throw new Error("Canvas context not found");
    
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };
    
    await page.render(renderContext).promise;
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch (error) {
    console.error("Error generating PDF thumbnail:", error);
    // Fallback to a generic placeholder with text if generation fails
    return `https://placehold.co/600x800/e2e8f0/475569.png?text=PDF+Preview`;
  }
};

/**
 * Simulates a file upload endpoint.
 * Validates file type and size.
 * Returns a URL (Base64 for persistence or Blob for session).
 */
export const uploadFileToStorage = async (file: File, type: 'image' | 'pdf'): Promise<string> => {
  // 1. Validation Layer
  if (type === 'image') {
    // Robust check for image type
    if (!file.type.startsWith('image/')) {
       // Fallback check for extension if mime type is missing
       const ext = file.name.split('.').pop()?.toLowerCase();
       const allowedExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
       if (!ext || !allowedExts.includes(ext)) {
            throw new Error(`Invalid file type. Please upload an image.`);
       }
    }
  } else if (type === 'pdf') {
    if (file.type !== 'application/pdf') {
        // Fallback check for extension
       if (!file.name.toLowerCase().endsWith('.pdf')) {
          throw new Error(`Invalid file type. Only PDF is allowed.`);
       }
    }
  }

  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 500));

  // 2. Storage Strategy
  const limit = type === 'image' ? CONFIG.PERSISTENCE_LIMIT_IMAGE : CONFIG.PERSISTENCE_LIMIT_PDF;
  
  // If file is too large, skip FileReader entirely to avoid performance hits or crashes
  if (file.size > limit) {
    return URL.createObjectURL(file);
  }

  try {
    // Try to convert to Base64 for persistence
    return await fileToBase64(file);
  } catch (err: any) {
    // If FileReader fails (e.g. permissions, detached file), gracefully fallback to session URL
    console.info(`[MockBackend] Persistence skipped (${err.message}). Using session URL.`);
    return URL.createObjectURL(file);
  }
};

/**
 * Simulates creating a new note record in the database.
 */
export const saveNoteToBackend = async (noteData: Omit<Note, 'id' | 'uploadedAt'>): Promise<Note> => {
  // Simulate database insert latency
  await new Promise(resolve => setTimeout(resolve, 600));

  // Create the full note object with server-generated fields
  const newNote: Note = {
    id: uuidv4(),
    ...noteData,
    uploadedAt: new Date().toISOString(),
  };

  return newNote;
};

/**
 * Simulates updating an existing note in the database.
 */
export const updateNoteInBackend = async (note: Note): Promise<Note> => {
  // Simulate database update latency
  await new Promise(resolve => setTimeout(resolve, 600));
  
  // Return the confirmed updated object
  return note;
};
