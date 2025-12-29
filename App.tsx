
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Plus, FileText, Menu, BookOpen, Settings, Bell, User } from 'lucide-react';
import Editor from './components/Editor';
import Sidebar from './components/Sidebar';
import { Suggestion, WritingStats, Document } from './types';
import { analyzeText } from './services/geminiService';

const App: React.FC = () => {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('New Document');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [stats, setStats] = useState<WritingStats>({
    score: 0,
    wordCount: 0,
    readingTime: 0,
    tone: 'Neutral',
    readability: 'Standard'
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Use ReturnType<typeof setTimeout> to avoid NodeJS namespace error in browser environments
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const performAnalysis = useCallback(async (text: string) => {
    if (text.trim().length < 10) {
      setSuggestions([]);
      setStats(prev => ({ ...prev, score: 0 }));
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeText(text);
      setSuggestions(result.suggestions);
      if (result.stats) {
        setStats(prev => ({ 
          ...prev, 
          ...result.stats,
          wordCount: text.split(/\s+/).filter(x => x.length > 0).length,
          readingTime: Math.ceil(text.split(/\s+/).length / 200)
        }));
      }
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      performAnalysis(content);
    }, 1500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [content, performAnalysis]);

  const handleApplySuggestion = (suggestion: Suggestion) => {
    // Basic replacement logic (can be complex with offsets, so we use string replace for this simple prototype)
    // In a real app, you'd use a more robust editor like Lexical/Prosemirror
    const newContent = content.substring(0, suggestion.offset) + 
                       suggestion.replacement + 
                       content.substring(suggestion.offset + suggestion.length);
    
    setContent(newContent);
    setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
  };

  const handleDismissSuggestion = (id: string) => {
    setSuggestions(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] text-slate-900 overflow-hidden">
      {/* Sidebar - Navigation */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800">
        <div className="p-6 flex items-center space-x-3 text-white">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold italic text-xl">L</div>
          <span className="font-bold text-xl tracking-tight">LinguistAI</span>
        </div>

        <div className="px-4 py-2">
          <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-lg shadow-indigo-900/20">
            <Plus className="w-5 h-5" />
            <span>New Document</span>
          </button>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          <div className="pb-2 text-xs font-bold text-slate-500 uppercase tracking-widest px-4">Workspace</div>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-slate-800 text-white font-medium transition-all group">
            <FileText className="w-5 h-5 text-indigo-400" />
            <span>My Documents</span>
          </a>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-all group">
            <BookOpen className="w-5 h-5 group-hover:text-indigo-400" />
            <span>Style Guides</span>
          </a>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-all group">
            <Settings className="w-5 h-5 group-hover:text-indigo-400" />
            <span>Settings</span>
          </a>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded-xl p-4 flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center font-bold text-white">JD</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">John Doe</p>
              <p className="text-xs text-slate-500 truncate">Premium Member</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10">
          <div className="flex items-center space-x-4">
            <button className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
              <Menu className="w-6 h-6" />
            </button>
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search documents..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-transparent border focus:bg-white focus:border-indigo-100 rounded-full text-sm outline-none w-64 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all flex items-center space-x-2 ${sidebarOpen ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}
            >
              <span>Assistant</span>
              <div className="w-5 h-5 flex items-center justify-center bg-white rounded-full shadow-sm text-[10px] font-bold">
                {suggestions.length}
              </div>
            </button>
          </div>
        </header>

        {/* Editor Wrapper */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 p-6 lg:p-10 flex justify-center overflow-y-auto custom-scrollbar bg-[#f8fafc]">
            <div className="w-full max-w-4xl h-full min-h-[600px]">
              <Editor 
                value={content} 
                onChange={setContent} 
                title={title}
                onTitleChange={setTitle}
              />
            </div>
          </div>

          {/* Assistant Sidebar */}
          {sidebarOpen && (
            <div className="w-80 lg:w-96 flex-shrink-0 animate-in slide-in-from-right duration-300">
              <Sidebar 
                suggestions={suggestions} 
                stats={stats}
                onApplySuggestion={handleApplySuggestion}
                onDismissSuggestion={handleDismissSuggestion}
                isAnalyzing={isAnalyzing}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
