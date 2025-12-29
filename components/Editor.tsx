
import React, { useState, useEffect, useRef } from 'react';

interface EditorProps {
  value: string;
  onChange: (text: string) => void;
  title: string;
  onTitleChange: (title: string) => void;
}

const Editor: React.FC<EditorProps> = ({ value, onChange, title, onTitleChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onTitleChange(e.target.value);
  };

  // Focus textarea on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  return (
    <div className="flex flex-col h-full w-full bg-white shadow-sm rounded-lg overflow-hidden border border-slate-200">
      <div className="px-8 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled Document"
          className="text-xl font-semibold bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 w-full focus:ring-0"
        />
        <div className="flex items-center space-x-2 text-slate-400 text-xs font-medium uppercase tracking-wider">
          <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
          <span>Saved</span>
        </div>
      </div>
      
      <div className="flex-1 relative overflow-hidden flex">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          placeholder="Start writing something amazing..."
          className="w-full h-full p-8 md:p-12 lg:p-16 text-lg md:text-xl text-slate-700 leading-relaxed resize-none outline-none writing-area custom-scrollbar"
          spellCheck={false}
        />
      </div>

      <div className="px-8 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500 font-medium">
        <div className="flex items-center space-x-6">
          <span>{value.split(/\s+/).filter(x => x.length > 0).length} words</span>
          <span>{value.length} characters</span>
        </div>
        <div className="flex items-center space-x-4">
          <button className="hover:text-indigo-600 transition-colors">Plagiarism Check</button>
          <button className="hover:text-indigo-600 transition-colors">Formatting</button>
        </div>
      </div>
    </div>
  );
};

export default Editor;
