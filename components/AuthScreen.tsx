
import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, User, AtSign, Facebook, CheckCircle2, AlertCircle, RefreshCcw } from 'lucide-react';

const GiresunLogo = ({ className = "w-20 h-20" }: { className?: string }) => (
  <div className={`relative ${className} flex items-center justify-center`}>
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-xl">
      <circle cx="50" cy="50" r="48" fill="#059669" />
      <path d="M70 50C70 61.0457 61.0457 70 50 70C38.9543 70 30 61.0457 30 50C30 38.9543 38.9543 30 50 30C55.5 30 60.5 32.2 64 35.8L56 43.8C54.5 42.3 52.3 41.5 50 41.5C45.3 41.5 41.5 45.3 41.5 50C41.5 54.7 45.3 58.5 50 58.5C54.7 58.5 58.5 54.7 58.5 50H50V40H70V50Z" fill="white" />
      <circle cx="75" cy="25" r="12" fill="#FBBF24" />
      <path d="M75 15C75 15 85 20 75 30" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  </div>
);

interface AuthScreenProps {
  onLogin: (userData: { name: string; handle: string; email: string }, isRegister: boolean) => string | null;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<any>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const userData = {
      name: name.trim(),
      handle: handle.trim(),
      email: email.trim().toLowerCase()
    };
    
    if (!isLogin) {
      // Registration attempt
      const result = onLogin(userData, true);
      if (result === 'email_exists') {
        setError('Bu e-posta adresi zaten kullanımda ula! Başka bir tane dene.');
      } else if (result === 'verification_sent') {
        setPendingUser(userData);
        setIsVerifying(true);
      }
    } else {
      // Login attempt
      const result = onLogin(userData, false);
      if (result === 'user_not_found') {
        setError('Hesap bulunamadı. Önce kayıt olman gerekebilir.');
      }
    }
  };

  const handleVerifySimulation = () => {
    // Simulate clicking the link in the email
    onLogin(pendingUser, false); // This will now log them in as they are "verified" in this flow
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
        <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-10 text-center space-y-6 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900">E-postanı Kontrol Et!</h2>
          <p className="text-slate-500">
            <span className="font-bold text-slate-700">{email}</span> adresine bir doğrulama linki gönderdik. 
            Giresun Sosyal'e katılmak için linke tıklaman yeterli.
          </p>
          
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start space-x-3 text-left">
            <CheckCircle2 className="text-emerald-600 shrink-0 mt-1" size={18} />
            <p className="text-xs text-emerald-800 leading-relaxed">
              <b>Simülasyon Notu:</b> Gerçek bir e-posta gönderilemediği için aşağıdaki buton "E-postadaki linke tıklandı" olayını simüle eder.
            </p>
          </div>

          <button 
            onClick={handleVerifySimulation}
            className="w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <span>E-postayı Doğruladım</span>
            <ArrowRight size={20} />
          </button>

          <button 
            onClick={() => setIsVerifying(false)}
            className="text-sm font-semibold text-slate-400 hover:text-slate-600 flex items-center justify-center space-x-2 mx-auto"
          >
            <RefreshCcw size={14} />
            <span>Bilgileri Değiştir</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-200/30 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-3xl animate-pulse"></div>

      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-100 p-8 md:p-10 relative z-10 border border-white">
        <div className="flex flex-col items-center mb-8">
          <GiresunLogo className="w-24 h-24 mb-6" />
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Giresun Sosyal</h1>
          <p className="text-slate-500 mt-2 text-center">
            {isLogin ? 'Hoş geldin! Şehrin nabzını tutmaya hazır mısın?' : 'Giresun\'un dijital dünyasına adım at.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl flex items-center space-x-3 text-sm font-medium animate-in slide-in-from-top-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  required
                  placeholder="Ad Soyad"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all outline-none text-slate-800"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="relative">
                <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  required
                  placeholder="Kullanıcı Adı (ör: kirazci28)"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all outline-none text-slate-800"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="email"
              required
              placeholder="E-posta adresi"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all outline-none text-slate-800"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="password"
              required
              placeholder="Şifre"
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all outline-none text-slate-800"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <span>{isLogin ? 'Giriş Yap' : 'Kayıt Ol'}</span>
            <ArrowRight size={20} />
          </button>
        </form>

        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <span className="relative px-4 bg-white text-xs font-semibold text-slate-400 uppercase tracking-widest">Giresun'un Renkleri</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="flex items-center justify-center space-x-2 py-3 px-4 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all">
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            <span className="text-sm font-semibold text-slate-700">Google</span>
          </button>
          <button type="button" className="flex items-center justify-center space-x-2 py-3 px-4 bg-[#1877F2] text-white rounded-2xl hover:bg-[#166fe5] transition-all">
            <Facebook size={20} fill="currentColor" />
            <span className="text-sm font-semibold text-white">Facebook</span>
          </button>
        </div>

        <div className="mt-8 text-center">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors underline underline-offset-4"
          >
            {isLogin ? 'Hesabın yok mu? Hemen katıl' : 'Zaten aramızda mısın? Giriş yap'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
