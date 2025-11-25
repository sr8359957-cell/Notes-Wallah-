
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Trash2, Plus, Minus, AlertCircle, BarChart2 } from 'lucide-react';

const ManagePolls: React.FC = () => {
  const { polls, addPoll, deletePoll } = useApp();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [error, setError] = useState('');

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const addOptionField = () => {
    if (options.length < 5) {
      setOptions([...options, '']);
    }
  };

  const removeOptionField = (index: number) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!question.trim()) {
      setError('Question cannot be empty');
      return;
    }

    const validOptions = options.filter(opt => opt.trim() !== '');
    if (validOptions.length < 2) {
      setError('At least 2 valid options are required');
      return;
    }

    addPoll(question, validOptions);
    
    // Reset form
    setQuestion('');
    setOptions(['', '']);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center">
        <BarChart2 className="mr-3 text-primary-600" />
        Manage Polls
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Poll Form */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sticky top-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Upload New Poll</h2>
            
            {error && (
              <div className="mb-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 p-3 rounded-lg text-sm flex items-center">
                <AlertCircle size={16} className="mr-2" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Question</label>
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask something..."
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-primary-500 focus:border-primary-500 py-2 px-3 border"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Options</label>
                <div className="space-y-2">
                  {options.map((opt, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}`}
                        className="flex-1 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-primary-500 focus:border-primary-500 py-2 px-3 border text-sm"
                      />
                      {options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOptionField(idx)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Minus size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {options.length < 5 && (
                  <button
                    type="button"
                    onClick={addOptionField}
                    className="mt-2 text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center"
                  >
                    <Plus size={16} className="mr-1" /> Add Option
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full mt-4 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 rounded-lg shadow-sm transition-colors"
              >
                Publish Poll
              </button>
            </form>
          </div>
        </div>

        {/* Poll List */}
        <div className="lg:col-span-2">
           <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Active Polls</h2>
           
           {polls.length === 0 ? (
             <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                <BarChart2 className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-gray-500">No polls created yet.</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {polls.map((poll) => {
                 const totalVotes = poll.options.reduce((acc, o) => acc + o.votes, 0);
                 return (
                   <div key={poll.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 relative group">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white pr-8">{poll.question}</h3>
                        <button 
                          onClick={() => {
                              if(window.confirm('Delete this poll?')) deletePoll(poll.id);
                          }}
                          className="text-gray-400 hover:text-red-500 transition-colors absolute top-5 right-5"
                        >
                            <Trash2 size={18} />
                        </button>
                      </div>

                      <div className="space-y-3">
                        {poll.options.map(opt => {
                            const percent = totalVotes ? Math.round((opt.votes / totalVotes) * 100) : 0;
                            return (
                                <div key={opt.id}>
                                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        <span>{opt.text}</span>
                                        <span>{percent}% ({opt.votes})</span>
                                    </div>
                                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                        <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${percent}%` }}></div>
                                    </div>
                                </div>
                            )
                        })}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400 flex justify-between">
                         <span>Total Votes: {totalVotes}</span>
                         <span>Created: {new Date(poll.createdAt).toLocaleDateString()}</span>
                      </div>
                   </div>
                 );
               })}
             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default ManagePolls;
