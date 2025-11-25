
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Note, User, Banner, Poll } from '../types';
import { MOCK_NOTES } from '../constants';
import { v4 as uuidv4 } from 'uuid';

interface AppContextType {
  notes: Note[];
  addNote: (note: Note) => void;
  updateNote: (updatedNote: Note) => void;
  deleteNote: (id: string) => void;
  currentUser: User | null;
  login: (username: string) => void;
  logout: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  purchaseNote: (noteId: string) => void;
  isNotePurchased: (noteId: string) => boolean;
  banners: Banner[];
  setBanners: (banners: Banner[]) => void;
  polls: Poll[];
  addPoll: (question: string, options: string[]) => void;
  deletePoll: (id: string) => void;
  votePoll: (pollId: string, optionId: string) => void;
  userVotes: Record<string, string>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('notes_wallah_notes');
    return saved ? JSON.parse(saved) : MOCK_NOTES;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('notes_wallah_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('notes_wallah_theme') === 'dark';
  });

  const [banners, setBanners] = useState<Banner[]>(() => {
    const saved = localStorage.getItem('notes_wallah_banners');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback if parse fails
      }
    }
    
    // Check for old single banner format for migration
    const oldSaved = localStorage.getItem('notes_wallah_banner');
    if (oldSaved) {
      try {
        const parsed = JSON.parse(oldSaved);
        if (parsed.imageUrl) {
          return [{ 
            id: Date.now().toString(), 
            imageUrl: parsed.imageUrl, 
            active: parsed.active 
          }];
        }
      } catch (e) {}
    }

    // Default landscape banners from Unsplash
    return [
      { 
        id: 'default-1',
        imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=2073&auto=format&fit=crop', 
        active: true 
      },
      { 
        id: 'default-2',
        imageUrl: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=1974&auto=format&fit=crop', 
        active: true 
      },
      { 
        id: 'default-3',
        imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop', 
        active: true 
      }
    ];
  });

  // Store IDs of purchased notes.
  const [purchasedNoteIds, setPurchasedNoteIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('notes_wallah_purchases');
    return saved ? JSON.parse(saved) : [];
  });

  // Polls State
  const [polls, setPolls] = useState<Poll[]>(() => {
    const saved = localStorage.getItem('notes_wallah_polls');
    if (saved) return JSON.parse(saved);
    return [{
      id: 'poll-1',
      question: 'Which subject do you find most difficult?',
      options: [
        { id: 'opt-1', text: 'Physics', votes: 45 },
        { id: 'opt-2', text: 'Organic Chemistry', votes: 32 },
        { id: 'opt-3', text: 'Mathematics', votes: 68 }
      ],
      active: true,
      createdAt: new Date().toISOString()
    }];
  });

  // User Votes (pollId -> optionId)
  const [userVotes, setUserVotes] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('notes_wallah_user_votes');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('notes_wallah_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('notes_wallah_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('notes_wallah_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('notes_wallah_purchases', JSON.stringify(purchasedNoteIds));
  }, [purchasedNoteIds]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('notes_wallah_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('notes_wallah_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('notes_wallah_banners', JSON.stringify(banners));
  }, [banners]);

  useEffect(() => {
    localStorage.setItem('notes_wallah_polls', JSON.stringify(polls));
  }, [polls]);

  useEffect(() => {
    localStorage.setItem('notes_wallah_user_votes', JSON.stringify(userVotes));
  }, [userVotes]);

  const addNote = (note: Note) => {
    setNotes((prev) => [note, ...prev]);
  };

  const updateNote = (updatedNote: Note) => {
    setNotes((prev) => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const login = (username: string) => {
    setCurrentUser({ id: 'admin-123', username, role: 'ADMIN' });
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const purchaseNote = (noteId: string) => {
    if (!purchasedNoteIds.includes(noteId)) {
      setPurchasedNoteIds(prev => [...prev, noteId]);
    }
  };

  const isNotePurchased = (noteId: string) => {
    // Admins own everything by default for viewing purposes
    if (currentUser?.role === 'ADMIN') return true;
    return purchasedNoteIds.includes(noteId);
  };

  // Poll Functions
  const addPoll = (question: string, optionTexts: string[]) => {
    const newPoll: Poll = {
      id: uuidv4(),
      question,
      options: optionTexts.map(text => ({
        id: uuidv4(),
        text,
        votes: 0
      })),
      active: true,
      createdAt: new Date().toISOString()
    };
    setPolls(prev => [newPoll, ...prev]);
  };

  const deletePoll = (id: string) => {
    setPolls(prev => prev.filter(p => p.id !== id));
  };

  const votePoll = (pollId: string, optionId: string) => {
    if (userVotes[pollId]) return; // Prevent duplicate votes

    setPolls(prev => prev.map(poll => {
      if (poll.id !== pollId) return poll;
      return {
        ...poll,
        options: poll.options.map(opt => {
          if (opt.id !== optionId) return opt;
          return { ...opt, votes: opt.votes + 1 };
        })
      };
    }));

    setUserVotes(prev => ({ ...prev, [pollId]: optionId }));
  };

  return (
    <AppContext.Provider value={{ 
      notes, 
      addNote, 
      updateNote,
      deleteNote, 
      currentUser, 
      login, 
      logout, 
      darkMode, 
      toggleDarkMode,
      purchaseNote,
      isNotePurchased,
      banners,
      setBanners,
      polls,
      addPoll,
      deletePoll,
      votePoll,
      userVotes
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
