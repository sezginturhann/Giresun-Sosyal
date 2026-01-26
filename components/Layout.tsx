
import React from 'react';
import { Home, Search, PlusSquare, User, TrendingUp, LogOut, Bell } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { User as UserType } from '../types';

const GiresunLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <div className={`relative ${className} flex items-center justify-center`}>
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
      <circle cx="50" cy="50" r="48" fill="#059669" />
      <path d="M70 50C70 61.0457 61.0457 70 50 70C38.9543 70 30 61.0457 30 50C30 38.9543 38.9543 30 50 30C55.5 30 60.5 32.2 64 35.8L56 43.8C54.5 42.3 52.3 41.5 50 41.5C45.3 41.5 41.5 45.3 41.5 50C41.5 54.7 45.3 58.5 50 58.5C54.7 58.5 58.5 54.7 58.5 50H50V40H70V50Z" fill="white" />
      <circle cx="75" cy="25" r="10" fill="#FBBF24" className="animate-pulse" />
      <path d="M75 15C75 15 80 20 75 25C70 30 75 35 75 35" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  </div>
);

const NavItem = ({ icon: Icon, label, path, active, badge }: { icon: any, label: string, path: string, active: boolean, badge?: number }) => (
  <Link 
    to={path} 
    className={`flex items-center space-x-4 p-3 rounded-xl transition-all duration-200 relative ${
      active ? 'bg-emerald-50 text-emerald-600 font-bold' : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    <div className="relative">
      <Icon size={24} strokeWidth={active ? 2.5 : 2} />
      {badge && badge > 0 && (
        <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center border-2 border-white">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </div>
    <span className="hidden lg:block text-lg">{label}</span>
  </Link>
);

const Layout: React.FC<{ children: React.ReactNode, currentUser: UserType, unreadCount: number, onLogout: () => void }> = ({ children, currentUser, unreadCount, onLogout }) => {
  const location = useLocation();

  return (
    <div className="flex flex-col md:flex-row min-h-screen max-w-7xl mx-auto relative">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-20 lg:w-64 border-r border-slate-200 p-4 sticky top-0 h-screen bg-white">
        <div className="mb-8 px-2 flex items-center">
          <GiresunLogo className="w-12 h-12" />
          <span className="hidden lg:block ml-3 font-bold text-2xl text-slate-800 tracking-tight">Giresun</span>
        </div>
        
        <nav className="flex-1 space-y-2">
          <NavItem icon={Home} label="Akış" path="/" active={location.pathname === '/'} />
          <NavItem icon={Search} label="Keşfet" path="/explore" active={location.pathname === '/explore'} />
          <NavItem icon={PlusSquare} label="Paylaş" path="/create" active={location.pathname === '/create'} />
          <NavItem icon={Bell} label="Bildirimler" path="/notifications" active={location.pathname === '/notifications'} badge={unreadCount} />
          <NavItem icon={TrendingUp} label="Trendler" path="/trends" active={location.pathname === '/trends'} />
          <NavItem icon={User} label="Profil" path="/profile" active={location.pathname === '/profile'} />
        </nav>

        <div className="mt-auto space-y-4">
           <Link to="/profile" className="flex items-center p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-emerald-100">
              <img src={currentUser.avatar} className="w-10 h-10 rounded-full border-2 border-emerald-100 object-cover" alt="Me" />
              <div className="hidden lg:block ml-3">
                <p className="text-sm font-bold text-slate-800 truncate max-w-[120px]">{currentUser.name}</p>
                <p className="text-xs text-slate-500 truncate max-w-[120px]">{currentUser.handle}</p>
              </div>
           </Link>
           <button 
             onClick={onLogout}
             className="w-full flex items-center space-x-4 p-3 rounded-xl text-rose-500 hover:bg-rose-50 transition-all duration-200 font-medium"
           >
             <LogOut size={24} />
             <span className="hidden lg:block">Çıkış Yap</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0 bg-slate-50 min-h-screen">
        <div className="max-w-2xl mx-auto min-h-screen bg-white shadow-sm relative">
          {children}
        </div>
      </main>

      {/* Bottom Nav - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)]">
        <Link to="/" className={location.pathname === '/' ? 'text-emerald-600' : 'text-slate-500'}><Home size={26} /></Link>
        <Link to="/explore" className={location.pathname === '/explore' ? 'text-emerald-600' : 'text-slate-500'}><Search size={26} /></Link>
        <Link to="/create" className={location.pathname === '/create' ? 'text-emerald-600' : 'text-slate-500'}><PlusSquare size={26} /></Link>
        <Link to="/notifications" className={`relative ${location.pathname === '/notifications' ? 'text-emerald-600' : 'text-slate-500'}`}>
          <Bell size={26} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
              {unreadCount > 9 ? '!' : unreadCount}
            </span>
          )}
        </Link>
        <Link to="/profile" className={location.pathname === '/profile' ? 'text-emerald-600' : 'text-slate-500'}><User size={26} /></Link>
      </nav>
    </div>
  );
};

export default Layout;
