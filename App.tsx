
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import PostCard from './components/PostCard';
import AIChat from './components/AIChat';
import AuthScreen from './components/AuthScreen';
import UserCard from './components/UserCard';
import EditProfileModal from './components/EditProfileModal';
import { INITIAL_POSTS, MOCK_USERS } from './constants';
import { Post, SearchResult, User, Notification } from './types';
// Fixed missing Globe import from lucide-react
import { Sparkles, Image as ImageIcon, Search, ExternalLink, TrendingUp, Users, Upload, X, SearchSlash, Settings, Camera, Bell, Heart, MessageCircle, UserPlus, Play, Wand2, Maximize, FileVideo, Cpu, Zap, Globe } from 'lucide-react';
import { improveCaption, generateProImage, exploreTrends, generateVeoVideo, editImageWithAI, analyzeMedia } from './services/geminiService';

const App: React.FC = () => {
  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('giresun_users');
    return saved ? JSON.parse(saved) : MOCK_USERS.map(u => ({ ...u, email: `${u.handle.replace('@', '')}@giresun.social` }));
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lumina_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('giresun_notifications');
    return saved ? JSON.parse(saved).map((n: any) => ({ ...n, timestamp: new Date(n.timestamp) })) : [];
  });

  useEffect(() => {
    localStorage.setItem('giresun_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    localStorage.setItem('giresun_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (notif: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
    setNotifications(prev => [{ ...notif, id: `notif_${Date.now()}`, timestamp: new Date(), isRead: false }, ...prev]);
  };

  const markAllAsRead = () => setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleAuth = (userData: { name: string; handle: string; email: string }, isRegister: boolean): string | null => {
    if (isRegister) return 'verification_sent';
    let user = registeredUsers.find(u => (u as any).email === userData.email);
    if (!user && userData.name) {
      user = { id: `u_${Date.now()}`, ...userData, avatar: `https://picsum.photos/seed/${userData.email}/200`, followers: 0, following: 0 } as any;
      setRegisteredUsers(p => [...p, user!]);
    }
    if (user) { setCurrentUser(user); localStorage.setItem('lumina_user', JSON.stringify(user)); return 'success'; }
    return 'user_not_found';
  };

  const handleUpdateUser = (updatedData: Partial<User>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updatedData };
    setCurrentUser(updatedUser);
    localStorage.setItem('lumina_user', JSON.stringify(updatedUser));
  };

  if (!currentUser) return <AuthScreen onLogin={handleAuth} />;

  return (
    <Router>
      <Layout currentUser={currentUser} unreadCount={unreadCount} onLogout={() => setCurrentUser(null)}>
        <Routes>
          <Route path="/" element={<FeedPage posts={posts} onLike={id => setPosts(ps => ps.map(p => p.id === id ? {...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes-1 : p.likes+1} : p))} />} />
          <Route path="/create" element={<CreatePage onAddPost={(c, i) => setPosts([{id: Date.now().toString(), userId: currentUser.id, userName: currentUser.name, userHandle: currentUser.handle, userAvatar: currentUser.avatar, content: c, image: i || undefined, likes: 0, comments: [], timestamp: new Date()}, ...posts])} />} />
          <Route path="/explore" element={<ExplorePage allUsers={registeredUsers} onFollow={() => {}} />} />
          <Route path="/notifications" element={<NotificationsPage notifications={notifications} onMarkRead={markAllAsRead} />} />
          <Route path="/profile" element={<ProfilePage user={currentUser} posts={posts.filter(p => p.userId === currentUser.id)} onUpdateUser={handleUpdateUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AIChat />
      </Layout>
    </Router>
  );
};

// --- Page Components ---

const CreatePage = ({ onAddPost }: { onAddPost: (c: string, i: string | null) => void }) => {
  const [caption, setCaption] = useState('');
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [displayImg, setDisplayImg] = useState<string | null>(null);
  const [displayVid, setDisplayVid] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3'>('1:1');
  const [imgSize, setImgSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [editPrompt, setEditPrompt] = useState('');
  const navigate = useNavigate();

  const handleProGen = async () => {
    if (!(await (window as any).aistudio.hasSelectedApiKey())) {
      await (window as any).aistudio.openSelectKey();
    }
    setIsGenerating('image');
    const result = await generateProImage(caption, aspectRatio, imgSize);
    if (result) setDisplayImg(result);
    setIsGenerating(null);
  };

  const handleVeoGen = async () => {
    if (!(await (window as any).aistudio.hasSelectedApiKey())) {
      await (window as any).aistudio.openSelectKey();
    }
    setIsGenerating('video');
    const result = await generateVeoVideo(caption, displayImg || undefined, aspectRatio === '9:16' ? '9:16' : '16:9');
    if (result) setDisplayVid(result);
    setIsGenerating(null);
  };

  const handleEdit = async () => {
    if (!displayImg || !editPrompt) return;
    setIsGenerating('editing');
    const result = await editImageWithAI(displayImg, editPrompt);
    if (result) setDisplayImg(result);
    setIsGenerating(null);
  };

  const handleImprove = async () => {
    if (!caption.trim()) return;
    setIsGenerating('improving');
    const improved = await improveCaption(caption);
    setCaption(improved);
    setIsGenerating(null);
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">AI Medya Stüdyosu</h1>
        <Sparkles className="text-emerald-600" />
      </div>

      <div className="space-y-4">
        <div className="relative">
          <textarea 
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Neler oluyor hemşerim? (AI için detaylı anlatım yapabilirsin)"
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none resize-none transition-all"
          />
          {isGenerating === 'improving' && (
             <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] rounded-2xl flex items-center justify-center space-x-2 animate-pulse">
                <Zap className="text-emerald-600 animate-bounce" size={20} />
                <span className="font-bold text-emerald-800">Cümleyi fındık tadında süslüyorum...</span>
             </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleImprove} 
            disabled={!!isGenerating || !caption.trim()}
            className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl font-bold text-xs hover:bg-emerald-100 transition-all disabled:opacity-50"
          >
            <Zap size={14} />
            <span>Giresun Ağzıyla Süsle</span>
          </button>
          <select value={aspectRatio} onChange={(e: any) => setAspectRatio(e.target.value)} className="bg-slate-100 px-3 py-2 rounded-xl text-xs font-bold outline-none border-none">
            <option value="1:1">1:1 Kare</option>
            <option value="16:9">16:9 Sinematik</option>
            <option value="9:16">9:16 Hikaye</option>
            <option value="4:3">4:3 Klasik</option>
          </select>
          <select value={imgSize} onChange={(e: any) => setImgSize(e.target.value)} className="bg-slate-100 px-3 py-2 rounded-xl text-xs font-bold outline-none border-none">
            <option value="1K">1K Standart</option>
            <option value="2K">2K Yüksek</option>
            <option value="4K">4K Ultra HD</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={handleProGen} disabled={!!isGenerating || !caption} className="flex items-center justify-center space-x-2 bg-emerald-600 text-white p-4 rounded-2xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all active:scale-95 shadow-lg shadow-emerald-100">
            {isGenerating === 'image' ? <Cpu className="animate-spin" /> : <ImageIcon size={20} />}
            <span>{isGenerating === 'image' ? 'Çiziliyor...' : 'Görsel Üret'}</span>
          </button>
          <button onClick={handleVeoGen} disabled={!!isGenerating || !caption} className="flex items-center justify-center space-x-2 bg-slate-800 text-white p-4 rounded-2xl font-bold hover:bg-black disabled:opacity-50 transition-all active:scale-95 shadow-lg shadow-slate-200">
            {isGenerating === 'video' ? <FileVideo className="animate-spin" /> : <Play size={20} />}
            <span>{isGenerating === 'video' ? 'Canlanıyor...' : 'Video Üret'}</span>
          </button>
        </div>
      </div>

      {(displayImg || displayVid) && (
        <div className="space-y-4">
          <div className="rounded-3xl overflow-hidden border-4 border-white shadow-2xl relative bg-slate-100">
            {displayVid ? (
              <video src={displayVid} controls autoPlay loop className="w-full" />
            ) : (
              <img src={displayImg!} className="w-full" alt="Generated" />
            )}
            <button onClick={() => {setDisplayImg(null); setDisplayVid(null);}} className="absolute top-4 right-4 bg-white/80 p-2 rounded-full text-rose-500 hover:bg-white transition-all transform hover:scale-110"><X size={20}/></button>
          </div>

          {displayImg && !displayVid && (
            <div className="p-4 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-emerald-600 mb-2">
                <Wand2 size={16} />
                <span className="text-xs font-black uppercase tracking-widest">Görsel Laboratuvarı</span>
              </div>
              <div className="flex space-x-2">
                <input 
                  value={editPrompt} 
                  onChange={e => setEditPrompt(e.target.value)}
                  placeholder="Örn: Fındık bahçesi ekle, havayı güneşli yap..."
                  className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 text-sm outline-none focus:ring-1 focus:ring-emerald-300"
                />
                <button onClick={handleEdit} disabled={isGenerating === 'editing' || !editPrompt.trim()} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-xl font-bold text-xs hover:bg-emerald-200 disabled:opacity-50">
                  {isGenerating === 'editing' ? '...' : 'Düzenle'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <button onClick={() => { onAddPost(caption, displayImg); navigate('/'); }} disabled={!caption.trim() || !!isGenerating} className="w-full bg-emerald-600 text-white font-black py-5 rounded-[2.5rem] shadow-xl hover:bg-emerald-700 active:scale-95 transition-all text-lg disabled:opacity-50 shadow-emerald-200">
        Şimdi Paylaş
      </button>
    </div>
  );
};

const NotificationsPage = ({ notifications, onMarkRead }: { notifications: Notification[], onMarkRead: () => void }) => {
  useEffect(() => { onMarkRead(); }, []);
  return (
    <div className="divide-y divide-slate-100">
      <div className="p-6 border-b border-slate-100 bg-white sticky top-0 z-10 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Bildirimler</h1>
        <Bell className="text-emerald-600" />
      </div>
      {notifications.length === 0 ? <div className="p-20 text-center text-slate-400">Bildirim yok ula!</div> : notifications.map(n => (
        <div key={n.id} className={`p-6 flex items-start space-x-4 hover:bg-slate-50 transition-colors ${!n.isRead ? 'bg-emerald-50/20' : 'bg-white'}`}>
          <img src={n.userAvatar} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
          <div className="flex-1">
            <p className="text-sm"><span className="font-bold text-slate-900">{n.userName}</span> {n.text}</p>
            <p className="text-xs text-slate-400 mt-1">{n.timestamp.toLocaleTimeString()}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const FeedPage = ({ posts, onLike }: { posts: Post[], onLike: (id: string) => void }) => (
  <div className="divide-y divide-slate-100">
    <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
      <h1 className="text-xl font-bold text-slate-900">Şehir Akışı</h1>
      <TrendingUp className="text-emerald-600" />
    </div>
    {posts.length === 0 ? (
      <div className="p-20 text-center text-slate-400">Akış henüz boş, fındık fırlatılmamış ula!</div>
    ) : posts.map(post => <PostCard key={post.id} post={post} onLike={onLike} />)}
  </div>
);

const ExplorePage = ({ allUsers, onFollow }: { allUsers: User[], onFollow: (id: string) => void }) => {
  const [q, setQ] = useState('');
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [searchResult, setSearchResult] = useState<{text: string, sources: SearchResult[]} | null>(null);

  const handleAISearch = async () => {
    if (!q.trim()) return;
    setIsSearchingAI(true);
    const res = await exploreTrends(q);
    setSearchResult(res);
    setIsSearchingAI(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="relative">
        <input 
          value={q} 
          onChange={e => setQ(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && handleAISearch()}
          placeholder="İsim ara veya trendleri sorgula (Enter)..." 
          className="w-full pl-12 pr-4 py-4 bg-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" 
        />
        <Search className="absolute left-4 top-4 text-slate-400" />
      </div>

      {isSearchingAI && (
        <div className="p-6 bg-emerald-50 rounded-3xl animate-pulse flex items-center space-x-3">
          <Sparkles className="text-emerald-500 animate-spin" size={24} />
          <span className="font-bold text-emerald-800">Şehir rehberini tarıyorum hemşerim...</span>
        </div>
      )}

      {searchResult && (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-2 text-emerald-600">
             <Globe size={18} />
             <span className="font-black text-xs uppercase tracking-widest">Giresun Haberleri</span>
          </div>
          <p className="text-slate-700 leading-relaxed">{searchResult.text}</p>
          {searchResult.sources.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {searchResult.sources.map((s, i) => (
                <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="text-[10px] bg-slate-50 text-slate-500 px-3 py-1 rounded-full border border-slate-100 hover:text-emerald-600">{s.title}</a>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3">{allUsers.map(u => <UserCard key={u.id} user={u} onFollow={onFollow} />)}</div>
    </div>
  );
};

const ProfilePage = ({ user, posts, onUpdateUser }: { user: User, posts: Post[], onUpdateUser: (data: Partial<User>) => void }) => {
  const [isEditOpen, setIsEditOpen] = useState(false);
  return (
    <div className="pb-10">
      <div onClick={() => setIsEditOpen(true)} className="h-64 relative bg-slate-200 overflow-hidden group cursor-pointer">
        {user.coverPhoto ? <img src={user.coverPhoto} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700" /> : <div className="w-full h-full bg-emerald-600" />}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
           <Camera size={32} />
        </div>
        <div className="absolute -bottom-16 left-8"><img src={user.avatar} className="w-36 h-36 rounded-[2.5rem] border-8 border-white shadow-2xl object-cover hover:rotate-2 transition-transform" /></div>
      </div>
      <div className="pt-24 px-8 space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{user.name}</h1>
            <p className="text-slate-500 font-medium">{user.handle}</p>
          </div>
          <button onClick={() => setIsEditOpen(true)} className="px-6 py-2 bg-white border border-slate-200 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all">Düzenle</button>
        </div>
        <p className="text-slate-700 text-lg leading-relaxed">{user.bio}</p>
        <div className="flex space-x-8">
          <div className="flex flex-col"><span className="font-black text-xl text-slate-900">{user.followers}</span><span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Takipçi</span></div>
          <div className="flex flex-col"><span className="font-black text-xl text-slate-900">{user.following}</span><span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Takip</span></div>
          <div className="flex flex-col"><span className="font-black text-xl text-slate-900">{posts.length}</span><span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Fındık</span></div>
        </div>
      </div>
      <EditProfileModal user={user} isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} onSave={onUpdateUser} />
    </div>
  );
};

export default App;
