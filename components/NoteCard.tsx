
import React from 'react';
import { Note } from '../types';
import { Calendar, ArrowRight, School, GraduationCap, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface NoteCardProps {
  note: Note;
}

const NoteCard: React.FC<NoteCardProps> = ({ note }) => {
  const navigate = useNavigate();
  const { isNotePurchased } = useApp();
  
  const isPurchased = isNotePurchased(note.id);
  const formattedDate = new Date(note.uploadedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-primary-200 dark:hover:border-primary-900 transition-all duration-300 flex flex-col h-full overflow-hidden relative">
      {/* Price Tag */}
      <div className="absolute top-3 right-3 z-10">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
          note.price === 0 
            ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' 
            : isPurchased 
              ? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
              : 'bg-white text-gray-900 dark:bg-gray-900 dark:text-white'
        }`}>
          {isPurchased ? 'Owned' : (note.price === 0 ? 'Free' : `₹${note.price}`)}
        </span>
      </div>

      {/* Image Section */}
      <div className="relative h-48 overflow-hidden cursor-pointer" onClick={() => navigate(`/note/${note.id}`)}>
        <img
          src={note.imageUrl}
          alt={note.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/90 dark:bg-gray-900/90 text-primary-700 dark:text-primary-300 backdrop-blur-sm">
            {note.subject}
          </span>
          {note.coaching && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-black/60 text-white backdrop-blur-sm">
              {note.coaching}
            </span>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 
          onClick={() => navigate(`/note/${note.id}`)}
          className="text-lg font-bold text-gray-900 dark:text-white mb-2 cursor-pointer hover:text-primary-600 dark:hover:text-primary-400 line-clamp-2"
        >
          {note.title}
        </h3>
        
        <div className="flex flex-wrap items-center gap-y-1 gap-x-2 text-xs text-gray-500 dark:text-gray-400 mb-2">
          {note.classLevel && (
             <div className="flex items-center">
               <GraduationCap size={14} className="mr-1" />
               <span>{note.classLevel}</span>
             </div>
          )}
          {note.exam && (
            <>
              <span className="hidden sm:inline">•</span>
              <div className="flex items-center text-primary-600 dark:text-primary-400 font-medium">
                <Target size={14} className="mr-1" />
                <span>{note.exam}</span>
              </div>
            </>
          )}
        </div>

        <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 flex-grow line-clamp-2">
          {note.description}
        </p>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center text-xs text-gray-400 dark:text-gray-500">
            <Calendar size={14} className="mr-1" />
            {formattedDate}
          </div>
          
          <button 
            onClick={() => navigate(`/note/${note.id}`)}
            className="inline-flex items-center text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            {isPurchased || note.price === 0 ? 'View Details' : 'Buy Now'}
            <ArrowRight size={16} className="ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
    