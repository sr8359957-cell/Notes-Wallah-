
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SUBJECTS, COACHING_INSTITUTES, CLASSES, BATCHES, EXAMS } from '../../constants';
import { UploadCloud, CheckCircle, FileText, Save, ExternalLink, Loader2, AlertCircle, Link as LinkIcon, Wand2 } from 'lucide-react';
import { Note } from '../../types';
import { uploadFileToStorage, updateNoteInBackend, generatePdfThumbnail } from '../../services/mockBackend';

const EditNote: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { notes, updateNote } = useApp();
  
  // State for form fields
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [coaching, setCoaching] = useState(COACHING_INSTITUTES[0]);
  const [classLevel, setClassLevel] = useState(CLASSES[0]);
  const [exam, setExam] = useState(EXAMS[0]);
  const [batch, setBatch] = useState(BATCHES[0]);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [buyLink, setBuyLink] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [existingPdfUrl, setExistingPdfUrl] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Load existing data
  useEffect(() => {
    const note = notes.find(n => n.id === id);
    if (note) {
        setTitle(note.title);
        setSubject(note.subject);
        setCoaching(note.coaching || COACHING_INSTITUTES[0]);
        setClassLevel(note.classLevel || CLASSES[0]);
        setExam(note.exam || EXAMS[0]);
        setBatch(note.batch || BATCHES[0]);
        setDescription(note.description);
        setPrice(note.price.toString());
        setBuyLink(note.buyLink || '');
        setImagePreview(note.imageUrl);
        setExistingPdfUrl(note.pdfUrl);
    } else {
        navigate('/admin/manage');
    }
  }, [id, notes, navigate]);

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

      // If no new image is selected, try to generate from new PDF
      if (!imageFile) {
         setIsGeneratingCover(true);
         try {
           const thumb = await generatePdfThumbnail(file);
           setImagePreview(thumb);
         } catch (err) {
           console.error("Failed to generate preview from updated PDF", err);
         } finally {
           setIsGeneratingCover(false);
         }
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    
    setIsSubmitting(true);
    setError(null);

    let finalImageUrl = imagePreview || 'https://picsum.photos/400/300';
    let finalPdfUrl = existingPdfUrl;
    let finalPdfSize = notes.find(n => n.id === id)?.size || 'Updated';

    try {
        // 1. Process Image if changed
        if (imageFile) {
             finalImageUrl = await uploadFileToStorage(imageFile, 'image');
        }

        // 2. Process PDF if changed
        if (pdfFile) {
             finalPdfUrl = await uploadFileToStorage(pdfFile, 'pdf');
             finalPdfSize = `${(pdfFile.size / (1024 * 1024)).toFixed(2)} MB`;
        }

        const updatedNoteData: Note = {
          id,
          title,
          subject,
          description,
          imageUrl: finalImageUrl,
          pdfUrl: finalPdfUrl,
          uploadedAt: new Date().toISOString(),
          size: finalPdfSize,
          price: parseFloat(price) || 0,
          buyLink: buyLink.trim() || undefined,
          coaching,
          classLevel,
          exam,
          batch
        };

        // 3. Update in Backend
        await updateNoteInBackend(updatedNoteData);
        
        // 4. Update Client State
        updateNote(updatedNoteData);
        navigate('/admin/manage');

    } catch (err: any) {
        console.error("Update failed:", err);
        setError(err.message || "Failed to update note.");
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Note</h1>
        <button onClick={() => navigate('/admin/manage')} className="text-gray-500 hover:text-gray-700 dark:text-gray-400">Cancel</button>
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

          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Coaching</label>
              <select className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border" value={coaching} onChange={(e) => setCoaching(e.target.value)}>
                {COACHING_INSTITUTES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exam / Goal</label>
              <select className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border" value={exam} onChange={(e) => setExam(e.target.value)}>
                {EXAMS.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class</label>
              <select className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border" value={classLevel} onChange={(e) => setClassLevel(e.target.value)}>
                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch</label>
              <select className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border" value={batch} onChange={(e) => setBatch(e.target.value)}>
                {BATCHES.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          {/* Price & Description */}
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
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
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
              </div>
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              rows={4}
              required
              className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2.5 px-3 border"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Files */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Thumbnail */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Update Cover Image</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="space-y-1 text-center w-full">
                  {imagePreview ? (
                     <div className="relative group">
                        <img src={imagePreview} alt="Preview" className="mx-auto h-32 object-cover rounded-md shadow-sm" />
                        <label htmlFor="edit-image-upload" className="mt-2 cursor-pointer text-sm text-primary-600 hover:text-primary-500 block font-medium text-center">
                            Change Image
                            <input id="edit-image-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                        </label>
                     </div>
                  ) : isGeneratingCover ? (
                     <div className="flex flex-col items-center justify-center py-8">
                        <Loader2 className="animate-spin h-8 w-8 text-primary-500 mb-2" />
                        <p className="text-sm text-gray-500">Updating preview...</p>
                     </div>
                  ) : (
                     <label
                      htmlFor="edit-image-upload"
                      className="relative cursor-pointer w-full h-full flex flex-col items-center justify-center outline-none"
                    >
                      <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center mt-2">
                          <span className="font-medium text-primary-600 hover:text-primary-500">Upload Image</span>
                          <input id="edit-image-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                      </div>
                      <p className="text-xs text-primary-500 mt-2 flex items-center gap-1 justify-center">
                         <Wand2 size={10} /> Auto-generates if PDF uploaded
                      </p>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* PDF */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Manage PDF File</label>
               <div className={`mt-1 flex flex-col justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-xl transition-colors ${pdfFile ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                <div className="space-y-3 text-center w-full">
                  
                  {/* Current Status */}
                  {!pdfFile && (
                    <div className="flex items-center justify-center space-x-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg mb-2">
                        <FileText className="text-gray-500 dark:text-gray-400" size={18} />
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Existing PDF Active</span>
                        {existingPdfUrl && existingPdfUrl !== '#' && (
                            <a 
                                href={existingPdfUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-primary-600 hover:text-primary-700 flex items-center text-xs font-bold ml-1"
                            >
                                <ExternalLink size={12} className="mr-1" />
                                View
                            </a>
                        )}
                    </div>
                  )}

                  {pdfFile ? (
                    <div className="flex flex-col items-center">
                      <CheckCircle className="h-10 w-10 text-green-500 mb-2" />
                      <p className="text-sm text-gray-900 dark:text-white font-medium break-all max-w-[200px]">{pdfFile.name}</p>
                      <p className="text-xs text-gray-500">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      <button type="button" onClick={() => setPdfFile(null)} className="mt-3 text-xs bg-red-100 text-red-600 px-3 py-1 rounded-full hover:bg-red-200 transition-colors font-medium">Cancel Selection</button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Replace with new file?</p>
                        <label htmlFor="edit-pdf-upload" className="cursor-pointer bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 py-2 px-4 rounded-lg text-sm font-medium shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
                          <span>Select PDF</span>
                          <input id="edit-pdf-upload" type="file" className="sr-only" accept=".pdf" onChange={handlePdfChange} />
                        </label>
                    </div>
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
                   Saving...
                 </>
              ) : (
                 <>
                   <Save size={18} className="mr-2" />
                   Save Changes
                 </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditNote;
