
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SUBJECTS, COACHING_INSTITUTES, CLASSES, BATCHES, EXAMS } from '../../constants';
import { UploadCloud, X, CheckCircle, FileText, AlertCircle, Loader2, Link as LinkIcon, Wand2 } from 'lucide-react';
import { uploadFileToStorage, saveNoteToBackend, generatePdfThumbnail } from '../../services/mockBackend';

const UploadNote: React.FC = () => {
  const navigate = useNavigate();
  const { addNote } = useApp();
  
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [coaching, setCoaching] = useState(COACHING_INSTITUTES[0]);
  const [classLevel, setClassLevel] = useState(CLASSES[2]); // Default Class 11
  const [exam, setExam] = useState(EXAMS[0]); // Default JEE
  const [batch, setBatch] = useState(BATCHES[0]);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [buyLink, setBuyLink] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handlePdfChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPdfFile(file);
      setError(null);

      // Auto-generate cover if no image is manually selected
      if (!imageFile) {
        setIsGeneratingCover(true);
        try {
          const thumb = await generatePdfThumbnail(file);
          setImagePreview(thumb);
          // Note: We don't set imageFile here, because imageFile represents a user-uploaded specific image file.
          // imagePreview acts as the source of truth for the display, and in handleSubmit we use it.
        } catch (err) {
          console.error("Cover generation failed", err);
        } finally {
          setIsGeneratingCover(false);
        }
      }
    }
  };

  const handleRemoveImage = async () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    // If there is a PDF, attempt to regenerate the preview from it when manual image is removed
    if (pdfFile) {
      setIsGeneratingCover(true);
      try {
        const thumb = await generatePdfThumbnail(pdfFile);
        setImagePreview(thumb);
      } catch (err) {
        console.error(err);
      } finally {
        setIsGeneratingCover(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!pdfFile) {
        setError("A PDF file is required to publish a note.");
        return;
    }
    
    setIsSubmitting(true);

    try {
        // 1. Upload Image (Mock Backend Call)
        let finalImageUrl = imagePreview || 'https://picsum.photos/400/300';
        
        // If user explicitly uploaded a file, upload it. 
        // If imagePreview is a data URL (from PDF gen), we use it directly or should we upload it?
        // For mock backend, using the data URL directly as the 'url' is fine and efficient for thumbnails.
        if (imageFile) {
            finalImageUrl = await uploadFileToStorage(imageFile, 'image');
        }

        // 2. Upload PDF (Mock Backend Call)
        const finalPdfUrl = await uploadFileToStorage(pdfFile, 'pdf');

        // 3. Save Note Data (Mock Backend Call)
        const newNote = await saveNoteToBackend({
            title,
            subject,
            description,
            imageUrl: finalImageUrl,
            pdfUrl: finalPdfUrl,
            size: `${(pdfFile.size / (1024 * 1024)).toFixed(2)} MB`,
            price: parseFloat(price) || 0,
            buyLink: buyLink.trim() || undefined,
            coaching,
            classLevel,
            exam,
            batch
        });

        // 4. Update Client State & Redirect
        addNote(newNote);
        navigate('/admin/manage');

    } catch (err: any) {
        console.error("Upload failed:", err);
        setError(err.message || "An unexpected error occurred during upload.");
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Upload New Note</h1>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl flex items-start animate-fade-in-up">
          <AlertCircle size={20} className="mr-2 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {/* Title & Subject */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Note Title</label>
              <input
                type="text"
                required
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
                placeholder="e.g., Calculus Chapter 1"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
              <select
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Details Row: Coaching, Exam, Class, Batch */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Coaching</label>
              <select
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
                value={coaching}
                onChange={(e) => setCoaching(e.target.value)}
              >
                {COACHING_INSTITUTES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exam / Goal</label>
              <select
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
                value={exam}
                onChange={(e) => setExam(e.target.value)}
              >
                {EXAMS.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class</label>
              <select
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
              >
                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch</label>
              <select
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
              >
                {BATCHES.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          {/* Price & Buy Link & Description */}
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (INR)</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-gray-500 sm:text-sm">₹</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 pl-7 px-3 border"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <span className="text-gray-500 sm:text-sm">INR</span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-500">Set to 0 for free notes.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">External Buy Link (Optional)</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <LinkIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="url"
                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 pl-10 px-3 border"
                    placeholder="https://razorpay.me/..."
                    value={buyLink}
                    onChange={(e) => setBuyLink(e.target.value)}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">If set, "Buy Now" will redirect here instead of using the internal gateway.</p>
              </div>
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              rows={4}
              required
              className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
              placeholder="Brief description of the notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* File Upload Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Thumbnail Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cover Image</label>
              <div 
                className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-xl transition-colors ${imagePreview ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
              >
                <div className="space-y-1 text-center w-full">
                  {imagePreview ? (
                    <div className="relative">
                      <img src={imagePreview} alt="Preview" className="mx-auto h-32 object-cover rounded-md shadow-sm" />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md"
                      >
                        <X size={14} />
                      </button>
                      {!imageFile && pdfFile && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs py-1 rounded-b-md backdrop-blur-sm">
                            Auto-generated from PDF
                        </div>
                      )}
                    </div>
                  ) : isGeneratingCover ? (
                    <div className="flex flex-col items-center justify-center py-4">
                        <Loader2 className="animate-spin h-8 w-8 text-primary-500 mb-2" />
                        <p className="text-sm text-gray-500">Generating preview...</p>
                    </div>
                  ) : (
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer w-full h-full flex flex-col items-center justify-center outline-none"
                    >
                      <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center mt-2">
                          <span className="font-medium text-primary-600 hover:text-primary-500">Upload a file</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" ref={fileInputRef} onChange={handleImageChange} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PNG, JPG, GIF up to 1.5MB</p>
                      <p className="text-xs text-primary-500 mt-2 flex items-center gap-1">
                         <Wand2 size={10} /> Auto-generates if PDF uploaded
                      </p>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* PDF Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">PDF Note File <span className="text-red-500">*</span></label>
               <div 
                className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-xl transition-colors ${pdfFile ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
              >
                <div className="space-y-1 text-center w-full">
                  {pdfFile ? (
                    <div className="flex flex-col items-center">
                      <CheckCircle className="h-10 w-10 text-green-500 mb-2" />
                      <p className="text-sm text-gray-900 dark:text-white font-medium break-all max-w-[200px]">{pdfFile.name}</p>
                      <p className="text-xs text-gray-500">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      <button
                        type="button"
                        onClick={() => {
                            setPdfFile(null);
                            // If image was auto-generated, remove it too
                            if (!imageFile) {
                                setImagePreview(null);
                            }
                        }}
                        className="mt-2 text-xs text-red-600 hover:text-red-500"
                      >
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="pdf-upload"
                      className="relative cursor-pointer w-full h-full flex flex-col items-center justify-center outline-none"
                    >
                      <FileText className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center mt-2">
                          <span className="font-medium text-primary-600 hover:text-primary-500">Upload PDF</span>
                          <input id="pdf-upload" name="pdf-upload" type="file" className="sr-only" accept=".pdf" ref={pdfInputRef} onChange={handlePdfChange} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PDF only (Max 3.5MB)</p>
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || isGeneratingCover}
              className={`inline-flex justify-center items-center py-3 px-8 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all ${isSubmitting || isGeneratingCover ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={18} />
                  Uploading...
                </>
              ) : (
                'Publish Note'
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default UploadNote;
