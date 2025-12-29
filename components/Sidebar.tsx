
import React from 'react';
import { Suggestion, SuggestionCategory, WritingStats } from '../types';
import { CheckCircle, AlertCircle, Sparkles, Send, Info, ChevronRight, X } from 'lucide-react';

interface SidebarProps {
  suggestions: Suggestion[];
  stats: WritingStats;
  onApplySuggestion: (suggestion: Suggestion) => void;
  onDismissSuggestion: (id: string) => void;
  isAnalyzing: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  suggestions, 
  stats, 
  onApplySuggestion, 
  onDismissSuggestion,
  isAnalyzing 
}) => {
  const categories = Object.values(SuggestionCategory);

  const getCategoryIcon = (category: SuggestionCategory) => {
    switch (category) {
      case SuggestionCategory.CORRECTNESS: return <AlertCircle className="w-4 h-4 text-red-500" />;
      case SuggestionCategory.CLARITY: return <Info className="w-4 h-4 text-blue-500" />;
      case SuggestionCategory.ENGAGEMENT: return <Sparkles className="w-4 h-4 text-indigo-500" />;
      case SuggestionCategory.DELIVERY: return <Send className="w-4 h-4 text-emerald-500" />;
      default: return null;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-indigo-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="w-full h-full flex flex-col bg-white border-l border-slate-200 overflow-hidden">
      {/* Score Section */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-800">Overall Score</h3>
          <span className={`text-3xl font-bold ${getScoreColor(stats.score)}`}>
            {isAnalyzing ? '--' : stats.score}
          </span>
        </div>
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ease-out ${stats.score >= 70 ? 'bg-indigo-600' : 'bg-yellow-500'}`}
            style={{ width: `${stats.score}%` }}
          />
        </div>
      </div>

      {/* Writing Assistant Header */}
      <div className="px-6 py-4 flex items-center justify-between bg-slate-50/50">
        <h3 className="font-semibold text-sm text-slate-600 uppercase tracking-wider">Assistant</h3>
        {isAnalyzing && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-indigo-600 rounded-full animate-ping" />
            <span className="text-xs text-indigo-600 font-medium">Analyzing...</span>
          </div>
        )}
      </div>

      {/* Suggestions List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {suggestions.length === 0 && !isAnalyzing ? (
          <div className="text-center py-12 px-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-50 rounded-full mb-4">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <p className="text-slate-500 text-sm">Your writing looks great! No suggestions found.</p>
          </div>
        ) : (
          suggestions.map((suggestion) => (
            <div 
              key={suggestion.id}
              className="group relative bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-default"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getCategoryIcon(suggestion.category)}
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                    {suggestion.category}
                  </span>
                </div>
                <button 
                  onClick={() => onDismissSuggestion(suggestion.id)}
                  className="text-slate-300 hover:text-slate-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mb-3">
                <span className="line-through text-slate-400 text-sm mr-2">{suggestion.original}</span>
                <span className="text-indigo-600 font-bold text-sm bg-indigo-50 px-2 py-0.5 rounded">
                  {suggestion.replacement}
                </span>
              </div>

              <p className="text-slate-600 text-sm leading-snug mb-4">{suggestion.reason}</p>

              <button 
                onClick={() => onApplySuggestion(suggestion)}
                className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center space-x-1"
              >
                <span>Correct</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Insights Section */}
      <div className="p-6 border-t border-slate-100 bg-slate-50">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Insights</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Tone</p>
            <p className="text-sm font-semibold text-slate-700">{stats.tone || 'Neutral'}</p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Readability</p>
            <p className="text-sm font-semibold text-slate-700">{stats.readability || 'Standard'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
