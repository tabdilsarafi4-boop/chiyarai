
import React, { useState, useEffect } from 'react';
import { User, ApiKey, SystemStats, SupportMessage } from '../types';
import { supabase } from '../supabase';

interface AdminPanelProps {
  users: User[];
  onUpdateUsers: (users: User[]) => void;
  apiKeys: ApiKey[];
  onUpdateKeys: (keys: ApiKey[]) => void;
  messages: SupportMessage[];
  onReply: (id: string, reply: string) => void;
  onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  onClose, onReply 
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'stats' | 'api' | 'ads' | 'support'>('stats');
  const [newKey, setNewKey] = useState('');
  const [dbUsers, setDbUsers] = useState<any[]>([]);
  const [dbKeys, setDbKeys] = useState<any[]>([]);
  const [dbMessages, setDbMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    if (activeTab === 'users' || activeTab === 'stats') {
      const { data } = await supabase.from('profiles').select('*');
      if (data) setDbUsers(data);
    }
    if (activeTab === 'api') {
      const { data } = await supabase.from('api_keys').select('*');
      if (data) setDbKeys(data);
    }
    if (activeTab === 'support') {
      const { data } = await supabase.from('support_messages').select('*').order('timestamp', { ascending: false });
      if (data) setDbMessages(data);
    }
    setLoading(false);
  };

  const stats: SystemStats = {
    totalUsers: dbUsers.length,
    vipUsers: dbUsers.filter(u => u.is_vip).length,
    normalUsers: dbUsers.filter(u => !u.is_vip).length
  };

  const toggleVip = async (id: string, current: boolean) => {
    await supabase.from('profiles').update({ is_vip: !current }).eq('id', id);
    fetchData();
  };

  const toggleBlock = async (id: string, current: boolean) => {
    await supabase.from('profiles').update({ is_blocked: !current }).eq('id', id);
    fetchData();
  };

  const addKey = async () => {
    if (!newKey) return;
    await supabase.from('api_keys').insert({ key: newKey, is_active: true });
    setNewKey('');
    fetchData();
  };

  const removeKey = async (id: string) => {
    await supabase.from('api_keys').delete().eq('id', id);
    fetchData();
  };

