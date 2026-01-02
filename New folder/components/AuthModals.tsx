
import React, { useState } from 'react';

interface AuthModalProps {
  type: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (username: string, email: string, pass: string, isSignup: boolean) => void;
}

const AuthModals: React.FC<AuthModalProps> = ({ type: initialType, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialType);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup' && password !== confirmPassword) {
      alert("رمز عبور و تکرار آن مطابقت ندارند.");
      return;
    }
    onSuccess(username || email.split('@')[0], email, password, mode === 'signup');
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl relative animate-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute left-6 top-6 text-slate-400 hover:text-slate-600 transition-colors text-xl"
        >
          ✕
        </button>
        
        <h2 className="text-2xl font-black mb-8 text-center text-slate-800">
          {mode === 'login' ? 'خوش آمدید' : 'ساخت حساب کاربری'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2 mr-1">نام و نام خانوادگی</label>
              <input
                required
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3 border border-slate-100 bg-slate-50 rounded-2xl focus:ring-2 focus:ring-amber-400 outline-none transition-all text-sm"
                placeholder="نام شما"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-slate-600 mb-2 mr-1">ایمیل</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-3 border border-slate-100 bg-slate-50 rounded-2xl focus:ring-2 focus:ring-amber-400 outline-none transition-all text-sm"
              placeholder="example@mail.com"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-600 mb-2 mr-1">رمز عبور</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-3 border border-slate-100 bg-slate-50 rounded-2xl focus:ring-2 focus:ring-amber-400 outline-none transition-all text-sm"
              placeholder="••••••••"
            />
          </div>
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2 mr-1">تکرار رمز عبور</label>
              <input
                required
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-5 py-3 border border-slate-100 bg-slate-50 rounded-2xl focus:ring-2 focus:ring-amber-400 outline-none transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
          )}
          
          <button
            type="submit"
            className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-2xl transition-all shadow-lg shadow-amber-100 mt-4 active:scale-95"
          >
            {mode === 'login' ? 'ورود به حساب' : 'تکمیل ثبت‌نام'}
          </button>

          <div className="text-center mt-6">
            <button 
              type="button"
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-sm font-bold text-slate-500 hover:text-amber-600 transition-colors"
            >
              {mode === 'login' ? (
                <>حساب کاربری ندارید؟ <span className="text-amber-500 underline underline-offset-4 decoration-2">ثبت‌نام کنید</span></>
              ) : (
                <>قبلاً ثبت‌نام کرده‌اید؟ <span className="text-amber-500 underline underline-offset-4 decoration-2">وارد شوید</span></>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthModals;
