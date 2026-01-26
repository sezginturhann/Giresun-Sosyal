
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import PostCard from './components/PostCard';
import AIChat from './components/AIChat';
import AuthScreen from './components/AuthScreen';
import UserCard from './components/UserCard';
import { INITIAL_POSTS, MOCK_USERS } from './constants';
import { Post, SearchResult, User } from './types';
import { Sparkles, Image as ImageIcon, Search, ExternalLink, TrendingUp, Users, Upload, X } from 'lucide-react';
import { improveCaption, generatePostImage, exploreTrends } from './services/geminiService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lumina_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);

  const handleLogin = (userData: { name: string; handle: string; email: string }) => {
    const newUser: User = {
      id: `user_${Date.now()}`,
      name: userData.name || 'Giresunlu Hemşerimiz',
      handle: userData.handle || `@user${Date.now().toString().slice(-4)}`,
      avatar: `https://picsum.photos/seed/${userData.email || 'guest'}/200`,
      bio: 'Giresun Sosyal dünyasına hoş geldim! Fındığın başkentinden selamlar! 🌰🌿',
      followers: 0,
      following: 0
    };
    setCurrentUser(newUser);
    localStorage.setItem('lumina_user', JSON.stringify(newUser));
    localStorage.setItem('lumina_auth', 'true');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('lumina_user');
    localStorage.removeItem('lumina_auth');
  };

  const handleLike = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p));
  };

  const handleFollow = (id: string) => {
    if (!currentUser) return;
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const isNowFollowing = !u.isFollowing;
        const updatedCurrentUser = {
          ...currentUser,
          following: isNowFollowing ? currentUser.following + 1 : currentUser.following - 1
        };
        setCurrentUser(updatedCurrentUser);
        localStorage.setItem('lumina_user', JSON.stringify(updatedCurrentUser));
        
        return { 
          ...u, 
          isFollowing: isNowFollowing, 
          followers: isNowFollowing ? u.followers + 1 : u.followers - 1 
        };
      }
      return u;
    }));
  };

  const handleAddPost = (content: string, image: string | null) => {
    if (!currentUser) return;
    const newPost: Post = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userHandle: currentUser.handle,
      userAvatar: currentUser.avatar,
      content,
      image: image || undefined,
      likes: 0,
      comments: [],
      timestamp: new Date()
    };
    setPosts([newPost, ...posts]);
  };

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <Router>
      <Layout currentUser={currentUser} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<FeedPage posts={posts} onLike={handleLike} />} />
          <Route path="/create" element={<CreatePage onAddPost={handleAddPost} />} />
          <Route path="/explore" element={<ExplorePage users={users} onFollow={handleFollow} />} />
          <Route path="/profile" element={<ProfilePage user={currentUser} posts={posts.filter(p => p.userId === currentUser.id)} />} />
          <Route path="/trends" element={<ExplorePage users={users} onFollow={handleFollow} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AIChat />
      </Layout>
    </Router>
  );
};

const FeedPage = ({ posts, onLike }: { posts: Post[], onLike: (id: string) => void }) => {
  return (
    <div className="divide-y divide-slate-100">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <h1 className="text-xl font-bold text-slate-900">Şehir Akışı</h1>
        <TrendingUp className="text-emerald-600" size={24} />
      </div>
      {posts.length === 0 ? (
        <div className="p-12 text-center text-slate-400">Henüz bir paylaşım yok. İlk fındığı sen at!</div>
      ) : (
        posts.map(post => (
          <PostCard key={post.id} post={post} onLike={onLike} />
        ))
      )}
    </div>
  );
};

