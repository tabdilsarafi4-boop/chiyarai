
import React, { useState, useRef } from 'react';
import { CategoryInfo, User } from '../types';
import { askQuestion } from '../geminiService';

interface SectionViewProps {
  category: CategoryInfo;
  user: User | null;
  guestUsage: number;
  onUsageIncrement: () => Promise<void>;
  onOpenAuth: () => void;
  onBack: () => void;
  setLoading: (val: boolean) => void;
}

const FREE_USER_LIMIT = 5;

const SectionView: React.FC<SectionViewProps> = ({ 
  category, user, onUsageIncrement, onOpenAuth, onBack, setLoading 
}) => {
  const [question, setQuestion] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [showLoginRequired, setShowLoginRequired] = useState(false);
  const [showVipLimit, setShowVipLimit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAsk = async () => {
    // 1. Force Login for Guests
    if (!user) {
      setShowLoginRequired(true);
      return;
    }

    // 2. Check VIP Limit for registered users
    if (!user.isVip && user.role !== 'admin') {
      if ((user.usageCount || 0) >= FREE_USER_LIMIT) {
        setShowVipLimit(true);
        return;
      }
    }

    if (!question && !image) return;
    setIsAnswering(true);
    try {
      const response = await askQuestion(category.id, question || "لطفاً این تصویر را تحلیل کن و پاسخ بده.", image || undefined);
      setAnswer(response);
      await onUsageIncrement();
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnswering(false);
    }
  };

  return (
    <div className={`min-h-[calc(100vh-64px)] relative overflow-hidden bg-gradient-to-br ${category.gradient}`}>
      {/* Background elements */}
      <div className="absolute inset-0 opacity-10 pointer-events-none select-none overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <div 
            key={i} 
            className="absolute text-6xl animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
          >
            {category.elements[i % category.elements.length]}
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-4xl mx-auto p-4 md:p-6">
        <button 
          onClick={onBack}
          className="mb-4 md:mb-8 flex items-center gap-2 text-slate-600 hover:text-amber-600 font-bold transition-colors group"
        >
          <span className="group-hover:translate-x-1 transition-transform">→</span>
          بازگشت به منو
        </button>

        <div className="glass-card rounded-[2rem] p-6 md:p-8 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <span className="text-3xl md:text-4xl">{category.icon}</span>
              <h2 className="text-2xl md:text-3xl font-black text-slate-800">{category.title}</h2>
            </div>
            {user && !user.isVip && user.role !== 'admin' && (
              <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm font-bold">
                {Math.max(0, FREE_USER_LIMIT - (user.usageCount || 0))} سوال باقی‌مانده
              </div>
            )}
          </div>

          <div className="space-y-4 md:space-y-6">
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="سوالت رو اینجا بنویس یا عکسش رو آپلود کن..."
              className="w-full min-h-[120px] md:min-h-[150px] p-4 text-lg border-2 border-slate-100 rounded-2xl focus:border-amber-400 focus:ring-0 outline-none resize-none bg-white/50"
            />

            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors font-bold text-sm md:text-base"
              >
                📷 آپلود عکس
              </button>
              
              <button 
                onClick={handleAsk}
                disabled={isAnswering || (!question && !image)}
                className="flex-1 py-3 md:py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white font-black text-lg md:text-xl rounded-xl transition-all shadow-lg shadow-amber-200 flex items-center justify-center gap-2 active:scale-95"
              >
                {isAnswering ? (
                   <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : 'بپرس از چی یار'}
              </button>
            </div>

            {image && (
              <div className="relative inline-block mt-2">
                <img src={image} alt="Question" className="max-h-32 md:max-h-48 rounded-lg shadow-md border-2 border-white" />
                <button 
                  onClick={() => setImage(null)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 shadow-md"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>

        {answer && (
          <div className="mt-6 md:mt-8 glass-card rounded-[2rem] p-6 md:p-8 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-lg md:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="p-2 bg-amber-100 rounded-lg">🤖</span>
              پاسخ چی یار:
            </h3>
            <div className="text-slate-700 leading-loose whitespace-pre-wrap text-base md:text-lg">
              {answer}
            </div>
          </div>
        )}
      </div>

      {/* Guest Login Required Modal */}
      {showLoginRequired && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="text-6xl mb-6">🔒</div>
            <h3 className="text-2xl font-black text-slate-800 mb-4">نیاز به ورود به سیستم</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">
              کاربر گرامی، برای استفاده از هوش مصنوعی و دریافت پاسخ، لطفاً ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید.
            </p>
            <div className="space-y-3">
              <button 
                onClick={() => { onOpenAuth(); setShowLoginRequired(false); }}
                className="w-full py-4 bg-amber-500 text-white rounded-2xl font-bold shadow-lg shadow-amber-200 active:scale-95 transition-transform"
              >
                ورود / ثبت‌نام سریع
              </button>
              <button 
                onClick={() => setShowLoginRequired(false)}
                className="w-full py-3 text-slate-400 font-bold"
              >
                فعلاً نه، فقط تماشا می‌کنم
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIP Limit Modal */}
      {showVipLimit && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="text-6xl mb-6">👑</div>
            <h3 className="text-2xl font-black text-slate-800 mb-4">ارتقا به حساب ویژه</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">
              شما از ۵ سوال رایگان خود استفاده کردید. برای پرسیدن سوالات بیشتر و نامحدود، لطفاً حساب خود را به ویژه (VIP) ارتقا دهید.
            </p>
            <div className="space-y-3">
              <a 
                href="https://t.me/chiyaradminai" 
                target="_blank" 
                rel="noreferrer"
                className="block w-full py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-2xl font-bold shadow-lg shadow-amber-200 text-center"
              >
                👑 ارتقا به VIP (تماس با ما)
              </a>
              <button 
                onClick={() => setShowVipLimit(false)}
                className="w-full py-3 text-slate-400 font-bold"
              >
                بعداً ارتقا می‌دهم
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SectionView;
