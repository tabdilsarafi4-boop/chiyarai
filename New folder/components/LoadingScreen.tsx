
import React from 'react';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = "در حال بارگذاری..." }) => {
  return (
    <div className="fixed inset-0 z-[300] bg-white flex flex-col items-center justify-center">
      <div className="relative mb-8">
        {/* Outer Ring */}
        <div className="absolute inset-0 border-4 border-dashed border-amber-400 rounded-full animate-spin duration-1000"></div>
        
        {/* Magnifying Glass (The "Zarreh Bin") */}
        <div className="loading-rotate p-6">
          <svg 
            width="80" 
            height="80" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="text-amber-500"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
      </div>
      <h2 className="text-xl font-bold text-slate-700 animate-pulse">{message}</h2>
      <p className="mt-2 text-slate-400 text-sm">چی یار - هوش مصنوعی در کنار شما</p>
    </div>
  );
};

export default LoadingScreen;
