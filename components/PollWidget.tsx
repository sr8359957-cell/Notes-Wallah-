
import React from 'react';
import { Poll } from '../types';
import { useApp } from '../context/AppContext';
import { CheckCircle2, BarChart2 } from 'lucide-react';

interface PollWidgetProps {
  poll: Poll;
}

const PollWidget: React.FC<PollWidgetProps> = ({ poll }) => {
  const { votePoll, userVotes } = useApp();
  
  // Check if user has already voted in this poll
  const userVotedOptionId = userVotes[poll.id];
  const hasVoted = !!userVotedOptionId;
  
  // Calculate total votes for percentage
  const totalVotes = poll.options.reduce((acc, opt) => acc + opt.votes, 0);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-all hover:shadow-md">
      <div className="flex items-center gap-2 mb-4 text-primary-600 dark:text-primary-400">
        <BarChart2 size={20} />
        <h3 className="text-sm font-bold uppercase tracking-wide">Community Poll</h3>
      </div>
      
      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {poll.question}
      </h4>

      <div className="space-y-3">
        {poll.options.map((option) => {
          const percentage = totalVotes === 0 ? 0 : Math.round((option.votes / totalVotes) * 100);
          const isSelected = userVotedOptionId === option.id;

          return (
            <div key={option.id} className="relative">
              {hasVoted ? (
                // Result View
                <div className="relative w-full h-10 bg-gray-100 dark:bg-gray-700/50 rounded-lg overflow-hidden">
                  <div 
                    className={`absolute top-0 left-0 h-full transition-all duration-1000 ease-out ${isSelected ? 'bg-primary-100 dark:bg-primary-900/40' : 'bg-gray-200 dark:bg-gray-600'}`}
                    style={{ width: `${percentage}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-between px-4">
                    <div className="flex items-center">
                        <span className={`text-sm font-medium ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-200'}`}>
                            {option.text}
                        </span>
                        {isSelected && <CheckCircle2 size={16} className="ml-2 text-primary-600 dark:text-primary-400" />}
                    </div>
                    <span className="text-sm font-bold text-gray-600 dark:text-gray-400">
                      {percentage}%
                    </span>
                  </div>
                </div>
              ) : (
                // Voting View
                <button
                  onClick={() => votePoll(poll.id, option.id)}
                  className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-primary-500 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  {option.text}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {hasVoted && (
        <div className="mt-4 text-xs text-gray-500 dark:text-gray-400 text-right">
          Total votes: {totalVotes}
        </div>
      )}
    </div>
  );
};

export default PollWidget;
