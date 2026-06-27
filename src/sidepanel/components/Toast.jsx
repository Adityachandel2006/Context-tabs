import React from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 flex justify-center animate-fade-in pointer-events-none">
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-bg-elevated/90 border border-bg-tertiary shadow-lg shadow-black/50 backdrop-blur-md max-w-sm pointer-events-auto">
        {isSuccess ? (
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
        ) : (
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
        )}
        <span className="text-sm font-medium text-text-primary">{toast.message}</span>
        <button 
          onClick={onClose}
          className="p-1 rounded-md hover:bg-bg-tertiary text-text-secondary hover:text-text-primary transition-colors duration-150"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
