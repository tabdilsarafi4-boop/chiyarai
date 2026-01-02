
import React, { useState } from 'react';
import { User } from '../types';

interface ProfilePanelProps {
  user: User;
  onClose: () => void;
}

const ProfilePanel: React.FC<ProfilePanelProps> = ({ user, onClose }) => {
  const [showVipModal, setShowVipModal] = useState(false);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl relative animate-in zoom-in duration-300">
        <button onClick={onClose} className="absolute left-6 top-6 text-slate-400 hover:text-slate-600">✕</button>
        
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-slate-100 rounded-full mx-auto flex items-center justify-center text-5xl mb-4 relative border-4 border-white shadow-lg">
            {user.role === 'admin' ? '🛡️' : '🌸'}
            {user.isVip && <span className="absolute -top-1 -right-1 text-2xl">👑</span>}
          </div>
          <h2 className="text-2xl font-black text-slate-800">{user.username}</h2>
          <p className="text-slate-500">{user.email}</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
            <span className="text-slate-500 font-bold">وضعیت حساب:</span>
            <span className={`font-black ${user.isVip ? 'text-amber-500' : 'text-slate-700'}`}>
              {user.isVip ? 'عضو طلایی (VIP)' : 'کاربر عادی'}
            </span>
          </div>

          {!user.isVip && (
            <button 
              onClick={() => setShowVipModal(true)}
              className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black rounded-2xl shadow-lg shadow-amber-200 hover:scale-[1.02] transition-transform"
            >
              👑 ارتقا به VIP
            </button>
          )}
        </div>

        {showVipModal && (
          <div className="absolute inset-0 bg-white rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center z-10 animate-in fade-in duration-300">
            <div className="text-5xl mb-4">⭐</div>
            <h3 className="text-xl font-black text-slate-800 mb-2">درخواست حساب ویژه</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">
              برای ارتقا به حساب VIP، لطفاً با پشتیبانی ما در تلگرام در ارتباط باشید.
            </p>
            <div className="w-full space-y-3">
              <a 
                href="https://t.me/chiyaradminai" 
                target="_blank" 
                rel="noreferrer"
                className="block w-full py-3 bg-blue-500 text-white rounded-xl font-bold shadow-md"
              >
                پیام به تلگرام (@chiyaradminai)
              </a>
              <button 
                onClick={() => setShowVipModal(false)}
                className="w-full py-3 border-2 border-slate-100 text-slate-400 rounded-xl font-bold"
              >
                بعداً
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePanel;