  const toggleKey = async (id: string, current: boolean) => {
    await supabase.from('api_keys').update({ is_active: !current }).eq('id', id);
    fetchData();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col md:flex-row animate-in fade-in duration-300">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center">🛡️</div>
          <h1 className="text-xl font-black">پنل مدیریت</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { id: 'stats', label: 'آمار سیستم', icon: '📊' },
            { id: 'users', label: 'کاربران', icon: '👥' },
            { id: 'api', label: 'کلیدهای API', icon: '🔑' },
            { id: 'support', label: 'پشتیبانی', icon: '💬' },
            { id: 'ads', label: 'تبلیغات', icon: '📢' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-bold ${activeTab === tab.id ? 'bg-amber-500 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        <button onClick={onClose} className="mt-auto px-4 py-3 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl font-bold transition-all">
          خروج از پنل
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 md:p-10 overflow-y-auto">
        {loading && <div className="text-center py-10 font-bold text-slate-400">در حال دریافت اطلاعات...</div>}
        
        {!loading && activeTab === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
              <div className="text-4xl mb-2">👥</div>
              <div className="text-slate-500 font-bold">کل کاربران</div>
              <div className="text-4xl font-black text-slate-800">{stats.totalUsers}</div>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
              <div className="text-4xl mb-2">👑</div>
              <div className="text-slate-500 font-bold">کاربران VIP</div>
              <div className="text-4xl font-black text-amber-500">{stats.vipUsers}</div>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
              <div className="text-4xl mb-2">👤</div>
              <div className="text-slate-500 font-bold">کاربران عادی</div>
              <div className="text-4xl font-black text-slate-800">{stats.normalUsers}</div>
            </div>
          </div>
        )}

        {!loading && activeTab === 'users' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-x-auto">
            <table className="w-full text-right min-w-[600px]">
              <thead className="bg-slate-50 text-slate-500 border-b">
                <tr>
                  <th className="p-4">نام کاربری</th>
                  <th className="p-4">ایمیل</th>
                  <th className="p-4">وضعیت</th>
                  <th className="p-4">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {dbUsers.map(u => (
                  <tr key={u.id}>
                    <td className="p-4 font-bold flex items-center gap-2">
                      {u.is_vip && <span title="VIP">👑</span>}
                      {u.username}
                    </td>
                    <td className="p-4">{u.email}</td>
                    <td className="p-4">
                      {u.is_blocked ? <span className="text-red-500 font-bold">مسدود</span> : <span className="text-green-500 font-bold">فعال</span>}
                    </td>
                    <td className="p-4 space-x-2 space-x-reverse">
                      <button onClick={() => toggleVip(u.id, u.is_vip)} className="px-3 py-1 bg-amber-100 text-amber-600 rounded-lg text-sm font-bold">
                        {u.is_vip ? 'حذف VIP' : 'تبدیل به VIP'}
                      </button>
                      <button onClick={() => toggleBlock(u.id, u.is_blocked)} className={`px-3 py-1 rounded-lg text-sm font-bold ${u.is_blocked ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {u.is_blocked ? 'رفع مسدودیت' : 'مسدود کردن'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && activeTab === 'api' && (
          <div className="space-y-6">
            <div className="flex gap-4">
              <input 
                type="text" 
                value={newKey} 
                onChange={e => setNewKey(e.target.value)}
                placeholder="کلید API جدید را وارد کنید..." 
                className="flex-1 px-4 py-3 border rounded-xl outline-none focus:border-amber-500"
              />
              <button onClick={addKey} className="px-8 py-3 bg-amber-500 text-white rounded-xl font-bold">افزودن</button>
            </div>
            <div className="grid gap-4">
              {dbKeys.map(k => (
                <div key={k.id} className="bg-white p-4 rounded-2xl flex items-center justify-between border">
                  <div className="font-mono text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px] md:max-w-none">
                    {k.key.substring(0, 10)}...{k.key.substring(k.key.length - 4)}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={k.is_active ? 'text-green-500' : 'text-slate-400'}>{k.is_active ? 'فعال' : 'غیرفعال'}</span>
                    <button onClick={() => toggleKey(k.id, k.is_active)} className="p-2 text-slate-400 hover:text-amber-500">🔄</button>
                    <button onClick={() => removeKey(k.id)} className="p-2 text-red-400">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={fetchData}
              className="w-full py-4 bg-slate-800 text-white rounded-xl font-bold mt-4"
            >
              تست و بروزرسانی کلیدها
            </button>
          </div>
        )}

        {!loading && activeTab === 'support' && (
          <div className="space-y-4">
            {dbMessages.map(m => (
              <div key={m.id} className="bg-white p-6 rounded-3xl border">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-slate-800">{m.username}</span>
                  <span className="text-xs text-slate-400">{new Date(m.timestamp).toLocaleString('fa-IR')}</span>
                </div>
                <p className="text-slate-600 mb-4">{m.text}</p>
                {m.reply ? (
                  <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 text-amber-800">
                    <span className="font-bold">پاسخ مدیر:</span> {m.reply}
                  </div>
                ) : (
                   <div className="flex gap-2">
                     <input type="text" placeholder="پاسخ..." className="flex-1 px-3 py-2 border rounded-lg" id={`reply-${m.id}`} />
                     <button 
                       onClick={() => {
                         const val = (document.getElementById(`reply-${m.id}`) as HTMLInputElement).value;
                         if (val) onReply(m.id, val);
                       }}
                       className="px-4 py-2 bg-slate-800 text-white rounded-lg"
                     >
                       ارسال پاسخ
                     </button>
                   </div>
                )}
              </div>
            ))}
            {dbMessages.length === 0 && <div className="text-center text-slate-400">پیامی یافت نشد.</div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
