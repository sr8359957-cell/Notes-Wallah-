
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import NoteCard from '../components/NoteCard';
import PollWidget from '../components/PollWidget';
import { Search, Filter, BookOpen } from 'lucide-react';
import { SUBJECTS, COACHING_INSTITUTES, CLASSES, EXAMS } from '../constants';

const Home: React.FC = () => {
  const { notes, polls } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedCoaching, setSelectedCoaching] = useState('All');
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedExam, setSelectedExam] = useState('All');

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            note.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSubject = selectedSubject === 'All' || note.subject === selectedSubject;
      const matchesCoaching = selectedCoaching === 'All' || note.coaching === selectedCoaching;
      const matchesClass = selectedClass === 'All' || note.classLevel === selectedClass;
      const matchesExam = selectedExam === 'All' || note.exam === selectedExam;
      
      return matchesSearch && matchesSubject && matchesCoaching && matchesClass && matchesExam;
    });
  }, [notes, searchTerm, selectedSubject, selectedCoaching, selectedClass, selectedExam]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSubject('All');
    setSelectedCoaching('All');
    setSelectedClass('All');
    setSelectedExam('All');
  };

  // Get the most recent active poll
  const activePoll = polls.length > 0 ? polls[0] : null;

  return (
    <div className="min-h-screen pb-12">
      {/* Hero Section */}
      <div className="bg-primary-600 dark:bg-primary-800 text-white py-16 px-4 sm:px-6 lg:px-8 mb-10 transition-colors">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Find the Best Study Notes
          </h1>
          <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Access high-quality notes from top coaching institutes. Filter by subject, class, exam, and more.
          </p>
          
          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-4 bg-white rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-primary-400/50 shadow-xl text-lg"
              placeholder="Search for subjects, topics, or keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-10">
            {/* Filters - Taking up 3 columns on large screens if poll exists, else full width logic below */}
            <div className={`${activePoll ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
                {/* Filters */}
                <div className="flex flex-col space-y-4 mb-8">
                
                {/* Subject Filter */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                    <button
                        onClick={() => setSelectedSubject('All')}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                        selectedSubject === 'All'
                            ? 'bg-primary-600 text-white'
                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
                        }`}
                    >
                        All Subjects
                    </button>
                    {SUBJECTS.map((sub) => (
                    <button
                        key={sub}
                        onClick={() => setSelectedSubject(sub)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                        selectedSubject === sub
                            ? 'bg-primary-600 text-white'
                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
                        }`}
                    >
                        {sub}
                    </button>
                    ))}
                </div>

                {/* Dropdown Filters Row */}
                <div className="flex flex-wrap gap-4">
                    {/* Coaching Filter */}
                    <div className="relative">
                    <select
                        value={selectedCoaching}
                        onChange={(e) => setSelectedCoaching(e.target.value)}
                        className="appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 py-2 pl-4 pr-8 rounded-lg leading-tight focus:outline-none focus:border-primary-500 text-sm font-medium"
                    >
                        <option value="All">All Institutes</option>
                        {COACHING_INSTITUTES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-400">
                        <Filter size={14} />
                    </div>
                    </div>

                    {/* Class Filter */}
                    <div className="relative">
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 py-2 pl-4 pr-8 rounded-lg leading-tight focus:outline-none focus:border-primary-500 text-sm font-medium"
                    >
                        <option value="All">All Classes</option>
                        {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-400">
                        <Filter size={14} />
                    </div>
                    </div>

                    {/* Exam Filter */}
                    <div className="relative">
                    <select
                        value={selectedExam}
                        onChange={(e) => setSelectedExam(e.target.value)}
                        className="appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 py-2 pl-4 pr-8 rounded-lg leading-tight focus:outline-none focus:border-primary-500 text-sm font-medium"
                    >
                        <option value="All">All Exams</option>
                        {EXAMS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-400">
                        <Filter size={14} />
                    </div>
                    </div>
                </div>
                </div>

                {/* Grid */}
                {filteredNotes.length > 0 ? (
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${activePoll ? 'xl:grid-cols-3' : 'lg:grid-cols-3 xl:grid-cols-4'} gap-8`}>
                    {filteredNotes.map((note) => (
                    <NoteCard key={note.id} note={note} />
                    ))}
                </div>
                ) : (
                <div className="text-center py-20">
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-full p-6 inline-flex mb-4">
                    <BookOpen className="h-12 w-12 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No notes found</h3>
                    <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filters to find what you're looking for.</p>
                    <button 
                    onClick={clearFilters}
                    className="mt-6 text-primary-600 hover:text-primary-700 font-medium"
                    >
                    Clear all filters
                    </button>
                </div>
                )}
            </div>

            {/* Sidebar / Poll Area */}
            {activePoll && (
                <div className="lg:col-span-1">
                    <div className="sticky top-24 space-y-6">
                       <PollWidget poll={activePoll} />
                       
                       {/* Additional Sidebar items could go here */}
                       <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-5 border border-blue-100 dark:border-blue-800">
                           <h4 className="font-bold text-blue-900 dark:text-blue-200 mb-2">Need Help?</h4>
                           <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                               Can't find the notes you are looking for? Request them now.
                           </p>
                           <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                               Request Notes &rarr;
                           </button>
                       </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Home;