const CreatePage = ({ onAddPost }: { onAddPost: (c: string, i: string | null) => void }) => {
  const [caption, setCaption] = useState('');
  const [isImproving, setIsImproving] = useState(false);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [displayImg, setDisplayImg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleImprove = async () => {
    if (!caption) return;
    setIsImproving(true);
    const result = await improveCaption(caption);
    setCaption(result);
    setIsImproving(false);
  };

  const handleGenerateImg = async () => {
    if (!caption) return;
    setIsGeneratingImg(true);
    const result = await generatePostImage(caption);
    setDisplayImg(result);
    setIsGeneratingImg(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setDisplayImg(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!caption.trim()) return;
    onAddPost(caption, displayImg);
    navigate('/');
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Yeni Paylaşım</h1>
        <p className="text-slate-500">Giresun'dan bir kare veya bir düşünce bırak...</p>
      </div>

      <div className="space-y-4">
        <textarea 
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Neler oluyor?"
          className="w-full h-40 p-5 bg-slate-50 border border-slate-100 rounded-[2rem] focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none resize-none text-slate-800 transition-all text-lg"
        />

        <div className="flex flex-wrap gap-3">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-5 py-3 rounded-2xl hover:bg-emerald-100 transition-all font-bold text-sm">
            <Upload size={18} />
            <span>Fotoğraf Yükle</span>
          </button>
          <button onClick={handleImprove} disabled={isImproving || !caption} className="flex items-center space-x-2 bg-emerald-100/50 text-emerald-800 px-5 py-3 rounded-2xl hover:bg-emerald-100 transition-all disabled:opacity-50 font-bold text-sm">
            <Sparkles size={18} />
            <span>{isImproving ? 'Düzenleniyor...' : 'AI ile Güzelleştir'}</span>
          </button>
          <button onClick={handleGenerateImg} disabled={isGeneratingImg || !caption} className="flex items-center space-x-2 bg-slate-100 text-slate-700 px-5 py-3 rounded-2xl hover:bg-slate-200 transition-all disabled:opacity-50 font-bold text-sm">
            <ImageIcon size={18} />
            <span>AI Görsel Üret</span>
          </button>
        </div>
      </div>

      {displayImg && (
        <div className="rounded-[2rem] overflow-hidden border-4 border-white shadow-xl relative group">
          <img src={displayImg} className="w-full h-auto" alt="Post preview" />
          <button onClick={() => setDisplayImg(null)} className="absolute top-4 right-4 bg-white/90 p-3 rounded-full text-rose-500 hover:bg-white shadow-lg transition-all transform hover:scale-110">
            <X size={20} />
          </button>
        </div>
      )}

      <button onClick={handleSubmit} disabled={!caption.trim()} className="w-full bg-emerald-600 text-white font-black py-5 rounded-[2rem] hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all active:scale-[0.98] disabled:opacity-50 text-lg">
        Paylaş ve Yay
      </button>
    </div>
  );
};

const ExplorePage = ({ users, onFollow }: { users: User[], onFollow: (id: string) => void }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<{ text: string, sources: SearchResult[] } | null>(null);

  const handleSearch = async () => {
    if (!query) return;
    setIsSearching(true);
    const data = await exploreTrends(query);
    setResult(data);
    setIsSearching(false);
  };

  return (
    <div className="p-6 space-y-8 pb-12">
      <div className="relative">
        <input 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Giresun ve ötesini keşfet..."
          className="w-full pl-14 pr-6 py-5 bg-slate-100 border-none rounded-3xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all outline-none text-lg shadow-inner"
        />
        <Search className="absolute left-5 top-5 text-slate-400" size={24} />
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2 px-2">
          <Users className="text-emerald-600" size={20} />
          <h3 className="font-black text-slate-800 uppercase tracking-wider text-xs">Yeni Hemşerilerle Tanış</h3>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {users.map(user => (
            <UserCard key={user.id} user={user} onFollow={onFollow} />
          ))}
        </div>
      </div>

      {isSearching && (
        <div className="space-y-4 animate-pulse p-6 bg-slate-50 rounded-3xl">
          <div className="h-8 bg-emerald-100 rounded-lg w-1/3"></div>
          <div className="h-4 bg-slate-200 rounded-lg w-full"></div>
          <div className="h-4 bg-slate-200 rounded-lg w-2/3"></div>
        </div>
      )}

      {result && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-emerald-600 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-emerald-200">
            <div className="flex items-center space-x-2 mb-4 text-emerald-100">
              <Sparkles size={20} />
              <span className="font-bold text-sm uppercase tracking-widest">AI Şehir Rehberi</span>
            </div>
            <p className="text-white leading-relaxed text-lg">{result.text}</p>
          </div>

          {result.sources.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900 px-2">Kaynaklar</h3>
              <div className="grid grid-cols-1 gap-2">
                {result.sources.map((source, i) => (
                  <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-5 bg-white border border-slate-100 rounded-2xl hover:border-emerald-300 hover:shadow-lg transition-all group">
                    <span className="text-slate-700 font-bold truncate pr-4">{source.title}</span>
                    <ExternalLink size={18} className="text-slate-300 group-hover:text-emerald-600 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ProfilePage = ({ user, posts }: { user: User, posts: Post[] }) => {
  return (
    <div className="pb-10 animate-in fade-in duration-700">
      <div className="h-56 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 relative">
        <div className="absolute -bottom-16 left-8">
          <img src={user.avatar} className="w-36 h-36 rounded-[2.5rem] border-8 border-white shadow-2xl object-cover transform rotate-3" alt="Profile" />
        </div>
      </div>
      
      <div className="pt-24 px-8 space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{user.name}</h1>
            <p className="text-slate-500 font-medium mt-1">{user.handle}</p>
          </div>
          <button className="px-8 py-3 bg-white border-2 border-slate-100 rounded-2xl font-black text-slate-700 hover:bg-slate-50 hover:border-emerald-200 transition-all shadow-sm active:scale-95">
            Profili Düzenle
          </button>
        </div>

        <p className="text-slate-700 leading-relaxed text-xl max-w-xl">{user.bio}</p>

        <div className="flex space-x-12">
          <div className="flex flex-col">
            <span className="font-black text-slate-900 text-2xl leading-none">{user.followers}</span>
            <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-2">Takipçi</span>
          </div>
          <div className="flex flex-col">
            <span className="font-black text-slate-900 text-2xl leading-none">{user.following}</span>
            <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-2">Takip</span>
          </div>
          <div className="flex flex-col">
            <span className="font-black text-slate-900 text-2xl leading-none">{posts.length}</span>
            <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-2">Paylaşım</span>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-8">
          <h2 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-6">Senin Karelerin</h2>
          {posts.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
              <p className="text-slate-400 font-medium">Henüz bir paylaşım yapmadın.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
               {posts.map(post => (
                 <div key={post.id} className="aspect-square bg-slate-100 rounded-2xl overflow-hidden border-2 border-white shadow-sm hover:shadow-md transition-all cursor-pointer group">
                   {post.image ? (
                     <img src={post.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center p-4 text-xs font-bold text-slate-400 bg-slate-50 text-center">
                        {post.content.substring(0, 40)}...
                     </div>
                   )}
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
