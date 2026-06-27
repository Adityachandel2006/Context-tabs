import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';

const EMOJIS = ['💼', '🚀', '🎓', '💻', '🛍️', '🎨', '🎵', '📰', '💰', '🍿', '💡', '🛠️', '🧬', '🎮'];
const COLORS = [
  { value: '#6366f1', name: 'Indigo' },
  { value: '#a78bfa', name: 'Purple' },
  { value: '#f472b6', name: 'Rose' },
  { value: '#fb923c', name: 'Orange' },
  { value: '#4ade80', name: 'Green' },
  { value: '#22d3ee', name: 'Cyan' },
  { value: '#60a5fa', name: 'Blue' },
  { value: '#34d399', name: 'Emerald' }
];

export default function WorkspaceModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('💼');
  const [selectedColor, setSelectedColor] = useState('#6366f1');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), selectedIcon, selectedColor);
    setName('');
    setSelectedIcon('💼');
    setSelectedColor('#6366f1');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm rounded-2xl bg-bg-secondary border border-bg-tertiary shadow-2xl p-5 flex flex-col gap-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-bg-tertiary pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="text-base font-semibold text-text-primary">Create Workspace</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md hover:bg-bg-tertiary text-text-secondary hover:text-text-primary transition-colors duration-150"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Workspace Name</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Machine Learning Research" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-bg-tertiary border border-bg-elevated text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-150"
            />
          </div>

          {/* Icon Picker */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Icon</label>
            <div className="grid grid-cols-7 gap-1.5 p-2 rounded-xl bg-bg-tertiary border border-bg-elevated max-h-[85px] overflow-y-auto">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedIcon(emoji)}
                  className={`text-xl p-1.5 rounded-lg hover:bg-bg-elevated transition-colors duration-150 ${
                    selectedIcon === emoji ? 'bg-primary/20 border border-primary/40' : 'border border-transparent'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Theme Color</label>
            <div className="flex flex-wrap gap-2.5 p-2.5 rounded-xl bg-bg-tertiary border border-bg-elevated justify-center">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setSelectedColor(c.value)}
                  className={`w-6 h-6 rounded-full transition-transform duration-150 hover:scale-110 ${
                    selectedColor === c.value ? 'ring-2 ring-text-primary ring-offset-2 ring-offset-bg-tertiary' : ''
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-bg-tertiary hover:bg-bg-elevated border border-bg-elevated text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all duration-150"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
