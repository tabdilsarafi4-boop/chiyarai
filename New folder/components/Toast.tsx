
import React, { useEffect, useState } from 'react';
import { Toast as ToastType } from '../types';

interface ToastProps {
  toast: ToastType;
  onClose: (id: string) => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose, duration = 4000 }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        onClose(toast.id);
      }
    }, 10);

    return () => clearInterval(interval);
  }, [toast.id, duration, onClose]);

  const bgColor = toast.type === 'success' ? 'bg-emerald-500' : toast.type === 'error' ? 'bg-red-500' : 'bg-blue-500';

  return (
    <div className="w-full bg-white rounded-xl md:rounded-2xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-in slide-in-from-right-10 duration-300 mb-2 md:mb-4">
      <div className="p-3 md:p-4 flex items-center justify-between gap-2 md:gap-3">
        <div className="flex items-center gap-2 md:gap-3">
          <div className={`w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center text-white text-xs md:text-base ${bgColor}`}>
            {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
          </div>
          <p className="text-xs md:text-sm font-bold text-slate-700 leading-tight">{toast.message}</p>
        </div>
        <button onClick={() => onClose(toast.id)} className="text-slate-400 hover:text-slate-600 p-1">✕</button>
      </div>
      <div className="h-1 bg-slate-100 w-full">
        <div 
          className={`h-full transition-all linear ${bgColor}`} 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
};

export default Toast;
