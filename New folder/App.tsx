
import React, { useState, useEffect, useCallback, useRef } from 'react';
import LoadingScreen from './components/LoadingScreen';
import AuthModals from './components/AuthModals';
import SectionView from './components/SectionView';
import AdminPanel from './components/AdminPanel';
import Toast from './components/Toast';
import ProfilePanel from './components/ProfilePanel';
import { CATEGORIES } from './constants';
import { CategoryInfo, User, ApiKey, SupportMessage, Toast as ToastType } from './types';
import { supabase } from './supabase';

const ADMIN_EMAIL = 'tabdilsarafi4@gmail.com';

const App: React.FC = () => {
  const [initialLoading, setInitialLoading] = useState(true);
  const [transitionLoading, setTransitionLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [welcomeModal, setWelcomeModal] = useState(false);
  const [profilePanelOpen, setProfilePanelOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryInfo | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [showVpnNotice, setShowVpnNotice] = useState(false);
  
  const [guestUsage, setGuestUsage] = useState<number>(() => {
    return parseInt(localStorage.getItem('chi_yar_guest_usage') || '0');
  });

  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [unreadSupport, setUnreadSupport] = useState(false);
  const [supportText, setSupportText] = useState('');
  const [toasts, setToasts] = useState<ToastType[]>([]);

  const supportEndRef = useRef<HTMLDivElement>(null);

  const addToast = useCallback((message: string, type: ToastType['type']) => {
    const id = Math.random().toString();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('support_messages')
        .select('*')
        .order('timestamp', { ascending: true });
      
      if (error) return;
      if (data) {
        const mapped: SupportMessage[] = data.map(m => ({
          id: m.id,
          userId: m.user_id, 
          username: m.username,
          text: m.text,
          reply: m.reply,
          timestamp: m.timestamp
        }));
        setSupportMessages(mapped);

        // Check for admin notification (if any message has no reply)
        if (user?.role === 'admin') {
          const hasUnreplied = data.some(m => !m.reply);
          if (hasUnreplied && !isSupportOpen) setUnreadSupport(true);
        }
      }
    } catch (err) {}
  };

  const fetchAndSetUser = async (id: string, email: string) => {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      const { data: newProfile } = await supabase.from('profiles').insert({
        id,
        username: email.split('@')[0],
        email,
        usage_count: 0
      }).select().single();
      
      if (newProfile) {
        setUser({
          id: newProfile.id,
          username: newProfile.username,
          email: email,
          role: email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'user',
          isVip: false,
          isBlocked: false,
          usageCount: 0
        });
      }
      return;
    }

    if (profile) {
      if (profile.is_blocked) {
        await supabase.auth.signOut();
        addToast("حساب شما مسدود شده است.", "error");
        return;
      }

      setUser({
        id: profile.id,
        username: profile.username || email.split('@')[0],
        email: email,
        role: email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'user',
        isVip: profile.is_vip || false,
        isBlocked: profile.is_blocked || false,
        usageCount: profile.usage_count || 0
      });
    }
  };

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchAndSetUser(session.user.id, session.user.email!);
      }
      
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await fetchAndSetUser(session.user.id, session.user.email!);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      });

      // Real-time Support Updates
      const channel = supabase
        .channel('support-realtime')
        .on('postgres_changes', { event: '*', table: 'support_messages' }, (payload) => {
          fetchMessages();
          
          if (payload.eventType === 'UPDATE') {
            const updatedMsg = payload.new;
            // User Notification: Admin replied to my message
            if (updatedMsg.user_id === user?.id && updatedMsg.reply && !isSupportOpen) {
              setUnreadSupport(true);
            }
          }
          if (payload.eventType === 'INSERT') {
            const newMsg = payload.new;
            // Admin Notification: User sent a new message
            if (user?.role === 'admin' && !isSupportOpen) {
              setUnreadSupport(true);
            }
          }
        })
        .subscribe();

      setTimeout(() => {
        setInitialLoading(false);
        setTimeout(() => {
          setShowVpnNotice(true);
          setTimeout(() => setShowVpnNotice(false), 6000);
        }, 1200);
      }, 1500);

      return () => {
        subscription.unsubscribe();
        supabase.removeChannel(channel);
      };
    };
    init();
  }, [user?.id, isSupportOpen]);

  useEffect(() => {
    fetchMessages();
    if (isSupportOpen) {
      setUnreadSupport(false);
      // Auto scroll to bottom
      setTimeout(() => {
        supportEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [isSupportOpen, supportMessages.length]);

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSelectedCategory(null);
      addToast("با موفقیت خارج شدید", "info");
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      setTimeout(() => setLogoutLoading(false), 1000);
    }
  };

  const handleCategorySelect = (cat: CategoryInfo) => {
    setTransitionLoading(true);
    setTimeout(() => {
      setSelectedCategory(cat);
      setTransitionLoading(false);
    }, 600);
  };

  const incrementUsage = async () => {
    if (user) {
      const newCount = (user.usageCount || 0) + 1;
      const { error } = await supabase
        .from('profiles')
        .update({ usage_count: newCount })
        .eq('id', user.id);
      
      if (!error) {
        setUser(prev => prev ? { ...prev, usageCount: newCount } : null);
      }
    } else {
      setGuestUsage(prev => {
        const n = prev + 1;
        localStorage.setItem('chi_yar_guest_usage', n.toString());
        return n;
      });
    }
  };

  const handleAuthSuccess = async (username: string, email: string, pass: string, isSignup: boolean) => {
    setTransitionLoading(true);
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({ email, password: pass });
        if (error) throw error;
        if (data.user) {
          await supabase.from('profiles').insert({
            id: data.user.id,
            username: username,
            email: email,
            usage_count: 0
          });
          setAuthModal(null);
          setWelcomeModal(true);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
        setAuthModal(null);
        addToast("خوش آمدید", "success");
      }
    } catch (err: any) {
      const msg = err.message === "Invalid login credentials" ? "ایمیل یا رمز عبور اشتباه است." : "خطایی رخ داد: " + err.message;
      addToast(msg, "error");
    } finally {
      setTimeout(() => setTransitionLoading(false), 1200);
    }
  };

  const sendSupportMessage = async () => {
    if (!user) {
      setAuthModal('login');
      return;
    }
    if (!supportText.trim()) return;

    try {
      const { error } = await supabase.from('support_messages').insert({
        user_id: user.id,
        username: user.username,
        text: supportText,
        timestamp: Date.now()
      });

      if (error) throw error;
      setSupportText('');
      addToast("پیام ارسال شد", "success");
    } catch (err: any) {
      addToast("خطا در ارسال پیام", "error");
    }
  };

  if (initialLoading) return <LoadingScreen message="چی یار در حال آماده شدن..." />;
  if (logoutLoading) return <LoadingScreen message="در حال خروج از حساب..." />;

  return (
    <div className="min-h-screen flex flex-col font-sans select-none bg-slate-50 animate-in fade-in duration-700">
      {transitionLoading && <LoadingScreen message="در حال پردازش..." />}
      
      <div className={`fixed top-0 left-0 right-0 z-[120] transition-all duration-700 ease-out transform ${showVpnNotice ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 text-center shadow-2xl flex items-center justify-center gap-3 border-b border-white/10">
          <span className="text-2xl animate-pulse">🌐</span>
          <span className="font-bold text-sm md:text-base">کاربر گرامی، برای استفاده بهتر و پاسخگویی سریع‌تر، حتماً VPN خود را روشن کنید.</span>
        </div>
      </div>
      
      <div className="fixed top-4 right-4 z-[100] flex flex-col items-end gap-2">
        {toasts.map(t => <Toast key={t.id} toast={t} onClose={removeToast} />)}
      </div>

      <header className="h-16 bg-white/80 backdrop-blur shadow-sm sticky top-2 z-40 mx-2 md:mx-6 mt-2 rounded-2xl border border-slate-100 px-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setSelectedCategory(null)}>
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-200">
            <span className="text-2xl text-white">🧐</span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-slate-800">چی یار</h1>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <button 
                  onClick={() => setIsAdminPanelOpen(true)}
                  className="bg-slate-800 text-white px-4 py-2 rounded-xl font-bold text-xs md:text-sm hover:bg-slate-700 transition-colors shadow-lg"
                >
                  پنل مدیریت 🛠️
                </button>
              )}
              
              <div onClick={() => setProfilePanelOpen(true)} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center cursor-pointer border hover:bg-slate-200 transition-colors">
                {user.role === 'admin' ? '🛡️' : '🌸'}
              </div>
              <button onClick={handleLogout} className="text-red-500 font-bold text-sm px-3 py-2 hover:bg-red-50 rounded-lg">خروج</button>
            </div>
          ) : (
            <button onClick={() => setAuthModal('login')} className="bg-amber-500 text-white px-5 py-2 rounded-xl font-bold shadow-md hover:bg-amber-600 transition-all">ورود / ثبت نام</button>
          )}
        </div>
      </header>

      <main className="flex-1">
        {selectedCategory ? (
          <SectionView 
            category={selectedCategory} 
            user={user} 
            guestUsage={guestUsage}
            onUsageIncrement={incrementUsage}
            onOpenAuth={() => setAuthModal('login')}
            onBack={() => setSelectedCategory(null)} 
            setLoading={setTransitionLoading} 
          />
        ) : (
          <div className="max-w-7xl mx-auto p-6 md:p-12">
            <div className="text-center mb-16 animate-in slide-in-from-top-4 duration-1000">
              <h2 className="text-4xl md:text-6xl font-black text-slate-800 mb-6">
                هر سوالی داری، <span className="text-amber-500">چی یار</span> اینجاست!
              </h2>
              <p className="text-xl text-slate-500">هوش مصنوعی فارسی که همیشه جوابشو تو جیبش داره</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {CATEGORIES.map((cat, idx) => (
                <div 
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat)}
                  className={`group relative overflow-hidden rounded-[2.5rem] p-8 cursor-pointer transition-all hover:scale-105 hover:shadow-2xl bg-gradient-to-br ${cat.gradient} h-64 flex flex-col justify-between animate-in fade-in slide-in-from-bottom-4 duration-500`}
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <span className="text-6xl group-hover:rotate-12 transition-transform duration-500">{cat.icon}</span>
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 mb-2">{cat.title}</h3>
                    <p className="text-slate-600 font-medium">{cat.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {isAdminPanelOpen && (
        <AdminPanel 
          users={[]} 
          onUpdateUsers={() => {}} 
          apiKeys={[]} 
          onUpdateKeys={() => {}} 
          messages={supportMessages} 
          onReply={async (id, reply) => {
            await supabase.from('support_messages').update({ reply }).eq('id', id);
            addToast("پاسخ ارسال شد", "success");
          }} 
          onClose={() => setIsAdminPanelOpen(false)} 
        />
      )}

      {/* Support Chat Circle and Red Dot */}
      <div className="fixed bottom-6 left-6 z-40">
        {isSupportOpen ? (
          <div className="bg-white w-72 md:w-80 h-[450px] shadow-2xl rounded-3xl flex flex-col border border-slate-100 animate-in zoom-in duration-300">
            <div className="bg-emerald-500 p-4 rounded-t-3xl flex items-center justify-between text-white">
              <span className="font-bold">پشتیبانی آنلاین</span>
              <button onClick={() => setIsSupportOpen(false)}>✕</button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {supportMessages
                .filter(m => user?.role === 'admin' || m.userId === user?.id)
                .map(m => (
                <div key={m.id} className="space-y-1">
                  <div className={`p-3 rounded-2xl text-sm ${m.userId === user?.id ? 'bg-slate-100 rounded-tr-none ml-6 shadow-sm' : 'bg-blue-50 rounded-tl-none mr-6 shadow-sm'}`}>
                    <div className="text-[10px] text-slate-400 mb-1">{m.userId === user?.id ? (user?.role === 'admin' ? m.username : 'شما') : 'مدیر'}</div>
                    {m.text}
                  </div>
                  {m.reply && (
                    <div className="bg-amber-50 p-3 rounded-2xl text-xs mr-8 border border-amber-100 text-amber-800 shadow-inner">
                      <b>پاسخ مدیر:</b> {m.reply}
                    </div>
                  )}
                </div>
              ))}
              <div ref={supportEndRef} />
              {!user && <p className="text-center text-slate-400 mt-20">لطفاً ابتدا وارد شوید</p>}
              {user && supportMessages.filter(m => user?.role === 'admin' || m.userId === user?.id).length === 0 && (
                <p className="text-center text-slate-400 mt-20 text-sm">پیامی ندارید. سوالی دارید بپرسید!</p>
              )}
            </div>
            {user && (
              <div className="p-3 border-t flex gap-2">
                <input 
                  type="text" 
                  value={supportText} 
                  onChange={e => setSupportText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendSupportMessage()}
                  placeholder="سوال شما..." 
                  className="flex-1 bg-slate-100 rounded-xl px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500" 
                />
                <button onClick={sendSupportMessage} className="w-10 h-10 bg-emerald-500 text-white rounded-xl shadow-md active:scale-90 transition-transform">↩</button>
              </div>
            )}
          </div>
        ) : (
          <button 
            onClick={() => setIsSupportOpen(true)} 
            className="w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-all text-2xl relative"
          >
            👨‍💻
            {unreadSupport && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-white rounded-full animate-bounce flex items-center justify-center text-[10px] text-white">!</span>
            )}
          </button>
        )}
      </div>

      {profilePanelOpen && user && <ProfilePanel user={user} onClose={() => setProfilePanelOpen(false)} />}
      {authModal && (
        <AuthModals 
          type={authModal} 
          onClose={() => setAuthModal(null)} 
          onSuccess={(u, e, p, isSignup) => handleAuthSuccess(u, e, p, isSignup)} 
        />
      )}
      
      {welcomeModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-10 text-center max-w-sm animate-in zoom-in">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">✓</div>
            <h3 className="text-2xl font-black mb-2">خوش اومدی!</h3>
            <p className="text-slate-500 mb-6">ثبت‌نامت با موفقیت انجام شد. حالا می‌تونی سوالاتت رو از چی یار بپرسی.</p>
            <button onClick={() => setWelcomeModal(false)} className="w-full py-3 bg-amber-500 text-white rounded-xl font-bold active:scale-95 transition-transform">بسیار عالی</button>
          </div>
        </div>
      )}

      {!selectedCategory && (
        <footer className="py-8 text-center text-slate-400 text-sm">
          تمامی حقوق برای چی یار محفوظ است © {new Date().getFullYear()}
        </footer>
      )}
    </div>
  );
};

export default App;
